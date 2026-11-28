import type { StorageAccessor } from "../../platform/StorageAccessor";
import { ListFormatConstants } from "../../shared/constants/ListFormatConstants";
import { StorageKeyConstants } from "../../shared/constants/StorageKeyConstants";
import { ChannelReferenceParser } from "../../shared/helpers/ChannelReferenceParser";
import type { SettingsSaving } from "../../shared/settings/SettingsSaving";
import type { ParsedBlocklist } from "../../shared/structs/ParsedBlocklistStruct";
import type { ActiveListBuilder } from "../lists/ActiveListBuilder";

import type { ChannelUsernameResolver } from "./ChannelUsernameResolver";
import { DevToolConstants } from "../../shared/constants/DevToolConstants";
import type { DevChannelAddResult } from "../../shared/structs/DevChannelAddResultStruct";
import type { DevChannelAddition } from "../../shared/structs/DevChannelAdditionStruct";

export class DevChannelSaving {
    constructor(private readonly storage: StorageAccessor, private readonly channelUsernameResolver: ChannelUsernameResolver, private readonly activeListBuilder: ActiveListBuilder, private readonly settingsSaving: SettingsSaving) {
        
    }

    static listUsernameValues(parsedBlocklist: ParsedBlocklist): Record<string, unknown> {
        return { [DevToolConstants.LIST_USERNAMES_KEY]: parsedBlocklist.channelIdsByUsername };
    }

    static async readDevAdditions(storage: StorageAccessor): Promise<Record<string, DevChannelAddition>> {
        return ((await storage.getValues([DevToolConstants.DEV_ADDITIONS_KEY]))[DevToolConstants.DEV_ADDITIONS_KEY] as Record<string, DevChannelAddition> | undefined) ?? {};
    }

    private static failedAdd(error: string): DevChannelAddResult {
        const failedResult: DevChannelAddResult = { channelId: null, username: null, lookedUpOnYT: false, linkedChannelId: null, error, alreadyListed: false };
        return failedResult;
    }

    async addChannel(input: string, confidence: number): Promise<DevChannelAddResult> {
        const channelReference = ChannelReferenceParser.parseChannelReference(input);
        if (channelReference === null) return DevChannelSaving.failedAdd("enter a @username, a youtube.com/@username link, a channel link or a UC channel ID");

        if (!Number.isInteger(confidence) || confidence < 0 || confidence > ListFormatConstants.MAX_CONFIDENCE) {
            return DevChannelSaving.failedAdd(`confidence must be a whole number from 0 to ${ListFormatConstants.MAX_CONFIDENCE}`);
        }

        const storedValues = await this.storage.getValues([DevToolConstants.DEV_ADDITIONS_KEY, DevToolConstants.LIST_USERNAMES_KEY, StorageKeyConstants.LIST_CHANNEL_IDS]);
        const devAdditions = (storedValues[DevToolConstants.DEV_ADDITIONS_KEY] as Record<string, DevChannelAddition> | undefined) ?? {};
        let channelId = channelReference.channelId;
        let lookedUpOnYT = false;

        if (channelId === null && channelReference.username !== null) {
            const usernameKey = channelReference.username.toLowerCase();
            channelId = (storedValues[DevToolConstants.LIST_USERNAMES_KEY] as Record<string, string> | undefined)?.[usernameKey] ?? null;
            for (const devId in devAdditions) {
                if (channelId === null && devAdditions[devId]?.username?.toLowerCase() === usernameKey) channelId = devId;
            }
        }

        if (channelId === null) {
            try {
                channelId = await this.channelUsernameResolver.resolveUsername(channelReference.username ?? "");
            } catch (error) {
                return DevChannelSaving.failedAdd(`lookup failed: ${error instanceof Error ? error.message : String(error)}`);
            }
            lookedUpOnYT = true;
            if (channelId === null) return DevChannelSaving.failedAdd(`no channel found for ${channelReference.username}`);
        }

        let linkedChannelId: string | null = null;
        if (channelReference.channelId !== null) {
            const mainChannelId = await this.channelUsernameResolver.findMusicArtistMainChannel(channelId).catch(() => null);
            lookedUpOnYT = true;

            if (mainChannelId !== null && mainChannelId !== channelId) {
                linkedChannelId = mainChannelId;
            }
        }

        const listedIds = new Set(Object.keys(devAdditions));
        const storedListIds = storedValues[StorageKeyConstants.LIST_CHANNEL_IDS];
        const joinedIds = typeof storedListIds === "string" ? storedListIds : "";
        for (let offset = 0; offset + ListFormatConstants.CHANNEL_ID_LENGTH <= joinedIds.length; offset += ListFormatConstants.CHANNEL_ID_LENGTH) {
            listedIds.add(joinedIds.slice(offset, offset + ListFormatConstants.CHANNEL_ID_LENGTH));
        }
        const addMain = !listedIds.has(channelId);
        const addLinked = linkedChannelId !== null && !listedIds.has(linkedChannelId);
        const username = channelReference.username ?? devAdditions[channelId]?.username ?? null;

        if (!addMain && !addLinked) {
            const listedResult: DevChannelAddResult = { channelId, username, lookedUpOnYT, linkedChannelId, error: null, alreadyListed: true };
            return listedResult;
        }

        if (Object.keys(devAdditions).length + (addMain ? 1 : 0) + (addLinked ? 1 : 0) > DevToolConstants.MAX_DEV_ADDITIONS) {
            return DevChannelSaving.failedAdd(`at most ${DevToolConstants.MAX_DEV_ADDITIONS} dev additions, export the list and remove some first`);
        }

        const addedAt = Date.now();
        if (addMain) {
            const devAddition: DevChannelAddition = { confidence, username, addedAt };
            devAdditions[channelId] = devAddition;
        }
        if (addLinked && linkedChannelId !== null) {
            const linkedAddition: DevChannelAddition = { confidence, username: null, addedAt };
            devAdditions[linkedChannelId] = linkedAddition;
        }
        await this.saveAndRebuild(devAdditions);
        const addedResult: DevChannelAddResult = { channelId, username, lookedUpOnYT, linkedChannelId: addLinked ? linkedChannelId : null, error: null, alreadyListed: !addMain };
        return addedResult;
    }

    async removeChannel(channelId: string): Promise<void> {
        const devAdditions = await DevChannelSaving.readDevAdditions(this.storage);
        delete devAdditions[channelId];
        await this.saveAndRebuild(devAdditions);
    }

    private async saveAndRebuild(devAdditions: Record<string, DevChannelAddition>): Promise<void> {
        await this.storage.setValues({ [DevToolConstants.DEV_ADDITIONS_KEY]: devAdditions });
        await this.activeListBuilder.buildActiveList((await this.settingsSaving.loadSettings()).mode);
    }
}

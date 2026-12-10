import type { ActiveListBuilder } from "../lists/ActiveListBuilder";
import type { StorageAccessor } from "../../platform/StorageAccessor";
import { ChannelIdHashIndex } from "../../shared/ChannelIdHashIndex";
import { ListFormatConstants } from "../../shared/constants/ListFormatConstants";
import { ManualAdditionConstants } from "../../shared/constants/ManualAdditionConstants";
import { StorageKeyConstants } from "../../shared/constants/StorageKeyConstants";
import type { SettingsSaving } from "../../shared/settings/SettingsSaving";
import type { MenuChannelTarget } from "../../shared/structs/MenuChannelTargetStruct";
import type { ManualChannelAddition } from "../../shared/structs/ManualChannelAdditionStruct";

export class ManualAdditionSaving {
    private changeChain: Promise<unknown> = Promise.resolve();
    constructor(private readonly storage: StorageAccessor, private readonly activeListBuilder: ActiveListBuilder, private readonly settingsSaving: SettingsSaving) {
        
    }

    static async readManualAdditions(storage: StorageAccessor): Promise<Record<string, ManualChannelAddition>> {
        return ((await storage.getValues([StorageKeyConstants.MANUAL_ADDITIONS]))[StorageKeyConstants.MANUAL_ADDITIONS] as Record<string, ManualChannelAddition> | undefined) ?? {};
    }

    static isValidTarget(candidate: unknown): candidate is MenuChannelTarget {
        if (typeof candidate !== "object" || candidate === null) {
            return false;
        }
        const targetFields = candidate as Record<string, unknown>;
        return typeof targetFields.channelId === "string" && ListFormatConstants.CHANNEL_ID_PATTERN.test(targetFields.channelId) && typeof targetFields.name === "string" && targetFields.name.length <= ManualAdditionConstants.MAX_NAME_LENGTH;
    }

    static async loadListIndex(storage: StorageAccessor): Promise<ChannelIdHashIndex> {
        const storedList = await storage.getValues([StorageKeyConstants.LIST_CHANNEL_IDS, StorageKeyConstants.LIST_CHANNEL_TABLE]);
        const listIds = storedList[StorageKeyConstants.LIST_CHANNEL_IDS];
        if (typeof listIds !== "string") return new ChannelIdHashIndex("", "");
        const listTable = storedList[StorageKeyConstants.LIST_CHANNEL_TABLE];
        return new ChannelIdHashIndex(listIds, typeof listTable === "string" ? listTable : ChannelIdHashIndex.buildTableText(listIds));
    }

    async addChannel(target: MenuChannelTarget): Promise<boolean> {
        const listIndex = await ManualAdditionSaving.loadListIndex(this.storage);
        const added = await this.changeAdditions((manualAdditions) => {
            if (manualAdditions[target.channelId] !== undefined || Object.keys(manualAdditions).length >= ManualAdditionConstants.MAX_MANUAL_ADDITIONS) {
                return false;
            }
            const manualAddition: ManualChannelAddition = { name: target.name, addedAt: Date.now(), listed: listIndex.has(target.channelId), sharedAt: null };
            manualAdditions[target.channelId] = manualAddition;
            return true;
        });
        if (added) await this.activeListBuilder.buildActiveList((await this.settingsSaving.loadSettings()).mode);
        return added;
    }

    async removeChannel(channelId: string): Promise<void> {
        if (await this.changeAdditions((manualAdditions) => channelId in manualAdditions && delete manualAdditions[channelId])) {
            await this.activeListBuilder.buildActiveList((await this.settingsSaving.loadSettings()).mode);
        }
    }

    async markListedAdditions(listIndex: ChannelIdHashIndex): Promise<void> {
        await this.changeAdditions((manualAdditions) => {
            let changed = false;
            for (const [channelId, manualAddition] of Object.entries(manualAdditions)) {
                const listed = listIndex.has(channelId);
                if (listed === manualAddition.listed) continue;
                manualAdditions[channelId] = { ...manualAddition, listed };
                changed = true;
            }
            return changed;
        });
    }

    async markShared(channelIds: readonly string[], sharedAt: number): Promise<void> {
        await this.changeAdditions((manualAdditions) => {
            let changed = false;
            for (const channelId of channelIds) {
                const manualAddition = manualAdditions[channelId];
                if (manualAddition === undefined) continue;
                manualAdditions[channelId] = { ...manualAddition, sharedAt };
                changed = true;
            }
            return changed;
        });
    }

    private changeAdditions(editAdditions: (manualAdditions: Record<string, ManualChannelAddition>) => boolean): Promise<boolean> {
        const change = this.changeChain.catch(() => undefined).then(async () => {
            const manualAdditions = await ManualAdditionSaving.readManualAdditions(this.storage);
            if (!editAdditions(manualAdditions)) return false;
            await this.storage.setValues({ [StorageKeyConstants.MANUAL_ADDITIONS]: manualAdditions });
            return true;
        });
        this.changeChain = change;
        return change;
    }
}

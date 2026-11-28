import type { LoadedSubs } from "./structs/LoadedSubsStruct";
import type { SubsMeta } from "./structs/SubsMetaStruct";
import type { StorageAccessor } from "../../platform/StorageAccessor";
import { ListFormatConstants } from "../../shared/constants/ListFormatConstants";
import { StorageKeyConstants } from "../../shared/constants/StorageKeyConstants";
import { SubsConstants } from "../../shared/constants/SubsConstants";
import { SubsScope } from "../../shared/enums/SubsScopeEnum";
import { ChannelNameHashHelper } from "../../shared/helpers/ChannelNameHashHelper";
import type { SubscribedChannel } from "../../shared/structs/SubscribedChannelStruct";

export class SubsSaving {
    constructor(private readonly storage: StorageAccessor) {
        
    }

    static listKey(identityKey: string, scope: SubsScope): string {
        return (scope === SubsScope.YOUTUBE ? StorageKeyConstants.SUBSCRIPTIONS_PREFIX : StorageKeyConstants.MUSIC_SUBSCRIPTIONS_PREFIX) + identityKey;
    }

    static metaKey(identityKey: string, scope: SubsScope): string {
        return (scope === SubsScope.YOUTUBE ? StorageKeyConstants.SUBSCRIPTIONS_META_PREFIX : StorageKeyConstants.MUSIC_SUBSCRIPTIONS_META_PREFIX) + identityKey;
    }

    static recordOf(channel: SubscribedChannel): string {
        return channel.channelId + (channel.channelName === "" ? SubsConstants.UNKNOWN_NAME_HASH : ChannelNameHashHelper.hashName(channel.channelName));
    }

    private static withoutChannel(joinedRecords: string, channelId: string): string {
        let remainingRecords = "";
        for (let offset = 0; offset + SubsConstants.RECORD_LENGTH <= joinedRecords.length; offset += SubsConstants.RECORD_LENGTH) {
            if (joinedRecords.slice(offset, offset + ListFormatConstants.CHANNEL_ID_LENGTH) !== channelId) remainingRecords += joinedRecords.slice(offset, offset + SubsConstants.RECORD_LENGTH);
        }
        return remainingRecords;
    }

    private static isChangeRefreshDue(meta: SubsMeta, lastFetchAt: number, now: number): boolean {
        return meta.stale === true && lastFetchAt < (meta.changedAt ?? 0) && now - lastFetchAt >= SubsConstants.CHANGE_REFRESH_GAP_SEC * 1000;
    }

    async isChangeRefreshPending(identityKey: string, scope: SubsScope, byPageRead: boolean): Promise<boolean> {
        const metaKey = SubsSaving.metaKey(identityKey, scope);
        const meta = (await this.storage.getValues([metaKey]))[metaKey] as SubsMeta | undefined;
        return meta?.stale === true && (byPageRead ? meta.pageReadAt ?? 0 : meta.attemptedAt) < (meta.changedAt ?? 0);
    }

    async loadSubscriptions(identityKey: string): Promise<LoadedSubs> {
        const ytListKey = SubsSaving.listKey(identityKey, SubsScope.YOUTUBE);
        const musicListKey = SubsSaving.listKey(identityKey, SubsScope.MUSIC);
        const ytMetaKey = SubsSaving.metaKey(identityKey, SubsScope.YOUTUBE);
        const musicMetaKey = SubsSaving.metaKey(identityKey, SubsScope.MUSIC);
        const storedValues = await this.storage.getValues([ytListKey, musicListKey, ytMetaKey, musicMetaKey]);
        const ytRecords = storedValues[ytListKey];
        const musicRecords = storedValues[musicListKey];
        const ytMeta = storedValues[ytMetaKey] as SubsMeta | undefined;
        const musicMeta = storedValues[musicMetaKey] as SubsMeta | undefined;
        const loadedSubscriptions: LoadedSubs = { channelRecords: (typeof ytRecords === "string" ? ytRecords : "") + (typeof musicRecords === "string" ? musicRecords : ""), ytSynced: typeof ytMeta?.syncedAt === "number", musicSynced: typeof musicMeta?.syncedAt === "number", ytStale: ytMeta?.stale === true, musicStale: musicMeta?.stale === true };
        return loadedSubscriptions;
    }

    async claimSyncIfDue(identityKey: string, scope: SubsScope): Promise<boolean> {
        const metaKey = SubsSaving.metaKey(identityKey, scope);
        const meta = (await this.storage.getValues([metaKey]))[metaKey] as SubsMeta | undefined;
        const now = Date.now();
        if (meta !== undefined && !SubsSaving.isChangeRefreshDue(meta, meta.attemptedAt, now) && ((meta.stale !== true && meta.syncedAt !== null && now - meta.syncedAt < SubsConstants.SYNC_INTERVAL_HOURS * 3600000) || now - meta.attemptedAt < SubsConstants.ATTEMPT_RETRY_HOURS * 3600000)) {
            return false;
        }
        const claimedMeta: SubsMeta = { syncedAt: meta?.syncedAt ?? null, attemptedAt: now, pageReadAt: meta?.pageReadAt ?? null, stale: meta?.stale ?? false, changedAt: meta?.changedAt ?? 0 };
        await this.storage.setValues({ [metaKey]: claimedMeta });
        return true;
    }

    async claimPageReadIfDue(identityKey: string): Promise<boolean> {
        const metaKey = SubsSaving.metaKey(identityKey, SubsScope.YOUTUBE);
        const meta = (await this.storage.getValues([metaKey]))[metaKey] as SubsMeta | undefined;
        const now = Date.now();
        if (meta !== undefined && !SubsSaving.isChangeRefreshDue(meta, meta.pageReadAt ?? 0, now) && ((meta.stale !== true && meta.syncedAt !== null && now - meta.syncedAt < SubsConstants.SYNC_INTERVAL_HOURS * 3600000) || (typeof meta.pageReadAt === "number" && now - meta.pageReadAt < (meta?.stale === true ? SubsConstants.ATTEMPT_RETRY_HOURS : SubsConstants.PAGE_READ_INTERVAL_HOURS) * 3600000))) {
            return false;
        }
        const claimedMeta: SubsMeta = { syncedAt: meta?.syncedAt ?? null, attemptedAt: meta?.attemptedAt ?? 0, pageReadAt: now, stale: meta?.stale ?? false, changedAt: meta?.changedAt ?? 0 };
        await this.storage.setValues({ [metaKey]: claimedMeta });
        return true;
    }

    async retryPageReadSoon(identityKey: string): Promise<void> {
        const metaKey = SubsSaving.metaKey(identityKey, SubsScope.YOUTUBE);
        const meta = (await this.storage.getValues([metaKey]))[metaKey] as SubsMeta | undefined;
        if (meta === undefined || meta.stale === true) {
            return;
        }

        const retryMeta: SubsMeta = { ...meta, pageReadAt: Date.now() - (SubsConstants.PAGE_READ_INTERVAL_HOURS - SubsConstants.PAGE_READ_RETRY_HOURS) * 3600000 };
        await this.storage.setValues({ [metaKey]: retryMeta });
    }

    async replaceSubscriptions(identityKey: string, scope: SubsScope, channels: readonly SubscribedChannel[]): Promise<void> {
        const records = new Map<string, string>();
        for (const channel of channels) {
            records.set(channel.channelId, SubsSaving.recordOf(channel));
        }
        const now = Date.now();
        const meta: SubsMeta = { syncedAt: now, attemptedAt: now, pageReadAt: null, stale: false };
        await this.storage.setValues({ [SubsSaving.listKey(identityKey, scope)]: [...records.values()].join(""), [SubsSaving.metaKey(identityKey, scope)]: meta });
    }

    async mergeSubscriptions(identityKey: string, scope: SubsScope, channels: readonly SubscribedChannel[]): Promise<void> {
        const listKey = SubsSaving.listKey(identityKey, scope);
        const metaKey = SubsSaving.metaKey(identityKey, scope);
        const storedValues = await this.storage.getValues([listKey, metaKey]);
        const joinedRecords = typeof storedValues[listKey] === "string" ? storedValues[listKey] : "";
        const records = new Map<string, string>();
        for (let offset = 0; offset + SubsConstants.RECORD_LENGTH <= joinedRecords.length; offset += SubsConstants.RECORD_LENGTH) {
            records.set(joinedRecords.slice(offset, offset + ListFormatConstants.CHANNEL_ID_LENGTH), joinedRecords.slice(offset, offset + SubsConstants.RECORD_LENGTH));
        }
        for (const channel of channels) {
            records.set(channel.channelId, SubsSaving.recordOf(channel));
        }

        const changedValues: Record<string, unknown> = { [listKey]: [...records.values()].join("") };
        const meta = storedValues[metaKey] as SubsMeta | undefined;
        if (meta !== undefined) {
            const freshMeta: SubsMeta = { ...meta, stale: false };
            changedValues[metaKey] = freshMeta;
        }
        await this.storage.setValues(changedValues);
    }

    async applyChange(identityKey: string, channelId: string, subscribed: boolean, channelName: string): Promise<void> {
        const ytListKey = SubsSaving.listKey(identityKey, SubsScope.YOUTUBE);
        const musicListKey = SubsSaving.listKey(identityKey, SubsScope.MUSIC);
        const ytMetaKey = SubsSaving.metaKey(identityKey, SubsScope.YOUTUBE);
        const musicMetaKey = SubsSaving.metaKey(identityKey, SubsScope.MUSIC);
        const storedValues = await this.storage.getValues([ytListKey, musicListKey, ytMetaKey, musicMetaKey]);
        const remainingYTRecords = SubsSaving.withoutChannel(typeof storedValues[ytListKey] === "string" ? storedValues[ytListKey] : "", channelId);
        const changedChannel: SubscribedChannel = { channelId, channelName };
        const changedValues: Record<string, unknown> = { [ytListKey]: subscribed ? remainingYTRecords + SubsSaving.recordOf(changedChannel) : remainingYTRecords };
        const musicRecords = storedValues[musicListKey];
        if (!subscribed && typeof musicRecords === "string") {
            changedValues[musicListKey] = SubsSaving.withoutChannel(musicRecords, channelId);
        }

        const changedAt = Date.now();
        for (const metaKey of [ytMetaKey, musicMetaKey]) {
            const meta = storedValues[metaKey] as SubsMeta | undefined;
            if (meta !== undefined) {
                const staleMeta: SubsMeta = { ...meta, stale: true, changedAt };
                changedValues[metaKey] = staleMeta;
            }
        }
        await this.storage.setValues(changedValues);
    }
}

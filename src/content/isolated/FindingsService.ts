import type { ItemIds } from "../../shared/structs/ItemIdsStruct";
import type { StorageAccessor } from "../../platform/StorageAccessor";
import { ChannelIdHashIndex } from "../../shared/ChannelIdHashIndex";
import { ListFormatConstants } from "../../shared/constants/ListFormatConstants";
import { StorageKeyConstants } from "../../shared/constants/StorageKeyConstants";
import { SubsConstants } from "../../shared/constants/SubsConstants";
import { ChannelNameHashHelper } from "../../shared/helpers/ChannelNameHashHelper";

export class FindingsService {
    private blockedChannels = new ChannelIdHashIndex("", "");
    private subscribedChannels = new Set<string>();
    private subscribedNameHashes = new Set<string>();
    private readonly detectedChannels = new Set<string>();

    constructor(private readonly storage: StorageAccessor) {
        
    }

    async loadBlockedChannels(): Promise<void> {
        const storedValues = await this.storage.getValues([StorageKeyConstants.ACTIVE_CHANNELS, StorageKeyConstants.ACTIVE_CHANNEL_TABLE]);
        const activeChannels = storedValues[StorageKeyConstants.ACTIVE_CHANNELS];
        const channelTable = storedValues[StorageKeyConstants.ACTIVE_CHANNEL_TABLE];
        this.blockedChannels = typeof activeChannels === "string" && typeof channelTable === "string" ? new ChannelIdHashIndex(activeChannels, channelTable) : new ChannelIdHashIndex("", "");
    }

    setSubscribedChannels(joinedRecords: string): void {
        const subscribedChannels = new Set<string>();
        const subscribedNameHashes = new Set<string>();
        for (let offset = 0; offset + SubsConstants.RECORD_LENGTH <= joinedRecords.length; offset += SubsConstants.RECORD_LENGTH) {
            subscribedChannels.add(joinedRecords.slice(offset, offset + ListFormatConstants.CHANNEL_ID_LENGTH));
            const nameHash = joinedRecords.slice(offset + ListFormatConstants.CHANNEL_ID_LENGTH, offset + SubsConstants.RECORD_LENGTH);
            if (nameHash !== SubsConstants.UNKNOWN_NAME_HASH) subscribedNameHashes.add(nameHash);
        }
        this.subscribedChannels = subscribedChannels;
        this.subscribedNameHashes = subscribedNameHashes;
    }

    isChannelBlocked(channelId: string): boolean {
        return this.blockedChannels.has(channelId) || this.detectedChannels.has(channelId);
    }

    addDetectedChannel(channelId: string): void {
        this.detectedChannels.add(channelId);
    }

    forgetDetectedChannels(channelIds: Iterable<string>): boolean {
        let forgotten = false;
        for (const channelId of channelIds) {
            if (this.detectedChannels.delete(channelId)) forgotten = true;
        }
        return forgotten;
    }

    clearDetectedChannels(): boolean {
        const hadDetections = this.detectedChannels.size > 0;
        this.detectedChannels.clear();
        return hadDetections;
    }

    isItemBlocked(itemIds: ItemIds): boolean {
        return this.findBlockedChannel(itemIds) !== null;
    }

    findBlockedChannel(itemIds: ItemIds): string | null {
        let listedChannel: string | null = null;
        for (const channelId of itemIds.channelIds) {
            if (!this.isChannelBlocked(channelId)) continue;
            listedChannel = channelId;
            break;
        }

        if (listedChannel === null) return null;
        for (let channelIndex = 0; channelIndex < itemIds.channelIds.length; channelIndex++) {
            if (this.subscribedChannels.has(itemIds.channelIds[channelIndex] ?? "")) return null;
            const topicArtistName = ChannelNameHashHelper.topicArtistName(itemIds.channelNames[channelIndex] ?? "");
            if (topicArtistName !== null && this.subscribedNameHashes.has(ChannelNameHashHelper.hashName(topicArtistName))) {
                return null;
            }
        }
        return listedChannel;
    }
}

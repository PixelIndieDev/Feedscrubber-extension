import type { ItemRegistry } from "./ItemRegistry";
import type { SeenItem } from "./structs/SeenItemStruct";
import type { FindingsService } from "./FindingsService";
import { FeedbackConstants } from "../../shared/constants/FeedbackConstants";
import { FeedbackType } from "../../shared/enums/FeedbackTypeEnum";
import type { ExtractedItemsMessage } from "../../shared/structs/ExtractedItemsMessageStruct";
import type { FeedbackAction } from "../../shared/structs/FeedbackActionStruct";

export class FeedbackCollector {
    private readonly collectedKeys = new Set<string>();
    private readonly seenItems = new Map<string, SeenItem>();
    private identityKey: string | null | undefined;
    private checksDone = false;
    private feedbackOn = false;
    private waitingLogged = false;

    constructor(private readonly findingsService: FindingsService, private readonly itemRegistry: ItemRegistry, private readonly host: string, private readonly sendActions: (actions: FeedbackAction[]) => void) {
        
    }

    acceptExtraction(message: ExtractedItemsMessage): void {
        if (!this.feedbackOn || !message.feedbackAllowed || this.identityKey === null) {
            return;
        }

        this.removeExpiredItems();
        const seenAt = Date.now();
        const newEntries: [string, SeenItem][] = [];
        for (const item of message.items) {
            const seenItem: SeenItem = { item, seenAt };
            const itemKey = `${item.itemType}|${item.videoId ?? ""}|${item.channelIds.join(",")}`;
            newEntries.push([itemKey, seenItem]);
            this.seenItems.delete(itemKey);
            this.seenItems.set(itemKey, seenItem);
            if (this.seenItems.size > FeedbackConstants.SEEN_ITEM_LIMIT) {
                const oldestKey = this.seenItems.keys().next().value;
                if (oldestKey !== undefined) this.seenItems.delete(oldestKey);
            }
        }

        if (typeof this.identityKey === "string" && this.checksDone) {
            this.decideItems(newEntries, this.identityKey);
        } else if (__FEEDSCR_DEV__ && !this.waitingLogged) {
            this.waitingLogged = true;
            console.debug("[feedscr] feedback waits until the account, its subscriptions and the subscription checks are done");
        }
    }

    get enabled(): boolean {
        return this.feedbackOn;
    }

    setEnabled(enabled: boolean): void {
        this.feedbackOn = enabled;
        if (!enabled) this.seenItems.clear();
    }

    updateContext(identityKey: string | null | undefined, checksDone: boolean): void {
        this.identityKey = identityKey;
        this.checksDone = checksDone;
        if (identityKey === null) {
            this.seenItems.clear();
            return;
        }
        this.recheckSeenItems();
    }

    recheckSeenItems(): void {
        this.removeExpiredItems();
        if (typeof this.identityKey === "string" && this.checksDone) {
            this.decideItems([...this.seenItems], this.identityKey);
        }
    }

    removeExpiredItems(): void {
        const oldestAllowed = Date.now() - FeedbackConstants.TOKEN_MAX_AGE_HOURS * 60 * 60 * 1000;
        for (const [itemKey, seenItem] of this.seenItems) {
            if (seenItem.seenAt >= oldestAllowed) break;
            this.seenItems.delete(itemKey);
        }
    }

    private decideItems(entries: readonly [string, SeenItem][], identityKey: string): void {
        const actions: FeedbackAction[] = [];
        let blockedItems = 0;
        for (const [itemKey, seenItem] of entries) {
            const item = seenItem.item;
            const itemIds = this.itemRegistry.completeItemIds(item);
            const blockedChannel = this.findingsService.findBlockedChannel(itemIds);
            if (blockedChannel === null) {
                if (item.videoId !== null) this.collectedKeys.delete(`${identityKey}|${FeedbackType.NOT_INTERESTED}|${item.videoId}`);
                for (const channelId of itemIds.channelIds) {
                    this.collectedKeys.delete(`${identityKey}|${FeedbackType.DONT_RECOMMEND_CHANNEL}|${channelId}`);
                }
                continue;
            }

            blockedItems++;
            this.seenItems.delete(itemKey);
            const ownChannelToken = item.dontRecommendChannelFeedbackToken !== null && item.channelIds[0] === blockedChannel ? item.dontRecommendChannelFeedbackToken : null;
            const registryChannelToken = this.itemRegistry.dontRecommendChannelTokenFor(blockedChannel);
            const channelToken = ownChannelToken ?? registryChannelToken?.feedbackToken;
            if (channelToken !== undefined && this.isNew(`${identityKey}|${FeedbackType.DONT_RECOMMEND_CHANNEL}|${blockedChannel}`)) {
                const channelAction: FeedbackAction = { type: FeedbackType.DONT_RECOMMEND_CHANNEL, entityId: blockedChannel, channelIds: itemIds.channelIds, channelNames: itemIds.channelNames, feedbackToken: channelToken, host: this.host, identityKey, seenAt: ownChannelToken !== null ? seenItem.seenAt : registryChannelToken?.seenAt ?? seenItem.seenAt };
                actions.push(channelAction);
            }

            const registryVideoToken = item.videoId === null ? undefined : this.itemRegistry.notInterestedTokenFor(item.videoId);
            const videoToken = item.videoId === null ? undefined : item.notInterestedFeedbackToken ?? registryVideoToken?.feedbackToken;
            if (videoToken !== undefined && item.videoId !== null && this.isNew(`${identityKey}|${FeedbackType.NOT_INTERESTED}|${item.videoId}`)) {
                const videoAction: FeedbackAction = { type: FeedbackType.NOT_INTERESTED, entityId: item.videoId, channelIds: itemIds.channelIds, channelNames: itemIds.channelNames, feedbackToken: videoToken, host: this.host, identityKey, seenAt: item.notInterestedFeedbackToken !== null ? seenItem.seenAt : registryVideoToken?.seenAt ?? seenItem.seenAt };
                actions.push(videoAction);
            }

            if (__FEEDSCR_DEV__ && channelToken === undefined && videoToken === undefined && (item.itemType === "playlistPanelVideoRenderer" || item.itemType === "videoDetails")) {
                console.debug(`[feedscr] no feedback token for ${item.videoId}`);
            }
        }

        if (__FEEDSCR_DEV__ && actions.length > 0) {
            console.debug(`[feedscr] ${blockedItems} blocked items, ${actions.length} new feedback actions queued`);
        }
        if (actions.length > 0) this.sendActions(actions);
    }

    private isNew(actionKey: string): boolean {
        if (this.collectedKeys.has(actionKey)) return false;

        this.collectedKeys.add(actionKey);
        if (this.collectedKeys.size > FeedbackConstants.SEEN_ITEM_LIMIT) {
            const oldestKey = this.collectedKeys.values().next().value;
            if (oldestKey !== undefined) this.collectedKeys.delete(oldestKey);
        }
        return true;
    }
}

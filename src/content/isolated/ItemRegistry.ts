import type { TimedFeedbackToken } from "./structs/TimedFeedbackTokenStruct";
import { FeedbackConstants } from "../../shared/constants/FeedbackConstants";
import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import type { ExtractionResult } from "../../shared/structs/ExtractionResultStruct";
import type { ItemIds } from "../../shared/structs/ItemIdsStruct";

export class ItemRegistry {
    private readonly videoChannels = new Map<string, readonly string[]>();
    private readonly usernameChannels = new Map<string, string>();
    private readonly channelUsernames = new Map<string, string>();
    private readonly channelNames = new Map<string, string>();
    private readonly notInterestedTokens = new Map<string, TimedFeedbackToken>();
    private readonly dontRecommendChannelTokens = new Map<string, TimedFeedbackToken>();
    private keepTokens = false;

    addExtraction(extraction: ExtractionResult): void {
        const seenAt = Date.now();
        for (const item of extraction.items) {
            if (item.videoId !== null && item.channelIds.length > 0) {
                this.rememberBounded(this.videoChannels, item.videoId, ItemRegistry.mergeChannels(this.videoChannels.get(item.videoId) ?? [], item.channelIds));
            }

            if (this.keepTokens && item.videoId !== null && item.notInterestedFeedbackToken !== null) {
                const videoToken: TimedFeedbackToken = { feedbackToken: item.notInterestedFeedbackToken, seenAt };
                this.rememberBounded(this.notInterestedTokens, item.videoId, videoToken);
            }

            for (let channelIndex = 0; channelIndex < item.channelIds.length; channelIndex++) {
                const channelId = item.channelIds[channelIndex];
                const channelName = item.channelNames[channelIndex];
                if (channelId !== undefined && channelName !== undefined && channelName !== "") {
                    this.rememberBounded(this.channelNames, channelId, channelName);
                }
            }

            const ownerChannelId = item.channelIds[0];
            if (this.keepTokens && ownerChannelId !== undefined && item.dontRecommendChannelFeedbackToken !== null) {
                const channelToken: TimedFeedbackToken = { feedbackToken: item.dontRecommendChannelFeedbackToken, seenAt };
                this.rememberBounded(this.dontRecommendChannelTokens, ownerChannelId, channelToken);
            }
        }
        for (const pair of extraction.usernameChannels) {
            this.rememberBounded(this.usernameChannels, ItemRegistry.normalizeUsername(pair.username), pair.channelId);
            this.rememberBounded(this.channelUsernames, pair.channelId, pair.username);
        }
    }

    keepFeedbackTokens(keep: boolean): void {
        this.keepTokens = keep;
        if (!keep) {
            this.notInterestedTokens.clear();
            this.dontRecommendChannelTokens.clear();
        }
    }

    channelIdsForVideo(videoId: string): readonly string[] | undefined {
        return this.videoChannels.get(videoId);
    }

    completeItemIds(item: ItemIds): ItemIds {
        const channelIds = item.videoId === null ? item.channelIds : ItemRegistry.mergeChannels(item.channelIds, this.videoChannels.get(item.videoId) ?? []);
        if (channelIds.length === item.channelIds.length) return item;
        const channelNames: string[] = [];
        for (let channelIndex = 0; channelIndex < channelIds.length; channelIndex++) {
            channelNames.push(item.channelNames[channelIndex] ?? this.channelNames.get(channelIds[channelIndex] ?? "") ?? "");
        }
        const completedIds: ItemIds = { videoId: item.videoId, channelIds, channelNames };
        return completedIds;
    }

    channelNameFor(channelId: string): string | undefined {
        return this.channelNames.get(channelId);
    }

    usernameFor(channelId: string): string | undefined {
        return this.channelUsernames.get(channelId);
    }

    channelIdForUsername(username: string): string | undefined {
        return this.usernameChannels.get(ItemRegistry.normalizeUsername(username));
    }

    notInterestedTokenFor(videoId: string): TimedFeedbackToken | undefined {
        return ItemRegistry.freshToken(this.notInterestedTokens.get(videoId));
    }

    dontRecommendChannelTokenFor(channelId: string): TimedFeedbackToken | undefined {
        return ItemRegistry.freshToken(this.dontRecommendChannelTokens.get(channelId));
    }

    private static mergeChannels(firstChannels: readonly string[], otherChannels: readonly string[]): readonly string[] {
        const newChannels = otherChannels.filter((channelId) => !firstChannels.includes(channelId));
        return newChannels.length === 0 ? firstChannels : [...firstChannels, ...newChannels].slice(0, PageConnectorConstants.MAX_CHANNELS_PER_ITEM);
    }

    private static freshToken(timedToken: TimedFeedbackToken | undefined): TimedFeedbackToken | undefined {
        return timedToken !== undefined && Date.now() - timedToken.seenAt <= FeedbackConstants.TOKEN_MAX_AGE_HOURS * 60 * 60 * 1000 ? timedToken : undefined;
    }

    private static normalizeUsername(username: string): string {
        try {
            return decodeURIComponent(username).toLowerCase();
        } catch {
            return username.toLowerCase();
        }
    }

    private rememberBounded<T>(map: Map<string, T>, key: string, value: T): void {
        map.delete(key);
        map.set(key, value);
        if (map.size > 4096) {
            const oldestKey = map.keys().next().value;
            if (oldestKey !== undefined) map.delete(oldestKey);
        }
    }
}

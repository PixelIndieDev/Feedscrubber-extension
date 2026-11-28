import { JsonPathHelper } from "./JsonPathHelper";
import { InnerTubeFormatConstants } from "../constants/InnerTubeFormatConstants";
import { ListFormatConstants } from "../../../shared/constants/ListFormatConstants";
import { PageConnectorConstants } from "../../../shared/constants/PageConnectorConstants";
import type { ExtractedItem } from "../../../shared/structs/ExtractedItemStruct";

export class PlayerDataParser {
    static readPlayingItem(playerResponse: unknown): ExtractedItem | null {
        const videoId = JsonPathHelper.readPath(playerResponse, ["videoDetails", "videoId"]);
        const channelId = JsonPathHelper.readPath(playerResponse, ["videoDetails", "channelId"]);
        if (typeof videoId !== "string" || !PageConnectorConstants.VIDEO_ID_PATTERN.test(videoId) || typeof channelId !== "string" || !ListFormatConstants.CHANNEL_ID_PATTERN.test(channelId)) {
            return null;
        }
        const author = JsonPathHelper.readPath(playerResponse, ["videoDetails", "author"]);
        const playingItem: ExtractedItem = { itemType: "videoDetails", videoId, channelIds: [channelId], channelNames: [typeof author === "string" ? author.slice(0, PageConnectorConstants.MAX_CHANNEL_NAME_LENGTH) : ""], notInterestedFeedbackToken: null, dontRecommendChannelFeedbackToken: null };
        return playingItem;
    }

    static readReelChannelId(params: unknown): string | null {
        if (typeof params !== "string" || params.length === 0 || params.length > 4096) {
            return null;
        }

        let decoded: string;
        try {
            const base64 = decodeURIComponent(params).replace(/-/gu, "+").replace(/_/gu, "/");
            decoded = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
        } catch {
            return null;
        }
        const channelIds = decoded.match(/UC[0-9A-Za-z_-]{22}/gu) ?? [];
        return channelIds.length === 1 && channelIds[0] !== undefined && ListFormatConstants.CHANNEL_ID_PATTERN.test(channelIds[0]) ? channelIds[0] : null;
    }

    static readShortsSequenceEntries(responseData: unknown): ExtractedItem[] {
        const entryItems: ExtractedItem[] = [];
        const entries = JsonPathHelper.readPath(responseData, ["entries"]);
        for (const entry of Array.isArray(entries) ? entries as unknown[] : []) {
            const videoId = JsonPathHelper.readPath(entry, InnerTubeFormatConstants.SHORTS_ENTRY_VIDEO_ID_PATH);
            const prefetchedChannelId = JsonPathHelper.readPath(entry, InnerTubeFormatConstants.SHORTS_ENTRY_CHANNEL_PATH);
            const channelId = typeof prefetchedChannelId === "string" ? prefetchedChannelId : PlayerDataParser.readReelChannelId(JsonPathHelper.readPath(entry, InnerTubeFormatConstants.SHORTS_ENTRY_PARAMS_PATH));
            const author = JsonPathHelper.readPath(entry, InnerTubeFormatConstants.SHORTS_ENTRY_AUTHOR_PATH);
            const knownChannel = typeof channelId === "string" && ListFormatConstants.CHANNEL_ID_PATTERN.test(channelId);
            const entryItem: ExtractedItem = { itemType: "reelWatchEndpoint", videoId: typeof videoId === "string" && PageConnectorConstants.VIDEO_ID_PATTERN.test(videoId) ? videoId : null, channelIds: knownChannel ? [channelId] : [], channelNames: knownChannel ? [typeof author === "string" ? author.slice(0, PageConnectorConstants.MAX_CHANNEL_NAME_LENGTH) : ""] : [], notInterestedFeedbackToken: null, dontRecommendChannelFeedbackToken: null };
            entryItems.push(entryItem);
        }
        return entryItems;
    }
}

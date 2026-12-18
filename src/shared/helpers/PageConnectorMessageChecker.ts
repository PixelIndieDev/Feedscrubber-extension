import { ListFormatConstants } from "../constants/ListFormatConstants";
import { PageConnectorConstants } from "../constants/PageConnectorConstants";
import type { ExtractedItemsMessage } from "../structs/ExtractedItemsMessageStruct";
import type { FindingsMessage } from "../structs/FindingsMessageStruct";
import type { FindingsChangedMessage } from "../structs/FindingsChangedMessageStruct";
import type { SkipShortMessage } from "../structs/SkipShortMessageStruct";

export class PageConnectorMessageChecker {
    static isValidExtractedItemsMessage(data: unknown): data is ExtractedItemsMessage {
        if (typeof data !== "object" || data === null) {
            return false;
        }

        const message = data as Record<string, unknown>;
        if (message.source !== PageConnectorConstants.MESSAGE_SOURCE || message.type !== "extracted-items" || typeof message.feedbackAllowed !== "boolean" || !Array.isArray(message.items) || !Array.isArray(message.usernameChannels)) {
            return false;
        }

        if (message.items.length > PageConnectorConstants.MAX_ENTRIES_PER_MESSAGE || message.usernameChannels.length > PageConnectorConstants.MAX_ENTRIES_PER_MESSAGE) {
            return false;
        }

        if (message.findingsRequestId !== null && !PageConnectorMessageChecker.isPositiveInteger(message.findingsRequestId)) {
            return false;
        }

        for (const item of message.items as unknown[]) {
            if (!PageConnectorMessageChecker.isValidExtractedItem(item)) return false;
        }

        if (message.aiLabelChannelIds !== undefined && !PageConnectorMessageChecker.areValidAiLabelChannels(message.aiLabelChannelIds)) {
            return false;
        }

        for (const pair of message.usernameChannels as unknown[]) {
            const pairFields = typeof pair === "object" && pair !== null ? pair as Record<string, unknown> : {};
            if (typeof pairFields.username !== "string" || !pairFields.username.startsWith("@") || pairFields.username.length > PageConnectorConstants.MAX_USERNAME_LENGTH || typeof pairFields.channelId !== "string" || !ListFormatConstants.CHANNEL_ID_PATTERN.test(pairFields.channelId)) {
                return false;
            }
        }
        return true;
    }

    static isValidFindingsChangedMessage(data: unknown): data is FindingsChangedMessage {
        if (typeof data !== "object" || data === null) {
            return false;
        }
        const message = data as Record<string, unknown>;
        return message.source === PageConnectorConstants.MESSAGE_SOURCE && message.type === "findings-changed";
    }

    static isValidSkipShortMessage(data: unknown): data is SkipShortMessage {
        if (typeof data !== "object" || data === null) return false;
        const message = data as Record<string, unknown>;
        return message.source === PageConnectorConstants.MESSAGE_SOURCE && message.type === "skip-short";
    }

    static isValidFindingsMessage(data: unknown): data is FindingsMessage {
        if (typeof data !== "object" || data === null) {
            return false;
        }

        const message = data as Record<string, unknown>;
        if (message.source !== PageConnectorConstants.MESSAGE_SOURCE || message.type !== "findings" || !PageConnectorMessageChecker.isPositiveInteger(message.requestId) || !Array.isArray(message.blockedItemIndexes)) {
            return false;
        }

        if (message.blockedItemIndexes.length > PageConnectorConstants.MAX_ENTRIES_PER_MESSAGE) return false;
        for (const itemIndex of message.blockedItemIndexes as unknown[]) {
            if (typeof itemIndex !== "number" || !Number.isSafeInteger(itemIndex) || itemIndex < 0 || itemIndex >= PageConnectorConstants.MAX_ENTRIES_PER_MESSAGE) {
                return false;
            }
        }
        return true;
    }

    private static isPositiveInteger(candidate: unknown): boolean {
        return typeof candidate === "number" && Number.isSafeInteger(candidate) && candidate > 0;
    }

    static areValidChannelNames(channelNames: unknown, channelCount: number): boolean {
        if (!Array.isArray(channelNames) || channelNames.length > channelCount) {
            return false;
        }

        for (const channelName of channelNames as unknown[]) {
            if (typeof channelName !== "string" || channelName.length > PageConnectorConstants.MAX_CHANNEL_NAME_LENGTH) {
                return false;
            }
        }
        return true;
    }

    private static areValidAiLabelChannels(aiLabelChannelIds: unknown): boolean {
        if (!Array.isArray(aiLabelChannelIds) || aiLabelChannelIds.length > PageConnectorConstants.MAX_AI_LABEL_CHANNELS) {
            return false;
        }

        for (const channelId of aiLabelChannelIds as unknown[]) {
            if (typeof channelId !== "string" || !ListFormatConstants.CHANNEL_ID_PATTERN.test(channelId)) {
                return false;
            }
        }
        return true;
    }

    private static isValidExtractedItem(item: unknown): boolean {
        if (typeof item !== "object" || item === null) {
            return false;
        }

        const itemFields = item as Record<string, unknown>;
        if (typeof itemFields.itemType !== "string" || itemFields.itemType.length > PageConnectorConstants.MAX_ITEM_TYPE_LENGTH) {
            return false;
        }

        if (itemFields.title !== undefined && (typeof itemFields.title !== "string" || itemFields.title.length > PageConnectorConstants.MAX_TITLE_LENGTH)) {
            return false;
        }

        if (itemFields.videoId !== null && (typeof itemFields.videoId !== "string" || !PageConnectorConstants.VIDEO_ID_PATTERN.test(itemFields.videoId))) {
            return false;
        }

        if (!Array.isArray(itemFields.channelIds) || itemFields.channelIds.length > PageConnectorConstants.MAX_CHANNELS_PER_ITEM) {
            return false;
        }

        for (const channelId of itemFields.channelIds as unknown[]) {
            if (typeof channelId !== "string" || !ListFormatConstants.CHANNEL_ID_PATTERN.test(channelId)) {
                return false;
            }
        }

        if (!PageConnectorMessageChecker.areValidChannelNames(itemFields.channelNames, itemFields.channelIds.length)) return false;
        for (const feedbackToken of [itemFields.notInterestedFeedbackToken, itemFields.dontRecommendChannelFeedbackToken]) {
            if (feedbackToken !== null && (typeof feedbackToken !== "string" || feedbackToken.length === 0 || feedbackToken.length > PageConnectorConstants.MAX_FEEDBACK_TOKEN_LENGTH)) {
                return false;
            }
        }
        return true;
    }
}

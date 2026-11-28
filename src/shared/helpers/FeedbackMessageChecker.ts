import { ListFormatConstants } from "../constants/ListFormatConstants";
import { PageConnectorConstants } from "../constants/PageConnectorConstants";
import { FeedbackType } from "../enums/FeedbackTypeEnum";
import { FeedbackOutcome } from "../enums/FeedbackOutcomeEnum";
import type { FeedbackAction } from "../structs/FeedbackActionStruct";
import type { FeedbackExecuteMessage } from "../structs/FeedbackExecuteMessageStruct";
import type { FeedbackResult } from "../structs/FeedbackResultStruct";
import type { FeedbackResultMessage } from "../structs/FeedbackResultMessageStruct";
import { PageConnectorMessageChecker } from "./PageConnectorMessageChecker";

export class FeedbackMessageChecker {
    private static readonly FEEDBACK_HOSTS: ReadonlySet<string> = new Set(["www.youtube.com", "music.youtube.com"]);
    private static readonly OUTCOMES: ReadonlySet<string> = new Set(Object.values(FeedbackOutcome));

    static isValidFeedbackAction(candidate: unknown): candidate is FeedbackAction {
        if (typeof candidate !== "object" || candidate === null) {
            return false;
        }

        const action = candidate as Record<string, unknown>;
        if (typeof action.feedbackToken !== "string" || action.feedbackToken.length === 0 || action.feedbackToken.length > PageConnectorConstants.MAX_FEEDBACK_TOKEN_LENGTH) {
            return false;
        }

        if (typeof action.host !== "string" || !FeedbackMessageChecker.FEEDBACK_HOSTS.has(action.host) || typeof action.identityKey !== "string" || !PageConnectorConstants.IDENTITY_KEY_PATTERN.test(action.identityKey)) {
            return false;
        }

        if (typeof action.seenAt !== "number" || !Number.isFinite(action.seenAt) || !Array.isArray(action.channelIds) || action.channelIds.length === 0 || action.channelIds.length > PageConnectorConstants.MAX_CHANNELS_PER_ITEM) {
            return false;
        }

        for (const channelId of action.channelIds as unknown[]) {
            if (typeof channelId !== "string" || !ListFormatConstants.CHANNEL_ID_PATTERN.test(channelId)) {
                return false;
            }
        }

        if (!PageConnectorMessageChecker.areValidChannelNames(action.channelNames, action.channelIds.length)) return false;
        if (action.type === FeedbackType.DONT_RECOMMEND_CHANNEL) return typeof action.entityId === "string" && ListFormatConstants.CHANNEL_ID_PATTERN.test(action.entityId);
        return action.type === FeedbackType.NOT_INTERESTED && typeof action.entityId === "string" && PageConnectorConstants.VIDEO_ID_PATTERN.test(action.entityId);
    }

    static isValidFeedbackResult(candidate: unknown): candidate is FeedbackResult {
        if (typeof candidate !== "object" || candidate === null) {
            return false;
        }
        const result = candidate as Record<string, unknown>;
        return typeof result.outcome === "string" && FeedbackMessageChecker.OUTCOMES.has(result.outcome) && typeof result.detail === "string" && result.detail.length <= 1024;
    }

    static isValidExecuteMessage(data: unknown): data is FeedbackExecuteMessage {
        const message = FeedbackMessageChecker.bridgeFieldsOf(data, "feedback-execute");
        return message !== null && FeedbackMessageChecker.isValidFeedbackAction(message.action);
    }

    static isValidResultMessage(data: unknown): data is FeedbackResultMessage {
        const message = FeedbackMessageChecker.bridgeFieldsOf(data, "feedback-result");
        return message !== null && FeedbackMessageChecker.isValidFeedbackResult(message.result);
    }

    private static bridgeFieldsOf(data: unknown, type: string): Record<string, unknown> | null {
        if (typeof data !== "object" || data === null) {
            return null;
        }
        const message = data as Record<string, unknown>;
        if (message.source !== PageConnectorConstants.MESSAGE_SOURCE || message.type !== type || typeof message.requestId !== "number" || !Number.isSafeInteger(message.requestId) || message.requestId <= 0) {
            return null;
        }
        return message;
    }
}

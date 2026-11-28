import { PageConnectorConstants } from "../constants/PageConnectorConstants";
import { SubsScope } from "../enums/SubsScopeEnum";
import type { PageContextMessage } from "../structs/PageContextMessageStruct";
import type { SubsChangeMessage } from "../structs/SubsChangeMessageStruct";
import type { SubsRequestMessage } from "../structs/SubsRequestMessageStruct";
import type { SubsResultMessage } from "../structs/SubsResultMessageStruct";
import { ListFormatConstants } from "../constants/ListFormatConstants";

export class SubsMessageChecker {
    static isValidPageContextMessage(data: unknown): data is PageContextMessage {
        const message = SubsMessageChecker.fieldsOf(data, "page-context");
        return message !== null && (message.identityKey === null || (typeof message.identityKey === "string" && PageConnectorConstants.IDENTITY_KEY_PATTERN.test(message.identityKey)));
    }

    static isValidSubscriptionChangeMessage(data: unknown): data is SubsChangeMessage {
        const message = SubsMessageChecker.fieldsOf(data, "subscription-change");
        return message !== null && typeof message.subscribed === "boolean" && typeof message.channelId === "string" && ListFormatConstants.CHANNEL_ID_PATTERN.test(message.channelId);
    }

    static isValidSubscriptionsRequestMessage(data: unknown): data is SubsRequestMessage {
        const message = SubsMessageChecker.fieldsOf(data, "subscriptions-request");
        return message !== null && (message.scope === SubsScope.YOUTUBE || message.scope === SubsScope.MUSIC);
    }

    static isValidSubscriptionsResultMessage(data: unknown): data is SubsResultMessage {
        const message = SubsMessageChecker.fieldsOf(data, "subscriptions-result");
        if (message === null || (message.scope !== SubsScope.YOUTUBE && message.scope !== SubsScope.MUSIC) || typeof message.pageFailed !== "boolean" || typeof message.identityKey !== "string" || !PageConnectorConstants.IDENTITY_KEY_PATTERN.test(message.identityKey)) {
            return false;
        }

        if (!Array.isArray(message.channels) || message.channels.length > PageConnectorConstants.MAX_SUBSCRIPTIONS) {
            return false;
        }

        for (const channel of message.channels as unknown[]) {
            const channelFields = typeof channel === "object" && channel !== null ? channel as Record<string, unknown> : {};
            if (typeof channelFields.channelId !== "string" || !ListFormatConstants.CHANNEL_ID_PATTERN.test(channelFields.channelId) || typeof channelFields.channelName !== "string" || channelFields.channelName.length > PageConnectorConstants.MAX_CHANNEL_NAME_LENGTH) {
                return false;
            }
        }
        return true;
    }

    private static fieldsOf(data: unknown, type: string): Record<string, unknown> | null {
        if (typeof data !== "object" || data === null) {
            return null;
        }
        const message = data as Record<string, unknown>;
        return message.source === PageConnectorConstants.MESSAGE_SOURCE && message.type === type ? message : null;
    }
}

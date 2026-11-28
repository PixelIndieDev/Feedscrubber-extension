import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import type { SubsScope } from "../../shared/enums/SubsScopeEnum";
import type { SubscribedChannel } from "../../shared/structs/SubscribedChannelStruct";
import { SubsMessageChecker } from "../../shared/helpers/SubsMessageChecker";
import type { PageContextMessage } from "../../shared/structs/PageContextMessageStruct";
import type { SubsChangeMessage } from "../../shared/structs/SubsChangeMessageStruct";
import type { SubsResultMessage } from "../../shared/structs/SubsResultMessageStruct";

export class MainWorldSubsBridge {
    listenForSubscriptionRequests(onSubscriptionsRequest: (scope: SubsScope) => void): void {
        window.addEventListener("message", (event) => {
            if (event.source === window && SubsMessageChecker.isValidSubscriptionsRequestMessage(event.data)) {
                onSubscriptionsRequest(event.data.scope);
            }
        });
    }

    sendPageContext(identityKey: string | null): void {
        const message: PageContextMessage = { source: PageConnectorConstants.MESSAGE_SOURCE, type: "page-context", identityKey };
        window.postMessage(message, window.location.origin);
    }

    sendSubscriptionChange(channelId: string, subscribed: boolean): void {
        const message: SubsChangeMessage = { source: PageConnectorConstants.MESSAGE_SOURCE, type: "subscription-change", channelId, subscribed };
        window.postMessage(message, window.location.origin);
    }

    sendSubscriptionsResult(scope: SubsScope, identityKey: string, channels: readonly SubscribedChannel[], pageFailed: boolean): void {
        const message: SubsResultMessage = { source: PageConnectorConstants.MESSAGE_SOURCE, type: "subscriptions-result", scope, identityKey, channels: channels.slice(0, PageConnectorConstants.MAX_SUBSCRIPTIONS), pageFailed };
        window.postMessage(message, window.location.origin);
    }
}

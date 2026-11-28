import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import type { SubsScope } from "../../shared/enums/SubsScopeEnum";
import { SubsMessageChecker } from "../../shared/helpers/SubsMessageChecker";
import type { PageContextMessage } from "../../shared/structs/PageContextMessageStruct";
import type { SubsChangeMessage } from "../../shared/structs/SubsChangeMessageStruct";
import type { SubsRequestMessage } from "../../shared/structs/SubsRequestMessageStruct";
import type { SubsResultMessage } from "../../shared/structs/SubsResultMessageStruct";

export class IsolatedSubsBridge {
    constructor(private readonly onPageContext: (message: PageContextMessage) => void, private readonly onSubscriptionChange: (message: SubsChangeMessage) => void, private readonly onSubscriptionsResult: (message: SubsResultMessage) => void) {
        
    }

    listen(): void {
        window.addEventListener("message", (event) => {
            if (event.source !== window) return;
            if (SubsMessageChecker.isValidPageContextMessage(event.data)) {
                this.onPageContext(event.data);
            } else if (SubsMessageChecker.isValidSubscriptionChangeMessage(event.data)) {
                this.onSubscriptionChange(event.data);
            } else if (SubsMessageChecker.isValidSubscriptionsResultMessage(event.data)) {
                this.onSubscriptionsResult(event.data);
            }
        });
    }

    requestSubscriptions(scope: SubsScope): void {
        const message: SubsRequestMessage = { source: PageConnectorConstants.MESSAGE_SOURCE, type: "subscriptions-request", scope };
        window.postMessage(message, window.location.origin);
    }
}

import { FeedbackConstants } from "../../shared/constants/FeedbackConstants";
import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import { FeedbackOutcome } from "../../shared/enums/FeedbackOutcomeEnum";
import { FeedbackMessageChecker } from "../../shared/helpers/FeedbackMessageChecker";
import type { FeedbackAction } from "../../shared/structs/FeedbackActionStruct";
import type { FeedbackExecuteMessage } from "../../shared/structs/FeedbackExecuteMessageStruct";
import type { FeedbackResult } from "../../shared/structs/FeedbackResultStruct";

export class IsolatedFeedbackBridge {
    private nextRequestId = 1;
    private readonly pendingResults = new Map<number, (result: FeedbackResult) => void>();

    listen(): void {
        window.addEventListener("message", (event) => {
            if (event.source !== window || !FeedbackMessageChecker.isValidResultMessage(event.data)) {
                return;
            }

            const resolveResult = this.pendingResults.get(event.data.requestId);
            if (resolveResult !== undefined) {
                this.pendingResults.delete(event.data.requestId);
                resolveResult(event.data.result);
            }
        });
    }

    requestFeedbackExecution(action: FeedbackAction): Promise<FeedbackResult> {
        const requestId = this.nextRequestId++;
        return new Promise((resolve) => {
            const timeoutId = setTimeout(() => {
                this.pendingResults.delete(requestId);
                const timeoutResult: FeedbackResult = { outcome: FeedbackOutcome.TIMEOUT, detail: "the page did not answer" };
                resolve(timeoutResult);
            }, (FeedbackConstants.REQUEST_TIMEOUT_SEC + 5) * 1000);
            this.pendingResults.set(requestId, (result) => {
                clearTimeout(timeoutId);
                resolve(result);
            });
            const executeMessage: FeedbackExecuteMessage = { source: PageConnectorConstants.MESSAGE_SOURCE, type: "feedback-execute", requestId, action };
            window.postMessage(executeMessage, window.location.origin);
        });
    }
}

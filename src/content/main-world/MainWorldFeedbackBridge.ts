import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import { FeedbackMessageChecker } from "../../shared/helpers/FeedbackMessageChecker";
import type { FeedbackAction } from "../../shared/structs/FeedbackActionStruct";
import type { FeedbackResult } from "../../shared/structs/FeedbackResultStruct";
import type { FeedbackResultMessage } from "../../shared/structs/FeedbackResultMessageStruct";

export class MainWorldFeedbackBridge {
    listenForFeedbackRequests(executeFeedback: (action: FeedbackAction) => Promise<FeedbackResult>): void {
        window.addEventListener("message", async (event) => {
            if (event.source !== window || !FeedbackMessageChecker.isValidExecuteMessage(event.data)) {
                return;
            }
            const resultMessage: FeedbackResultMessage = { source: PageConnectorConstants.MESSAGE_SOURCE, type: "feedback-result", requestId: event.data.requestId, result: await executeFeedback(event.data.action) };
            window.postMessage(resultMessage, window.location.origin);
        });
    }
}

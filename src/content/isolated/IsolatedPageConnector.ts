import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import { PageConnectorMessageChecker } from "../../shared/helpers/PageConnectorMessageChecker";
import type { ExtractedItemsMessage } from "../../shared/structs/ExtractedItemsMessageStruct";
import type { FindingsMessage } from "../../shared/structs/FindingsMessageStruct";
import type { FindingsChangedMessage } from "../../shared/structs/FindingsChangedMessageStruct";

export class IsolatedPageConnector {
    constructor(private readonly onExtractedItems: (message: ExtractedItemsMessage) => readonly number[]) {
        
    }

    sendFindingsChanged(): void {
        const message: FindingsChangedMessage = { source: PageConnectorConstants.MESSAGE_SOURCE, type: "findings-changed" };
        window.postMessage(message, window.location.origin);
    }

    listen(): void {
        window.addEventListener("message", (event) => {
            if (event.source !== window || !PageConnectorMessageChecker.isValidExtractedItemsMessage(event.data)) {
                return;
            }
            const blockedItemIndexes = this.onExtractedItems(event.data);
            if (event.data.findingsRequestId === null) return;
            const findingsMessage: FindingsMessage = { source: PageConnectorConstants.MESSAGE_SOURCE, type: "findings", requestId: event.data.findingsRequestId, blockedItemIndexes };
            window.postMessage(findingsMessage, window.location.origin);
        });
    }
}

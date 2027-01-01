import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import { PageConnectorMessageChecker } from "../../shared/helpers/PageConnectorMessageChecker";
import type { ExtractedItemsMessage } from "../../shared/structs/ExtractedItemsMessageStruct";
import type { ExtractionResult } from "../../shared/structs/ExtractionResultStruct";

export class MainWorldPageConnector {
    private nextFindingsRequestId = 1;
    private readonly pendingFindings = new Map<number, (blockedItemIndexes: readonly number[]) => void>();

    listen(): void {
        window.addEventListener("message", (event) => {
            if (event.source !== window || !PageConnectorMessageChecker.isValidFindingsMessage(event.data)) {
                return;
            }
            const resolveFindings = this.pendingFindings.get(event.data.requestId);
            if (resolveFindings !== undefined) {
                this.pendingFindings.delete(event.data.requestId);
                resolveFindings(event.data.blockedItemIndexes);
            }
        });
    }

    listenForFindingsChanges(onFindingsChanged: () => void): void {
        window.addEventListener("message", (event) => {
            if (event.source === window && PageConnectorMessageChecker.isValidFindingsChangedMessage(event.data)) {
                onFindingsChanged();
            }
        });
    }

    listenForSkipShort(onSkipShort: () => void): void {
        window.addEventListener("message", (event) => {
            if (event.source === window && PageConnectorMessageChecker.isValidSkipShortMessage(event.data)) onSkipShort();
        });
    }

    sendExtraction(extraction: ExtractionResult, feedbackAllowed: boolean): void {
        const chunkSize = PageConnectorConstants.MAX_ENTRIES_PER_MESSAGE;
        for (let start = 0; start < Math.max(extraction.items.length, extraction.usernameChannels.length); start += chunkSize) {
            const message: ExtractedItemsMessage = { source: PageConnectorConstants.MESSAGE_SOURCE, type: "extracted-items", findingsRequestId: null, feedbackAllowed, items: extraction.items.slice(start, start + chunkSize), usernameChannels: extraction.usernameChannels.slice(start, start + chunkSize), aiLabelChannelIds: start === 0 ? extraction.aiLabelChannelIds : [] };
            window.postMessage(message, window.location.origin);
        }
    }

    requestFindings(extraction: ExtractionResult, maxWaitMillisec: number): Promise<readonly number[] | null> {
        if (extraction.items.length > PageConnectorConstants.MAX_ENTRIES_PER_MESSAGE || extraction.usernameChannels.length > PageConnectorConstants.MAX_ENTRIES_PER_MESSAGE) {
            this.sendExtraction(extraction, true);
            return Promise.resolve(null);
        }
        const findingsRequestId = this.nextFindingsRequestId++;
        return new Promise((resolve) => {
            const timeoutId = setTimeout(() => {
                this.pendingFindings.delete(findingsRequestId);
                resolve(null);
            }, maxWaitMillisec);
            this.pendingFindings.set(findingsRequestId, (blockedItemIndexes) => {
                clearTimeout(timeoutId);
                resolve(blockedItemIndexes);
            });
            const message: ExtractedItemsMessage = { source: PageConnectorConstants.MESSAGE_SOURCE, type: "extracted-items", findingsRequestId, feedbackAllowed: true, items: extraction.items, usernameChannels: extraction.usernameChannels, aiLabelChannelIds: extraction.aiLabelChannelIds };
            window.postMessage(message, window.location.origin);
        });
    }
}

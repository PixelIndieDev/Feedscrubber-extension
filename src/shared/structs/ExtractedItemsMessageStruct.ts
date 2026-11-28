import type { ExtractionResult } from "./ExtractionResultStruct";

export interface ExtractedItemsMessage extends ExtractionResult {
    readonly source: string;
    readonly type: "extracted-items";
    readonly findingsRequestId: number | null;
    readonly feedbackAllowed: boolean;
}

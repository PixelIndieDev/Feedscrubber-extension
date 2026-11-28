import type { FeedbackResult } from "./FeedbackResultStruct";

export interface FeedbackResultMessage {
    readonly source: string;
    readonly type: "feedback-result";
    readonly requestId: number;
    readonly result: FeedbackResult;
}

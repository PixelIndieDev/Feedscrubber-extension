import type { FeedbackAction } from "./FeedbackActionStruct";

export interface FeedbackExecuteMessage {
    readonly source: string;
    readonly type: "feedback-execute";
    readonly requestId: number;
    readonly action: FeedbackAction;
}

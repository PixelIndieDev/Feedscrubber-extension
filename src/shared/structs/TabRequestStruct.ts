import type { FeedbackAction } from "./FeedbackActionStruct";

export interface TabRequest {
    readonly type: "feedback.execute";
    readonly action: FeedbackAction;
}

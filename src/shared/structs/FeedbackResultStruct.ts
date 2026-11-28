import type { FeedbackOutcome } from "../enums/FeedbackOutcomeEnum";

export interface FeedbackResult {
    readonly outcome: FeedbackOutcome;
    readonly detail: string;
}

export interface FeedbackRequestBody {
    readonly context: unknown;
    readonly feedbackTokens: readonly string[];
    readonly isFeedbackTokenUnencrypted: boolean;
    readonly shouldMerge: boolean;
}

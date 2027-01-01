export interface FeedbackPauserState {
    readonly pausedUntil: number;
    readonly reason: string | null;
    readonly consecutiveFailures: number;
    readonly pausesInARow?: number;
}

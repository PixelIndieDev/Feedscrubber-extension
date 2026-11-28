import type { FeedbackType } from "../enums/FeedbackTypeEnum";

export interface FeedbackAction {
    readonly type: FeedbackType;
    readonly entityId: string;
    readonly channelIds: readonly string[];
    readonly channelNames: readonly string[];
    readonly feedbackToken: string;
    readonly host: string;
    readonly identityKey: string;
    readonly seenAt: number;
}

export interface ItemScanState {
    readonly channelIds: string[];
    readonly channelNames: string[];
    notInterestedFeedbackToken: string | null;
    dontRecommendChannelFeedbackToken: string | null;
    feedbackContentId: string | null;
}

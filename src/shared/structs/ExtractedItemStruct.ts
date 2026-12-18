import type { ItemIds } from "./ItemIdsStruct";

export interface ExtractedItem extends ItemIds {
    readonly itemType: string;
    readonly title?: string;
    readonly notInterestedFeedbackToken: string | null;
    readonly dontRecommendChannelFeedbackToken: string | null;
}

import type { ExtractedItem } from "./ExtractedItemStruct";
import type { UsernameChannelPair } from "./UsernameChannelPairStruct";

export interface ExtractionResult {
    readonly items: readonly ExtractedItem[];
    readonly usernameChannels: readonly UsernameChannelPair[];
    readonly aiLabelChannelIds?: readonly string[];
}

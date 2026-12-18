import type { ItemContainer } from "./ItemContainerStruct";
import type { ExtractedItem } from "../../../shared/structs/ExtractedItemStruct";

export interface WalkState {
    readonly items: ExtractedItem[];
    readonly itemContainers: ItemContainer[];
    readonly usernameChannels: Map<string, string>;
    readonly aiLabelChannelIds: string[];
    readonly arrayStack: unknown[][];
    readonly elementStack: unknown[];
}

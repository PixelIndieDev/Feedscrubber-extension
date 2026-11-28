import type { ExtractedItem } from "../../../shared/structs/ExtractedItemStruct";

export interface SeenItem {
    readonly item: ExtractedItem;
    readonly seenAt: number;
}

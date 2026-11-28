import type { ItemContainer } from "./ItemContainerStruct";
import type { ExtractionResult } from "../../../shared/structs/ExtractionResultStruct";

export interface VisualsWalkResult {
    readonly extraction: ExtractionResult;
    readonly itemContainers: readonly ItemContainer[];
}

import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";
import { JsonPathHelper } from "./helpers/JsonPathHelper";
import type { ItemContainer } from "./structs/ItemContainerStruct";
import type { VisualsWalkResult } from "./structs/VisualsWalkResultStruct";

export class ResponseRemover {
    isRemovableResponse(endpoint: string, responseData: unknown): boolean {
        if (endpoint !== "browse") return true;

        const trackingServices = JsonPathHelper.readPath(responseData, ["responseContext", "serviceTrackingParams"]);
        if (!Array.isArray(trackingServices)) return false;
        for (const trackingService of trackingServices as unknown[]) {
            const params = JsonPathHelper.readPath(trackingService, ["params"]);
            for (const param of Array.isArray(params) ? params as unknown[] : []) {
                const browseId = JsonPathHelper.readPath(param, ["value"]);
                if (JsonPathHelper.readPath(param, ["key"]) === "browse_id" && typeof browseId === "string") {
                    return InnerTubeFormatConstants.REMOVAL_BROWSE_IDS.has(browseId);
                }
            }
        }
        return false;
    }

    removeBlockedItems(walkResult: VisualsWalkResult, blockedItemIndexes: readonly number[]): boolean {
        let removedAny = false;
        const emptiedContainers: ItemContainer[] = [];
        for (const itemIndex of blockedItemIndexes) {
            const item = walkResult.extraction.items[itemIndex];
            const itemContainer = walkResult.itemContainers[itemIndex];
            if (item === undefined || itemContainer === undefined || itemContainer.array === null || !InnerTubeFormatConstants.REMOVABLE_ITEM_TYPES.has(item.itemType)) {
                continue;
            }

            const elementIndex = itemContainer.array.indexOf(itemContainer.element);
            if (elementIndex === -1) continue;
            itemContainer.array.splice(elementIndex, 1);
            removedAny = true;
            if (itemContainer.array.length === 0) emptiedContainers.push(itemContainer);
        }

        for (const emptiedContainer of emptiedContainers) {
            const outerIndex = emptiedContainer.outerArray?.indexOf(emptiedContainer.outerElement) ?? -1;
            if (outerIndex !== -1) emptiedContainer.outerArray?.splice(outerIndex, 1);
        }
        return removedAny;
    }
}

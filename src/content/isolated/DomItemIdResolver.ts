import type { ItemRegistry } from "./ItemRegistry";
import type { ItemIds } from "../../shared/structs/ItemIdsStruct";
import { SurfaceSelectors } from "./SurfaceSelectors";
import { ListFormatConstants } from "../../shared/constants/ListFormatConstants";
import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";

export class DomItemIdResolver {
    constructor(private readonly itemRegistry: ItemRegistry) {
        
    }

    resolveItemIds(itemRoot: Element): ItemIds {
        let videoId: string | null = null;
        const channelIds: string[] = [];
        const isMusicCard = itemRoot.matches(SurfaceSelectors.MUSIC_CARD_SELECTOR);
        for (const link of itemRoot.querySelectorAll("a[href]")) {
            if (isMusicCard && link.closest(SurfaceSelectors.ITEM_ROOT_SELECTOR) !== null) {
                continue;
            }
            const url = new URL(link.getAttribute("href") ?? "", location.origin);
            const path = url.pathname;
            if (path === "/watch" || path.startsWith("/shorts/")) {
                const candidate = path === "/watch" ? url.searchParams.get("v") : path.slice("/shorts/".length);
                if (videoId === null && candidate !== null && PageConnectorConstants.VIDEO_ID_PATTERN.test(candidate)) {
                    videoId = candidate;
                }
                continue;
            }

            const channelId = path.startsWith("/channel/") ? path.slice("/channel/".length) : path.startsWith("/@") ? this.itemRegistry.channelIdForUsername(path.slice(1).split("/")[0] ?? "") : undefined;
            if (channelId !== undefined && ListFormatConstants.CHANNEL_ID_PATTERN.test(channelId) && !channelIds.includes(channelId)) {
                channelIds.push(channelId);
            }
        }

        if (videoId !== null) {
            for (const channelId of this.itemRegistry.channelIdsForVideo(videoId) ?? []) {
                if (!channelIds.includes(channelId)) channelIds.push(channelId);
            }
        }
        const channelNames: string[] = [];
        for (const channelId of channelIds) {
            channelNames.push(this.itemRegistry.channelNameFor(channelId) ?? "");
        }
        const itemIds: ItemIds = { videoId, channelIds, channelNames };
        return itemIds;
    }
}

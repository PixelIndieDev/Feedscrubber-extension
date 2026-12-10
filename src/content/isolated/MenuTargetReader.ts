import type { DomItemIdResolver } from "./DomItemIdResolver";
import type { ItemRegistry } from "./ItemRegistry";
import { SurfaceSelectors } from "./SurfaceSelectors";
import { ManualAdditionConstants } from "../../shared/constants/ManualAdditionConstants";
import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import type { MenuChannelTarget } from "../../shared/structs/MenuChannelTargetStruct";

export class MenuTargetReader {
    private clickedElement: Element | null = null;
    private clickedAt = 0;

    constructor(private readonly domItemIdResolver: DomItemIdResolver, private readonly itemRegistry: ItemRegistry) {
        
    }

    private static readPageVideoId(): string | null {
        const videoId = location.pathname.startsWith("/shorts/") ? location.pathname.slice("/shorts/".length).split("/")[0] ?? "" : new URLSearchParams(location.search).get("v") ?? "";
        return PageConnectorConstants.VIDEO_ID_PATTERN.test(videoId) ? videoId : null;
    }

    listen(): void {
        for (const eventName of ManualAdditionConstants.MENU_OPENER_EVENTS) {
            document.addEventListener(eventName, (event) => {
                if (!(event.target instanceof Element) || event.target.closest(SurfaceSelectors.PAGE_MENU_CONTAINER_SELECTOR) !== null) {
                    return;
                }
                this.clickedElement = event.target;
                this.clickedAt = Date.now();
            }, { capture: true, passive: true });
        }
    }

    readTarget(): MenuChannelTarget | null {
        const clickedElement = this.clickedElement;
        this.clickedElement = null;
        if (clickedElement === null || Date.now() - this.clickedAt > ManualAdditionConstants.MENU_TARGET_MAX_AGE_MILLISEC) {
            return null;
        }

        const itemRoot = clickedElement.closest(SurfaceSelectors.ITEM_ROOT_SELECTOR);
        const pageVideoRoot = itemRoot === null ? clickedElement.closest(SurfaceSelectors.PAGE_VIDEO_ROOT_SELECTOR) : null;
        const resolveRoot = itemRoot ?? pageVideoRoot ?? clickedElement.closest(SurfaceSelectors.LINK_SELECTOR)?.parentElement ?? null;
        if (resolveRoot === null) return null;
        const pageVideoId = pageVideoRoot === null ? null : MenuTargetReader.readPageVideoId();
        const channelId = (pageVideoId === null ? undefined : this.itemRegistry.channelIdsForVideo(pageVideoId)?.[0]) ?? this.domItemIdResolver.resolveItemIds(resolveRoot).channelIds[0];
        if (channelId === undefined) return null;
        let username = this.itemRegistry.usernameFor(channelId) ?? resolveRoot.querySelector("a[href^='/@']")?.getAttribute("href")?.slice(1).split(/[/?#]/u)[0] ?? "";
        try {
            username = decodeURIComponent(username);
        } catch {
            username = "";
        }
        const target: MenuChannelTarget = { channelId, name: (this.itemRegistry.channelNameFor(channelId) ?? username).replace(/\s+/gu, " ").trim().slice(0, ManualAdditionConstants.MAX_NAME_LENGTH) };
        return target;
    }
}

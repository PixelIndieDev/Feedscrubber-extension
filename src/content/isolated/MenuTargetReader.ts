import type { DomItemIdResolver } from "./DomItemIdResolver";
import type { ItemRegistry } from "./ItemRegistry";
import { SurfaceSelectors } from "./SurfaceSelectors";
import { ListFormatConstants } from "../../shared/constants/ListFormatConstants";
import { ManualAdditionConstants } from "../../shared/constants/ManualAdditionConstants";
import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import type { MenuChannelTarget } from "../../shared/structs/MenuChannelTargetStruct";

export class MenuTargetReader {
    private clickedElement: Element | null = null;

    constructor(private readonly domItemIdResolver: DomItemIdResolver, private readonly itemRegistry: ItemRegistry) {
        
    }

    private static readPageVideoId(): string | null {
        const videoId = location.pathname.slice(ManualAdditionConstants.SHORTS_PATH_PREFIX.length).split("/")[0] ?? "";
        return PageConnectorConstants.VIDEO_ID_PATTERN.test(videoId) ? videoId : null;
    }

    listen(): void {
        for (const eventName of ManualAdditionConstants.MENU_OPENER_EVENTS) {
            document.addEventListener(eventName, (event) => {
                if (!(event.target instanceof Element) || event.target.closest(SurfaceSelectors.PAGE_MENU_CONTAINER_SELECTOR) !== null) {
                    return;
                }
                this.clickedElement = event.target;
            }, { capture: true, passive: true });
        }
    }

    readTarget(): MenuChannelTarget | null {
        const clickedElement = this.clickedElement;
        this.clickedElement = null;
        if (clickedElement === null) return null;

        const itemRoot = clickedElement.closest(SurfaceSelectors.MENU_OPENER_ROOT_SELECTOR);
        const onShortsPlayer = itemRoot === null && location.pathname.startsWith(ManualAdditionConstants.SHORTS_PATH_PREFIX) && clickedElement.closest(SurfaceSelectors.SHORTS_NOT_PLAYER_SELECTOR) === null;
        const shortsChannelBars = onShortsPlayer ? document.querySelectorAll(SurfaceSelectors.SHORTS_CHANNEL_BAR_SELECTOR) : null;
        const resolveRoot = itemRoot ?? (shortsChannelBars?.length === 1 ? shortsChannelBars[0] ?? null : null);
        const pageVideoId = onShortsPlayer ? MenuTargetReader.readPageVideoId() : null;
        let channelId = (pageVideoId === null ? undefined : this.itemRegistry.channelIdsForVideo(pageVideoId)?.[0]) ?? (resolveRoot === null ? undefined : this.domItemIdResolver.resolveItemIds(resolveRoot).channelIds[0]);
        if (channelId === undefined && !onShortsPlayer) {
            const pagePathParts = location.pathname.split("/");
            const pageChannelId = pagePathParts[1] === "channel" ? pagePathParts[2] : pagePathParts[1]?.startsWith("@") === true ? this.itemRegistry.channelIdForUsername(pagePathParts[1]) : undefined;
            if (pageChannelId !== undefined && ListFormatConstants.CHANNEL_ID_PATTERN.test(pageChannelId)) {
                channelId = pageChannelId;
            }
        }

        if (channelId === undefined) {
            if (__FEEDSCR_DEV__ && onShortsPlayer) {
                console.debug(`[feedscr] no channel known for the Short ${pageVideoId ?? "(no ID in the address)"}, the menu gets no block item`);
            }
            return null;
        }
        let username = this.itemRegistry.usernameFor(channelId) ?? resolveRoot?.querySelector("a[href^='/@']")?.getAttribute("href")?.slice(1).split(/[/?#]/u)[0] ?? "";
        try {
            username = decodeURIComponent(username);
        } catch {
            username = "";
        }
        const target: MenuChannelTarget = { channelId, name: (this.itemRegistry.channelNameFor(channelId) ?? username).replace(/\s+/gu, " ").trim().slice(0, ManualAdditionConstants.MAX_NAME_LENGTH) };
        return target;
    }

    readMenuTarget(menuList: Element): MenuChannelTarget | null {
        let channelId: string | undefined;
        for (const channelLink of menuList.querySelectorAll(SurfaceSelectors.MENU_CHANNEL_LINK_SELECTOR)) {
            channelId = ManualAdditionConstants.MENU_CHANNEL_HREF_PATTERN.exec(channelLink.getAttribute("href") ?? "")?.[1];
            if (channelId !== undefined) break;
        }
        if (channelId === undefined) {
            for (const videoLink of menuList.querySelectorAll(SurfaceSelectors.MENU_VIDEO_LINK_SELECTOR)) {
                const videoId = new URL(videoLink.getAttribute("href") ?? "", location.href).searchParams.get("v");
                channelId = videoId === null ? undefined : this.itemRegistry.channelIdsForVideo(videoId)?.[0];
                if (channelId !== undefined) break;
            }
        }
        if (channelId === undefined) return null;
        const target: MenuChannelTarget = { channelId, name: this.itemRegistry.channelNameFor(channelId) ?? "" };
        return target;
    }
}

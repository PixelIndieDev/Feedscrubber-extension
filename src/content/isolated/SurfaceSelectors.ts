export class SurfaceSelectors {
    static readonly HIDDEN_ATTRIBUTE = "data-feedscr-hidden";
    static readonly ITEM_ROOT_SELECTOR = "ytd-rich-item-renderer, ytd-video-renderer, yt-lockup-view-model, ytm-shorts-lockup-view-model-v2, ytm-rich-item-renderer, ytm-video-with-context-renderer, ytm-shorts-lockup-view-model, ytmusic-responsive-list-item-renderer, ytmusic-two-row-item-renderer";

    static isPageExcluded(pathname: string): boolean {
        return pathname.startsWith("/feed/subscriptions") || pathname.startsWith("/@") || pathname.startsWith("/channel/") || pathname.startsWith("/library");
    }
}

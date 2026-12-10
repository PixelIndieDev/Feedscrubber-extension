export class SurfaceSelectors {
    static readonly HIDDEN_ATTRIBUTE = "data-feedscr-hidden";
    static readonly ITEM_ROOT_SELECTOR = "ytd-rich-item-renderer, ytd-video-renderer, yt-lockup-view-model, ytm-shorts-lockup-view-model-v2, ytm-rich-item-renderer, ytm-video-with-context-renderer, ytm-shorts-lockup-view-model, ytmusic-responsive-list-item-renderer, ytmusic-two-row-item-renderer";

    static readonly LINK_SELECTOR = "a[href]";
    static readonly PAGE_MENU_CONTAINER_SELECTOR = "ytmusic-popup-container, ytd-popup-container, bottom-sheet-container";
    static readonly SHORTS_NOT_PLAYER_SELECTOR = "ytd-engagement-panel-section-list-renderer, ytd-masthead, ytm-mobile-topbar-renderer";
    static readonly SHORTS_CHANNEL_BAR_SELECTOR = "yt-reel-channel-bar-view-model";
    static readonly MUSIC_MENU_LIST_SELECTOR = "ytmusic-popup-container tp-yt-iron-dropdown ytmusic-menu-popup-renderer tp-yt-paper-listbox#items";
    static readonly MUSIC_MENU_ITEM_SELECTOR = "ytmusic-menu-service-item-renderer";
    static readonly MUSIC_MENU_ICON_SELECTOR = "yt-icon.icon";
    static readonly MUSIC_MENU_TEXT_SELECTOR = ".text";
    static readonly MUSIC_MENU_CLOSE_SELECTOR = "button#hidden-close-button";
    static readonly MOBILE_SHEET_SELECTOR = "bottom-sheet-container";
    static readonly MOBILE_SHEET_CLOSE_SELECTOR = ":scope > button.close-button";
    static readonly MOBILE_SCRIM_CLOSE_SELECTOR = ":scope > ytw-scrim > button.ytWebScrimHiddenButton";
    static readonly DESKTOP_POPUP_LIST_SELECTOR = "ytd-popup-container tp-yt-iron-dropdown ytd-menu-popup-renderer tp-yt-paper-listbox#items";
    static readonly DESKTOP_POPUP_ITEM_SELECTOR = "ytd-menu-service-item-renderer tp-yt-paper-item";
    static readonly DESKTOP_POPUP_ICON_SELECTOR = "yt-icon";
    static readonly DESKTOP_POPUP_TEXT_SELECTOR = "yt-formatted-string.title";
    static readonly SHEET_LIST_MENU_SELECTOR = "bottom-sheet-container yt-list-view-model[role='menu'], ytd-popup-container yt-list-view-model[role='menu'], bottom-sheet-container .bottom-sheet-media-menu-item";
    static readonly SHEET_LIST_ITEM_SELECTOR = "yt-list-item-view-model";
    static readonly MOBILE_BUTTON_MENU_SELECTOR = "bottom-sheet-container .bottom-sheet-media-menu-item";
    static readonly MOBILE_MENU_BUTTON_SELECTOR = "button.menu-item-button";
    static readonly MOBILE_MENU_ICON_SELECTOR = "c3-icon";
    static readonly MOBILE_MENU_TEXT_SELECTOR = ".ytAttributedStringHost";
    static readonly MENU_CHANNEL_LINK_SELECTOR = "a[href*='channel/UC']";

    static isPageExcluded(pathname: string): boolean {
        return pathname.startsWith("/feed/subscriptions") || pathname.startsWith("/@") || pathname.startsWith("/channel/") || pathname.startsWith("/library");
    }
}

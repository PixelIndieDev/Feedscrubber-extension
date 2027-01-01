export class SurfaceSelectors {
    static readonly HIDDEN_ATTRIBUTE = "data-feedscr-hidden";
    static readonly ITEM_ROOT_SELECTOR = "ytd-rich-item-renderer, ytd-video-renderer, yt-lockup-view-model, ytm-shorts-lockup-view-model-v2, ytm-rich-item-renderer, ytm-video-with-context-renderer, ytm-shorts-lockup-view-model, ytmusic-responsive-list-item-renderer, ytmusic-two-row-item-renderer, ytd-channel-renderer, ytd-playlist-panel-video-renderer, ytm-compact-channel-renderer";
    static readonly MUSIC_CARD_SELECTOR = "ytmusic-card-shelf-renderer";
    static readonly BLOCKABLE_ROOT_SELECTOR = `${SurfaceSelectors.ITEM_ROOT_SELECTOR}, ${SurfaceSelectors.MUSIC_CARD_SELECTOR}`;

    static readonly MENU_OPENER_ROOT_SELECTOR = `${SurfaceSelectors.ITEM_ROOT_SELECTOR}, ytmusic-player-bar, ${SurfaceSelectors.MUSIC_CARD_SELECTOR}, ytd-watch-metadata`;
    static readonly PAGE_MENU_CONTAINER_SELECTOR = "ytmusic-popup-container, ytd-popup-container, bottom-sheet-container";
    static readonly SHORTS_NOT_PLAYER_SELECTOR = "ytd-engagement-panel-section-list-renderer, ytd-masthead, ytm-mobile-topbar-renderer";
    static readonly SHORTS_CHANNEL_BAR_SELECTOR = "yt-reel-channel-bar-view-model";
    static readonly MUSIC_MENU_LIST_SELECTOR = "ytmusic-popup-container tp-yt-iron-dropdown ytmusic-menu-popup-renderer tp-yt-paper-listbox#items";
    static readonly MUSIC_MENU_ITEM_SELECTOR = "ytmusic-menu-service-item-renderer, ytmusic-toggle-menu-service-item-renderer";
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
    static readonly MOBILE_MENU_BUTTON_SELECTOR = "button.menu-item-button";
    static readonly OPEN_MENU_LIST_SELECTOR = `${SurfaceSelectors.MUSIC_MENU_LIST_SELECTOR}, ${SurfaceSelectors.DESKTOP_POPUP_LIST_SELECTOR}, ${SurfaceSelectors.SHEET_LIST_MENU_SELECTOR}`;
    static readonly OPEN_MENU_ROW_SELECTOR = `${SurfaceSelectors.MUSIC_MENU_ITEM_SELECTOR}, ${SurfaceSelectors.DESKTOP_POPUP_ITEM_SELECTOR}, ${SurfaceSelectors.SHEET_LIST_ITEM_SELECTOR}, ytm-menu-item:not([data-feedscr-menu-item]) ${SurfaceSelectors.MOBILE_MENU_BUTTON_SELECTOR}`;
    static readonly MENU_CHANNEL_LINK_SELECTOR = "a[href*='channel/UC']";
    static readonly MENU_VIDEO_LINK_SELECTOR = "a[href*='watch?v=']";
    static readonly MENU_FEEDBACK_ROW_SELECTOR = "ytmusic-menu-service-item-renderer[data-feedscr-menu-icon='NOT_INTERESTED'], ytmusic-menu-service-item-renderer[data-feedscr-menu-icon='REMOVE_CIRCLE'], ytmusic-toggle-menu-service-item-renderer[data-feedscr-menu-icon='VISIBILITY_OFF'], ytd-menu-service-item-renderer[data-feedscr-menu-icon='NOT_INTERESTED'], ytd-menu-service-item-renderer[data-feedscr-menu-icon='HIDE']";
    static readonly MUSIC_REMOVE_FROM_QUEUE_ROW_SELECTOR = "ytmusic-menu-service-item-renderer[data-feedscr-menu-icon='REMOVE']";
    static readonly MENU_FEEDBACK_ICON_SELECTOR = "path[d^='M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1Zm0 2a9 9 0 018.246 12.605'], path[d^='M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1Zm0 2a9 9 0 110 18.001A9 9 0 0112 3Zm4 8'], path[d^='M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1Zm0 2a9 9 0 110 18.001A9 9 0 0112 3Zm2.7'], path[d^='M17.293 5.293 12 10.586 6.707 5.293a1 1 0 10-1.414 1.414L10.586 12l-5.293 5.293']";

    static isPageExcluded(pathname: string): boolean {
        return pathname.startsWith("/feed/subscriptions") || pathname.startsWith("/feed/channels") || pathname.startsWith("/@") || pathname.startsWith("/channel/") || pathname.startsWith("/library");
    }
}

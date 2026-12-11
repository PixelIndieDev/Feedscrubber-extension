export class ManualAdditionConstants {
    static readonly MAX_MANUAL_ADDITIONS = 1024;
    static readonly MAX_NAME_LENGTH = 256;
    static readonly SHORTS_PATH_PREFIX = "/shorts/";
    static readonly PAGE_MENU_ITEM_ATTRIBUTE = "data-feedscr-menu-item";
    static readonly PAGE_MENU_WATCH_FRAMES = 90;
    static readonly MENU_CLOSE_WATCH_FRAMES = 90;
    static readonly AFTER_MENU_CLOSE_DELAY_MILLISEC = 300;
    static readonly PAGE_MENU_TAP_SLOP_PX = 10;
    static readonly ESCAPE_KEY_CODE = 27;
    static readonly MENU_OPENER_EVENTS = ["contextmenu", "click"];
    static readonly MENU_CHANNEL_HREF_PATTERN = /(?:^|\/)channel\/(UC[0-9A-Za-z_-]{22})(?:$|[/?#])/u;
    static readonly SVG_NAMESPACE = "http://www.w3.org/2000/svg";
    static readonly POPUP_ICON_SIZE_PX = 24;
    static readonly MUSIC_ICON_SIZE_PX = 18;
    static readonly SHEET_ICON_SIZE_PX = 24;
    static readonly SHEET_LAYOUT_DEFAULT_CLASS = "ytListItemViewModelLayoutWrapper ytListItemViewModelContainer ytListItemViewModelTappable ytListItemViewModelInPopup ytListItemViewModelNoTrailingText";
    static readonly MENU_HOST_STYLES = ["box-sizing", "min-height", "padding-top", "padding-right", "padding-bottom", "padding-left", "gap", "color"];
    static readonly MENU_ICON_STYLES = ["margin-top", "margin-right", "margin-bottom", "margin-left", "width", "height", "flex-shrink", "color"];
    static readonly MENU_TEXT_STYLES = ["font-family", "font-size", "font-weight", "line-height", "letter-spacing", "color", "margin-top", "margin-right", "margin-bottom", "margin-left"];
    static readonly SHARE_ALARM_NAME = "manual-additions-share";
    static readonly SHARE_PERIOD_MINUTES = 1440;
    static readonly MIN_SHARE_GAP_MINUTES = 1320;
    static readonly ACCEPTED_SHARE_RESULT = "accepted";
    static readonly MILLISEC_PER_MINUTE = 60000;
    static readonly MAX_SHARED_PER_REQUEST = 1024;
    static readonly DATA_COLLECTION_TYPE = "websiteActivity";
}

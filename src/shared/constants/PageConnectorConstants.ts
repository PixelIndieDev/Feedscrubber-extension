export class PageConnectorConstants {
    static readonly MESSAGE_SOURCE = "feedscr";
    static readonly MAX_ENTRIES_PER_MESSAGE = 1024;
    static readonly MAX_CHANNELS_PER_ITEM = 32;
    static readonly RESPONSE_FINDINGS_WAIT_MILLISEC = 100;
    static readonly CHECK_FINDINGS_WAIT_MILLISEC = 2048;
    static readonly MAX_ITEM_TYPE_LENGTH = 64;
    static readonly MAX_USERNAME_LENGTH = 64;
    static readonly MAX_CHANNEL_NAME_LENGTH = 128;
    static readonly MAX_TITLE_LENGTH = 256;
    static readonly MAX_AI_LABEL_CHANNELS = 8;
    static readonly MAX_FEEDBACK_TOKEN_LENGTH = 8192;
    static readonly VIDEO_ID_PATTERN = /^[0-9A-Za-z_-]{11}$/;
    static readonly MAX_SUBSCRIPTIONS = 8192;
    static readonly IDENTITY_KEY_PATTERN = /^[0-9a-f]{16}$/;
}

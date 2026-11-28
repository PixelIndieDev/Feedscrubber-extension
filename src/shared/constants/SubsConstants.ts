export class SubsConstants {
	// format
    static readonly RECORD_LENGTH = 32;
    static readonly NAME_HASH_LENGTH = 8;
    static readonly UNKNOWN_NAME_HASH = "--------";
    static readonly TOPIC_SUFFIX = " - Topic";
	
	// syncing
	static readonly SYNC_INTERVAL_HOURS = 24;
    static readonly ATTEMPT_RETRY_HOURS = 1;
    static readonly PAGE_READ_INTERVAL_HOURS = 24;
    static readonly PAGE_READ_RETRY_HOURS = 6;
    static readonly MUSIC_REFRESH_AFTER_SUBSCRIBE_SEC = 3;
    static readonly CHANGE_REFRESH_GAP_SEC = 60;
}

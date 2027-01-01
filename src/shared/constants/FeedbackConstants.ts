export class FeedbackConstants {
	// storage keys
    static readonly KEY_PREFIX = __FEEDSCR_LIVE_FEEDBACK__ ? "feedback." : "feedbackDryRun.";
    static readonly QUEUE = FeedbackConstants.KEY_PREFIX + "queue";
    static readonly SENT = FeedbackConstants.KEY_PREFIX + "sent";
    static readonly COUNTERS = FeedbackConstants.KEY_PREFIX + "counters";
    static readonly PAUSER = FeedbackConstants.KEY_PREFIX + "pauser";
	
	// pacing
    static readonly MIN_DELAY_SEC = 2;
    static readonly MAX_DELAY_SEC = 26;
    static readonly MAX_SENDS_PER_HOUR = 52;
    static readonly MAX_SENDS_PER_DAY = 967;
    static readonly ENTITY_COOLDOWN_DAYS = 90;
    static readonly TOKEN_MAX_AGE_HOURS = 1;
    static readonly QUEUE_LIMIT = 1024;
    static readonly SEEN_ITEM_LIMIT = 4096;
    static readonly SEEN_ITEM_CLEANUP_MINUTES = 5;
    static readonly PAUSER_FIRST_PAUSE_HOURS = 1;
    static readonly PAUSER_PAUSE_HOURS = 24;
    static readonly PAUSER_FAILURE_LIMIT = 3;
    static readonly REQUEST_TIMEOUT_SEC = 15;
    static readonly QUEUE_REMOVAL_MIN_DELAY_SEC = 1;
    static readonly QUEUE_REMOVAL_MAX_DELAY_SEC = 4;
    static readonly QUEUE_REMOVAL_RETRY_START_MINUTES = 1;
    static readonly QUEUE_REMOVAL_RETRY_MAX_MINUTES = 32;
    static readonly QUEUE_REMOVAL_MAX_ATTEMPTS = 3;
    static readonly NO_TAB_RETRY_MINUTES = 32;
    static readonly SEND_ALARM_NAME = "feedback-send";
}

import { StrictnessMode } from "../enums/StrictnessModeEnum";

export class ListFormatConstants {
    static readonly SCHEMA_VERSION = 1;
    static readonly CHANNEL_ID_LENGTH = 24;
    static readonly CHANNEL_ID_PATTERN = /^UC[0-9A-Za-z_-]{22}$/;
    static readonly MAX_CHANNEL_COUNT = 131072;
    static readonly MAX_CONFIDENCE = 100;
    static readonly ENTRY_SOURCES: ReadonlySet<string> = new Set(["man", "auto"]);
    static readonly USERNAME_PATTERN = /^@[^\s/?#@]+$/u;
    static readonly MAX_USERNAME_LENGTH = 256;
    static readonly PACKAGED_LIST_FILE_NAME = "blocklist.json";
    static readonly MIN_CONFIDENCE_BY_MODE: Readonly<Record<StrictnessMode, number>> = { [StrictnessMode.RELAXED]: 90, [StrictnessMode.BALANCED]: 75, [StrictnessMode.STRICT]: 60 };
    static readonly DEFAULT_MODE = StrictnessMode.BALANCED;
    static readonly USER_SYNC_COOLDOWN_SEC = 60;
}

import type { BlocklistEntry } from "./BlocklistEntryStruct";

export interface BlocklistFile {
    readonly generatedAt: string | null;
    readonly channels: readonly BlocklistEntry[];
}

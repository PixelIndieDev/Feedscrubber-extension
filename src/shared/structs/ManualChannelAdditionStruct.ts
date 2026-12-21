import type { StrictnessMode } from "../enums/StrictnessModeEnum";

export interface ManualChannelAddition {
    readonly name: string;
    readonly addedAt: number;
    readonly listed: boolean;
    readonly sharedAt: number | null;
    readonly foundInMode?: StrictnessMode;
}

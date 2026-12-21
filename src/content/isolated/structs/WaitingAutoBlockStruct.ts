import type { StrictnessMode } from "../../../shared/enums/StrictnessModeEnum";

export interface WaitingAutoBlock {
    readonly channelName: string;
    readonly foundInMode: StrictnessMode;
}

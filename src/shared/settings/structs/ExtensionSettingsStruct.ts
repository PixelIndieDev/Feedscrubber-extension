import type { StrictnessMode } from "../../enums/StrictnessModeEnum";

export interface ExtensionSettings {
    readonly mode: StrictnessMode;
    readonly feedbackEnabled: boolean;
    readonly shareManualAdditions: boolean;
    readonly aiDetectionEnabled: boolean;
    readonly autoBlockDetected: boolean;
}

import type { MenuChannelTarget } from "./MenuChannelTargetStruct";
import type { FeedbackAction } from "./FeedbackActionStruct";
import type { StrictnessMode } from "../enums/StrictnessModeEnum";

export interface ExtensionRequest {
    readonly type: "list.sync" | "settings.setMode" | "settings.setFeedback" | "settings.setShareManualAdditions" | "settings.setAiDetection" | "settings.setAutoBlock" | "autoAddition.add" | "manualAddition.remove" | "manualAddition.add" | "feedback.enqueue" | "feedback.tabReady" | "subscriptions.readYTPage" | "dev.addChannel" | "dev.removeChannel" | "dev.sendNextFeedback" | "dev.shareManualAdditions";
    readonly mode?: StrictnessMode;
    readonly feedbackEnabled?: boolean;
    readonly shareManualAdditions?: boolean;
    readonly aiDetectionEnabled?: boolean;
    readonly autoBlockDetected?: boolean;
    readonly input?: string;
    readonly confidence?: number;
    readonly channelId?: string;
    readonly target?: MenuChannelTarget;
    readonly actions?: readonly FeedbackAction[];
    readonly identityKey?: string;
    readonly host?: string;
}

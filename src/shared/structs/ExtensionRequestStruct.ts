import type { FeedbackAction } from "./FeedbackActionStruct";
import type { StrictnessMode } from "../enums/StrictnessModeEnum";

export interface ExtensionRequest {
    readonly type: "list.sync" | "settings.setMode" | "settings.setFeedback" | "feedback.enqueue" | "feedback.tabReady" | "subscriptions.readYTPage" | "dev.addChannel" | "dev.removeChannel" | "dev.sendNextFeedback";
    readonly mode?: StrictnessMode;
    readonly feedbackEnabled?: boolean;
    readonly input?: string;
    readonly confidence?: number;
    readonly channelId?: string;
    readonly actions?: readonly FeedbackAction[];
    readonly identityKey?: string;
    readonly host?: string;
}

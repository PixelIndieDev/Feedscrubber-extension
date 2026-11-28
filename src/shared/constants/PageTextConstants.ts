import { StrictnessMode } from "../enums/StrictnessModeEnum";

export class PageTextConstants {
    // shared
    static readonly EXTENSION_NAME = "Feedscrubber";
    static readonly FEEDBACK_LEGEND = "Send feedback to YouTube";
    static readonly FEEDBACK_SWITCH_LABEL = "Send \"Not interested\" and \"Don't recommend channel\" requests for the AI videos Feedscrubber hides";
    static readonly FEEDBACK_SWITCH_HINT = "Off by default. Requests go to YouTube in your own account, slowly and in the background.";

    // popup
    static readonly MODE_LEGEND = "Mode";
    static readonly MODE_NAMES: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "Strict", [StrictnessMode.BALANCED]: "Balanced", [StrictnessMode.RELAXED]: "Relaxed" };
    static readonly MODE_EFFECTS: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "blocks the most", [StrictnessMode.BALANCED]: "in between", [StrictnessMode.RELAXED]: "only high confidence" };
    static readonly MODE_OPTION = (modeName: string, minConfidence: number, modeEffect: string): string => `${modeName}: blocks channels with confidence ${minConfidence}% and up (${modeEffect})`;
    static readonly FLAVOR_FEEDBACK_ON = "Currently Feedscrubber quietly tells YouTube you're not interested in the AI videos it hides.";
    static readonly FLAVOR_FEEDBACK_OFF = "Currently Feedscrubber hides AI videos. Turn on feedback to also tell YouTube you're not interested in them.";
    static readonly LIST_NOT_SYNCED = "Not synced yet";
    static readonly LIST_STATUS = (blockedCount: number, listedCount: number, checkedAt: string, listDate: string | null): string => `Blocking ${blockedCount} of ${listedCount} listed channels. Checked ${checkedAt}${listDate === null ? "" : `, list from ${listDate}`}.`;
    static readonly LIST_SYNC_FAILED = (error: string): string => `Last sync failed: ${error}`;
    static readonly FEEDBACK_OFF = "Feedback: off";
    static readonly FEEDBACK_PAUSED = (pausedUntil: string, reason: string | null): string => `Feedback paused until ${pausedUntil}: ${reason}`;
    static readonly FEEDBACK_ON = (waitingCount: number): string => `Feedback: on, ${waitingCount} waiting.`;
    static readonly FEEDBACK_DRY_RUN = (waitingCount: number): string => `Feedback: dry run, nothing is sent, ${waitingCount} waiting.`;
    static readonly SYNC_BUTTON = "Sync list";
    static readonly SYNC_RUNNING = "Syncing...";
    static readonly SYNC_UPDATED = "List updated";
    static readonly SYNC_UNCHANGED = "No changes";
    static readonly SYNC_TOO_SOON = (waitSec: number): string => `Checked just now, try again in ${waitSec}s`;
    static readonly SYNC_FAILED = "Sync failed";

    // player question
    static readonly PLAYER_QUESTION_TITLE = "Feedscrubber is installed";
    static readonly PLAYER_QUESTION_WORKING = "This extension will keep working for as long as it is installed/enabled. Disabling/uninstalling the extension stops it from working.";
    static readonly PLAYER_QUESTION_FEEDBACK = "Sending \"Not interested\" and \"Don't recommend channel\" feedback to YouTube is off until you turn it on below or in the extension's menu.";
    static readonly PRIVACY_POLICY_LINK = "Privacy policy";
    static readonly PLAYER_QUESTION_CLOSE = "Got it";
}

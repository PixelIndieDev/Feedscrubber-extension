import { StrictnessMode } from "../enums/StrictnessModeEnum";

export class PageTextConstants {
    static readonly LANGUAGE: string = "en";

    // shared
    static readonly EXTENSION_NAME: string = "Feedscrubber";
    static readonly FEEDBACK_LEGEND: string = "Send feedback to YouTube";
    static readonly FEEDBACK_SWITCH_LABEL: string = "Send \"Not interested\" and \"Don't recommend channel\" requests for the AI videos Feedscrubber hides";
    static readonly FEEDBACK_SWITCH_HINT: string = "Off by default. Requests go to YouTube in your own account, slowly and in the background.";
    static readonly PAGE_MENU_BLOCK_CHANNEL: string = "Block this channel with Feedscrubber";
    static readonly PAGE_MENU_BLOCKED: string = "Blocked with Feedscrubber";
    static readonly PAGE_MENU_ALREADY_ADDED: string = "Already added";
    static readonly PAGE_MENU_ADDITIONS_FULL: string = "Your manual additions are full";

    // popup
    static readonly MODE_LEGEND: string = "Mode";
    static readonly MODE_NAMES: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "Strict", [StrictnessMode.BALANCED]: "Balanced", [StrictnessMode.RELAXED]: "Relaxed" };
    static readonly MODE_EFFECTS: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "blocks the most", [StrictnessMode.BALANCED]: "in between", [StrictnessMode.RELAXED]: "only high confidence" };
    static readonly MODE_OPTION = (modeName: string, minConfidence: number, modeEffect: string): string => `${modeName}: blocks channels with confidence ${minConfidence}% and up (${modeEffect})`;
    static readonly FLAVOR_FEEDBACK_ON: string = "Currently Feedscrubber quietly tells YouTube you're not interested in the AI videos it hides.";
    static readonly FLAVOR_FEEDBACK_OFF: string = "Currently Feedscrubber hides AI videos. Turn on feedback to also tell YouTube you're not interested in them.";
    static readonly LIST_NOT_SYNCED: string = "Not synced yet";
    static readonly LIST_STATUS = (blockedCount: string, listedCount: number, checkedAt: string, listDate: string | null): string => `Blocking ${blockedCount} of ${listedCount} listed channels. Checked ${checkedAt}${listDate === null ? "" : `, list from ${listDate}`}.`;
    static readonly LIST_SYNC_FAILED = (error: string): string => `Last sync failed: ${error}`;
    static readonly FEEDBACK_OFF: string = "Feedback: off";
    static readonly FEEDBACK_PAUSED = (pausedUntil: string, reason: string | null): string => `Feedback paused until ${pausedUntil}: ${reason}`;
    static readonly FEEDBACK_ON = (waitingCount: number): string => `Feedback: on, ${waitingCount} waiting.`;
    static readonly FEEDBACK_DRY_RUN = (waitingCount: number): string => `Feedback: dry run, nothing is sent, ${waitingCount} waiting.`;
    static readonly SYNC_BUTTON: string = "Sync list";
    static readonly SYNC_RUNNING: string = "Syncing...";
    static readonly SYNC_UPDATED: string = "List updated";
    static readonly SYNC_UNCHANGED: string = "No changes";
    static readonly SYNC_TOO_SOON = (waitSec: number): string => `Checked just now, try again in ${waitSec}s`;
    static readonly SYNC_FAILED: string = "Sync failed";
    static readonly MANUAL_TOGGLE = (additionCount: number): string => `Blocked channels (${additionCount})`;
    static readonly MANUAL_TITLE: string = "Blocked channels";
    static readonly MANUAL_BACK: string = "Back";
    static readonly MANUAL_HINT: string = "Add channels with \"Block this channel with Feedscrubber\" in the three-dot menu of a video, Short or song, or let the automatic AI detection add them. Ones you add are blocked in every mode, found ones in the mode shown and stricter modes. Crossed out ones are on the blocklist now. A channel you remove is never found automatically again. The menu option is not shown in private windows.";
    static readonly MANUAL_LIST_LEGEND: string = "Your blocked channels";
    static readonly MANUAL_SEARCH_LABEL: string = "Search";
    static readonly MANUAL_SEARCH_PLACEHOLDER: string = "Channel name or ID";
    static readonly MANUAL_HIDE_LISTED: string = "Only show channels that are not on the blocklist";
    static readonly MANUAL_COUNT = (additionCount: number, maxAdditions: number): string => `Manual additions: ${additionCount} of ${maxAdditions}`;
    static readonly MANUAL_EMPTY: string = "No blocked channels yet.";
    static readonly MANUAL_NO_MATCH: string = "No blocked channels match.";
    static readonly MANUAL_UNNAMED: string = "Unknown name";
    static readonly MANUAL_LISTED: string = "On the blocklist now";
    static readonly MANUAL_REMOVE: string = "Remove";
    static readonly MANUAL_REMOVE_LABEL = (channelName: string): string => `Remove ${channelName}`;
    static readonly SHARE_LEGEND: string = "Help the blocklist";
    static readonly SHARE_SWITCH_LABEL: string = "Share my blocked channels with Feedscrubber";
    static readonly SHARE_SWITCH_HINT: string = "Off by default. About once a day, the IDs of new blocked channels (added by you or found automatically) that are not on the blocklist are sent to Feedscrubber's server to be checked. Nothing else is sent.";
    static readonly MANUAL_AUTOMATIC = (modeName: string | null): string => modeName === null ? "Automatic detection" : `Automatic detection - ${modeName}`;
    static readonly AI_DETECTION_LEGEND: string = "Automatic AI detection";
    static readonly AI_DETECTION_SWITCH_LABEL: string = "Hide very obvious AI videos, Shorts and songs that are not on the blocklist yet";
    static readonly AI_DETECTION_SWITCH_HINT: string = "On by default. Runs in your browser, using only what YouTube shows: its own \"Made with AI\" label, or clear signs in the title and channel name, like \"AI generated\" or \"#aiart\". Follows the Mode setting: Strict finds more, Relaxed only the clearest cases.";
    static readonly AUTO_BLOCK_SWITCH_LABEL: string = "Block the channels it finds with Feedscrubber";
    static readonly AUTO_BLOCK_SWITCH_HINT: string = "On by default. They appear under Blocked channels, where you can remove them. Nothing is saved in private windows.";

    // player question
    static readonly PLAYER_QUESTION_TITLE: string = "Feedscrubber is installed";
    static readonly PLAYER_QUESTION_WORKING: string = "This extension will keep working for as long as it is installed/enabled. Disabling/uninstalling the extension stops it from working.";
    static readonly PLAYER_QUESTION_FEEDBACK: string = "Sending \"Not interested\" and \"Don't recommend channel\" feedback to YouTube is off until you turn it on below or in the extension's menu.";
    static readonly PLAYER_QUESTION_AI_DETECTION: string = "Feedscrubber also hides very obvious AI videos, Shorts and songs it finds on its own, and blocks their channels. This runs in your browser and can be turned off in the extension's menu.";
    static readonly PRIVACY_POLICY_LINK: string = "Privacy policy";
    static readonly PRIVACY_POLICY_FILE: string = "PRIVACY.md";
    static readonly PLAYER_QUESTION_CLOSE: string = "Got it";
}

import { ManualAdditionsPanel } from "./ManualAdditionsPanel";
import { PermissionsAccessor } from "../../../../platform/PermissionsAccessor";
import { RuntimeAccessor } from "../../../../platform/RuntimeAccessor";
import { StorageAccessor } from "../../../../platform/StorageAccessor";
import { FeedbackConstants } from "../../../../shared/constants/FeedbackConstants";
import { ListFormatConstants } from "../../../../shared/constants/ListFormatConstants";
import { StorageKeyConstants } from "../../../../shared/constants/StorageKeyConstants";
import { ListSyncOutcome } from "../../../../shared/enums/ListSyncOutcomeEnum";
import { StrictnessMode } from "../../../../shared/enums/StrictnessModeEnum";
import { SettingsSaving } from "../../../../shared/settings/SettingsSaving";
import type { FeedbackPauserState } from "../../../../background/feedback/structs/FeedbackPauserStateStruct";
import type { ActiveListMeta } from "../../../../shared/structs/ActiveListMetaStruct";
import type { ExtensionRequest } from "../../../../shared/structs/ExtensionRequestStruct";
import type { ListMeta } from "../../../../shared/structs/ListMetaStruct";
import { AsyncFailureHelper } from "../../../../shared/helpers/AsyncFailureHelper";
import { PageTextHelper } from "../../../../shared/helpers/PageTextHelper";

const storage = new StorageAccessor();
const userLocales = [...navigator.languages];
const pageTexts = PageTextHelper.pickTexts(userLocales);
const runtime = new RuntimeAccessor();
const settingsLoading = new SettingsSaving(storage).loadSettings();
const listStatus = document.getElementById("list-status") as HTMLElement;
const listError = document.getElementById("list-error") as HTMLElement;
const syncListButton = document.getElementById("sync-list") as HTMLButtonElement;
const syncResult = document.getElementById("sync-result") as HTMLElement;

async function renderModeOptions(): Promise<void> {
    const currentMode = (await settingsLoading).mode;
    const modeOptions = document.getElementById("mode-options") as HTMLElement;
    for (const mode of [StrictnessMode.STRICT, StrictnessMode.BALANCED, StrictnessMode.RELAXED]) {
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "mode";
        radio.checked = mode === currentMode;
        radio.addEventListener("change", () => {
            const setModeRequest: ExtensionRequest = { type: "settings.setMode", mode };
            AsyncFailureHelper.runSafely(runtime.sendToServiceWorker(setModeRequest), "sendToServiceWorker");
        });
        const label = document.createElement("label");
        label.append(radio, ` ${pageTexts.MODE_OPTION(pageTexts.MODE_NAMES[mode], ListFormatConstants.MIN_CONFIDENCE_BY_MODE[mode], pageTexts.MODE_EFFECTS[mode])}`);
        modeOptions.append(label);
    }
}

async function renderFeedbackOption(): Promise<void> {
    const feedbackEnabled = (await settingsLoading).feedbackEnabled;
    const feedbackCheckbox = document.getElementById("feedback-enabled") as HTMLInputElement;
    feedbackCheckbox.checked = feedbackEnabled;
    renderFlavorText(feedbackEnabled);
    feedbackCheckbox.addEventListener("change", () => {
        const setFeedbackRequest: ExtensionRequest = { type: "settings.setFeedback", feedbackEnabled: feedbackCheckbox.checked };
        renderFlavorText(feedbackCheckbox.checked);
        AsyncFailureHelper.runSafely(runtime.sendToServiceWorker(setFeedbackRequest), "sendToServiceWorker");
    });
}

async function renderAiDetectionOptions(): Promise<void> {
    const settings = await settingsLoading;
    const aiDetectionCheckbox = document.getElementById("ai-detection-enabled") as HTMLInputElement;
    const autoBlockCheckbox = document.getElementById("auto-block-enabled") as HTMLInputElement;
    aiDetectionCheckbox.checked = settings.aiDetectionEnabled;
    autoBlockCheckbox.checked = settings.autoBlockDetected;
    autoBlockCheckbox.disabled = !settings.aiDetectionEnabled;
    aiDetectionCheckbox.addEventListener("change", () => {
        autoBlockCheckbox.disabled = !aiDetectionCheckbox.checked;
        const setAiDetectionRequest: ExtensionRequest = { type: "settings.setAiDetection", aiDetectionEnabled: aiDetectionCheckbox.checked };
        AsyncFailureHelper.runSafely(runtime.sendToServiceWorker(setAiDetectionRequest), "sendToServiceWorker");
    });
    autoBlockCheckbox.addEventListener("change", () => {
        const setAutoBlockRequest: ExtensionRequest = { type: "settings.setAutoBlock", autoBlockDetected: autoBlockCheckbox.checked };
        AsyncFailureHelper.runSafely(runtime.sendToServiceWorker(setAutoBlockRequest), "sendToServiceWorker");
    });
}

function renderFlavorText(feedbackEnabled: boolean): void {
    (document.getElementById("flavor-text") as HTMLElement).textContent = feedbackEnabled ? pageTexts.FLAVOR_FEEDBACK_ON : pageTexts.FLAVOR_FEEDBACK_OFF;
}

async function renderListStatus(): Promise<void> {
    const storedValues = await storage.getValues([StorageKeyConstants.LIST_META, StorageKeyConstants.ACTIVE_META]);
    const listMeta = storedValues[StorageKeyConstants.LIST_META] as ListMeta | undefined;

    if (listMeta?.syncedAt === null || listMeta?.syncedAt === undefined) {
        listStatus.textContent = pageTexts.LIST_NOT_SYNCED;
    } else {
        const activeMeta = storedValues[StorageKeyConstants.ACTIVE_META] as ActiveListMeta | undefined;
        const extraChannelCount = activeMeta?.extraChannelCount ?? 0;
        listStatus.textContent = pageTexts.LIST_STATUS(extraChannelCount > 0 ? `${(activeMeta?.channelCount ?? 0) - extraChannelCount} + ${extraChannelCount}` : String(activeMeta?.channelCount ?? 0), listMeta.channelCount, new Date(listMeta.syncedAt).toLocaleString(userLocales), listMeta.generatedAt === null ? null : new Date(listMeta.generatedAt).toLocaleDateString(userLocales));
    }
    listError.hidden = listMeta?.lastError === null || listMeta?.lastError === undefined;
    listError.textContent = listError.hidden ? "" : pageTexts.LIST_SYNC_FAILED(String(listMeta?.lastError));
}

async function renderFeedbackStatus(): Promise<void> {
    const storedValues = await storage.getValues([FeedbackConstants.QUEUE, FeedbackConstants.PAUSER]);
    const queue = storedValues[FeedbackConstants.QUEUE];
    const pauserState = storedValues[FeedbackConstants.PAUSER] as FeedbackPauserState | undefined;
    const waitingCount = Array.isArray(queue) ? queue.length : 0;
    const feedbackStatus = document.getElementById("feedback-status") as HTMLElement;

    if (!(await new SettingsSaving(storage).loadSettings()).feedbackEnabled) {
        feedbackStatus.textContent = pageTexts.FEEDBACK_OFF;
        feedbackStatus.className = "";
    } else if (pauserState !== undefined && pauserState.pausedUntil > Date.now()) {
        feedbackStatus.textContent = pageTexts.FEEDBACK_PAUSED(new Date(pauserState.pausedUntil).toLocaleString(userLocales), pauserState.reason);
        feedbackStatus.className = "error";
    } else {
        feedbackStatus.textContent = __FEEDSCR_LIVE_FEEDBACK__ ? pageTexts.FEEDBACK_ON(waitingCount) : pageTexts.FEEDBACK_DRY_RUN(waitingCount);
        feedbackStatus.className = "";
    }
}

syncListButton.addEventListener("click", async () => {
    syncListButton.disabled = true;
    syncResult.textContent = pageTexts.SYNC_RUNNING;
    const syncRequest: ExtensionRequest = { type: "list.sync" };
    const outcome = await runtime.sendToServiceWorker(syncRequest).catch(() => ListSyncOutcome.FAILED);
    if (outcome === ListSyncOutcome.UPDATED) {
        syncResult.textContent = pageTexts.SYNC_UPDATED;
    } else if (outcome === ListSyncOutcome.UNCHANGED) {
        syncResult.textContent = pageTexts.SYNC_UNCHANGED;
    } else if (outcome === ListSyncOutcome.TOO_SOON) {
        const attemptedAt = ((await storage.getValues([StorageKeyConstants.LIST_META]))[StorageKeyConstants.LIST_META] as ListMeta | undefined)?.attemptedAt ?? Date.now();
        syncResult.textContent = pageTexts.SYNC_TOO_SOON(Math.max(1, Math.ceil((attemptedAt + ListFormatConstants.USER_SYNC_COOLDOWN_SEC * 1000 - Date.now()) / 1000)));
    } else {
        syncResult.textContent = pageTexts.SYNC_FAILED;
    }
    syncListButton.disabled = false;
});
storage.addChangeListener((changedKeys) => {
    if (changedKeys.includes(StorageKeyConstants.LIST_META) || changedKeys.includes(StorageKeyConstants.ACTIVE_META)) {
        AsyncFailureHelper.runSafely(renderListStatus(), "renderListStatus");
    }

    if (changedKeys.includes(FeedbackConstants.QUEUE) || changedKeys.includes(FeedbackConstants.PAUSER) || changedKeys.includes(StorageKeyConstants.SETTINGS)) {
        AsyncFailureHelper.runSafely(renderFeedbackStatus(), "renderFeedbackStatus");
    }
});

PageTextHelper.fillPageTexts(pageTexts);
AsyncFailureHelper.runSafely(renderModeOptions(), "renderModeOptions");
AsyncFailureHelper.runSafely(renderFeedbackOption(), "renderFeedbackOption");
AsyncFailureHelper.runSafely(renderAiDetectionOptions(), "renderAiDetectionOptions");
AsyncFailureHelper.runSafely(renderListStatus(), "renderListStatus");
AsyncFailureHelper.runSafely(renderFeedbackStatus(), "renderFeedbackStatus");
new ManualAdditionsPanel(storage, runtime, new PermissionsAccessor(), pageTexts).start();

import { AccountSubsTracker } from "./AccountSubsTracker";
import { AiChannelDetector } from "./AiChannelDetector";
import { DomBlocker } from "./DomBlocker";
import { DomItemIdResolver } from "./DomItemIdResolver";
import { FeedbackCollector } from "./FeedbackCollector";
import { IsolatedFeedbackBridge } from "./IsolatedFeedbackBridge";
import { IsolatedPageConnector } from "./IsolatedPageConnector";
import { IsolatedSubsBridge } from "./IsolatedSubsBridge";
import { ItemRegistry } from "./ItemRegistry";
import { MenuTargetReader } from "./MenuTargetReader";
import { OpenMenuSyncer } from "./OpenMenuSyncer";
import { PageMenuItemAdder } from "./PageMenuItemAdder";
import type { ItemIds } from "../../shared/structs/ItemIdsStruct";
import { SubsSaving } from "./SubsSaving";
import { FindingsService } from "./FindingsService";
import { MemoryOverlayStorageAccessor } from "../../platform/MemoryOverlayStorageAccessor";
import { RuntimeAccessor } from "../../platform/RuntimeAccessor";
import { StorageAccessor } from "../../platform/StorageAccessor";
import { FeedbackConstants } from "../../shared/constants/FeedbackConstants";
import { ManualAdditionConstants } from "../../shared/constants/ManualAdditionConstants";
import { StorageKeyConstants } from "../../shared/constants/StorageKeyConstants";
import { FeedbackOutcome } from "../../shared/enums/FeedbackOutcomeEnum";
import { FeedbackMessageChecker } from "../../shared/helpers/FeedbackMessageChecker";
import { SettingsSaving } from "../../shared/settings/SettingsSaving";
import type { ExtensionRequest } from "../../shared/structs/ExtensionRequestStruct";
import type { FeedbackAction } from "../../shared/structs/FeedbackActionStruct";
import type { FeedbackResult } from "../../shared/structs/FeedbackResultStruct";
import { AsyncFailureHelper } from "../../shared/helpers/AsyncFailureHelper";

const storage = new StorageAccessor();
const itemRegistry = new ItemRegistry();
const findingsService = new FindingsService(storage);
const domItemIdResolver = new DomItemIdResolver(itemRegistry);
const domBlocker = new DomBlocker(findingsService, domItemIdResolver);
const menuTargetReader = new MenuTargetReader(domItemIdResolver, itemRegistry);
const runtime = new RuntimeAccessor();
const inPrivateWindow = runtime.isInPrivateWindow();
const subsStorage = inPrivateWindow ? new MemoryOverlayStorageAccessor(storage) : storage;
const subscriptionSaving = new SubsSaving(subsStorage);
const feedbackCollector = new FeedbackCollector(findingsService, itemRegistry, location.hostname, (actions) => {
    const enqueueRequest: ExtensionRequest = { type: "feedback.enqueue", actions };
    AsyncFailureHelper.runSafely(runtime.sendToServiceWorker(enqueueRequest), "sendToServiceWorker");
});
const feedbackBridge = new IsolatedFeedbackBridge();
const aiChannelDetector = new AiChannelDetector(findingsService, itemRegistry, inPrivateWindow, (target, foundInMode) => {
    const autoAdditionRequest: ExtensionRequest = { type: "autoAddition.add", target, mode: foundInMode };
    AsyncFailureHelper.runSafely(runtime.sendToServiceWorker(autoAdditionRequest), "sendToServiceWorker");
});
let withheldFindingsLogged = false;

async function reloadBlockedChannels(): Promise<void> {
    await findingsService.loadBlockedChannels();
    domBlocker.scheduleFullPass();
    pageConnector.sendFindingsChanged();
    feedbackCollector.recheckSeenItems();
}

async function reloadFeedbackSetting(): Promise<void> {
    const feedbackEnabled = !inPrivateWindow && (await new SettingsSaving(storage).loadSettings()).feedbackEnabled;
    itemRegistry.keepFeedbackTokens(feedbackEnabled);
    feedbackCollector.setEnabled(feedbackEnabled);
}

function recheckAfterDetectionChange(): void {
    domBlocker.scheduleFullPass();
    pageConnector.sendFindingsChanged();
    feedbackCollector.recheckSeenItems();
}

async function reloadAiDetectionSettings(): Promise<void> {
    const settings = await new SettingsSaving(storage).loadSettings();
    if (aiChannelDetector.applySettings(settings.aiDetectionEnabled, settings.autoBlockDetected, settings.mode)) recheckAfterDetectionChange();
}

async function reloadDismissedChannels(): Promise<void> {
    const dismissedChannels = (await storage.getValues([StorageKeyConstants.AUTO_DISMISSED]))[StorageKeyConstants.AUTO_DISMISSED] as Record<string, number> | undefined;
    if (aiChannelDetector.setDismissedChannels(new Set(Object.keys(dismissedChannels ?? {})))) recheckAfterDetectionChange();
}

async function executeFeedback(action: FeedbackAction): Promise<FeedbackResult> {
    if (inPrivateWindow) {
        const privateWindowResult: FeedbackResult = { outcome: FeedbackOutcome.NOT_READY, detail: "this tab is in a private window" };
        return privateWindowResult;
    }

    if (accountSubsTracker.identityKey !== action.identityKey) {
        const otherIdentityResult: FeedbackResult = { outcome: accountSubsTracker.identityKey === null ? FeedbackOutcome.SIGNED_OUT : FeedbackOutcome.WRONG_IDENTITY, detail: "" };
        return otherIdentityResult;
    }

    if (!accountSubsTracker.isFeedbackReady(action.identityKey)) {
        const notReadyResult: FeedbackResult = { outcome: FeedbackOutcome.NOT_READY, detail: "this tab has not loaded the account's subscriptions yet" };
        return notReadyResult;
    }

    const actionChannels: ItemIds = { videoId: null, channelIds: action.channelIds, channelNames: action.channelNames };
    if (findingsService.findBlockedChannel(actionChannels) === null) {
        const exemptResult: FeedbackResult = { outcome: FeedbackOutcome.NO_LONGER_BLOCKED, detail: "no longer listed, or subscribed" };
        return exemptResult;
    }
    return feedbackBridge.requestFeedbackExecution(action);
}

domBlocker.start();
feedbackBridge.listen();
if (!inPrivateWindow) {
    menuTargetReader.listen();
    const pageMenuItemAdder = new PageMenuItemAdder(menuTargetReader, (target) => {
        const addRequest: ExtensionRequest = { type: "manualAddition.add", target };
        return runtime.sendToServiceWorker(addRequest);
    }, () => {
        if (location.pathname.startsWith(ManualAdditionConstants.SHORTS_PATH_PREFIX)) pageConnector.sendSkipShort();
    });
    pageMenuItemAdder.listen();
    new OpenMenuSyncer(menuTargetReader, pageMenuItemAdder).listen();
}
runtime.addMessageListener((message) => {
    const requestFields = typeof message === "object" && message !== null ? message as Record<string, unknown> : {};
    if (requestFields.type === "feedback.execute" && FeedbackMessageChecker.isValidFeedbackAction(requestFields.action)) {
        return executeFeedback(requestFields.action);
    }
    return undefined;
});

const pageConnector = new IsolatedPageConnector((message) => {
    itemRegistry.addExtraction(message);
    const detectedNew = aiChannelDetector.detectInMessage(message);
    aiChannelDetector.sendWaitingAutoBlocks(accountSubsTracker.removalAllowed);
    domBlocker.scheduleFullPass();

    if (detectedNew) {
        pageConnector.sendFindingsChanged();
        feedbackCollector.recheckSeenItems();
    }
    feedbackCollector.acceptExtraction(message);
    const blockedItemIndexes: number[] = [];
    if (__FEEDSCR_DEV__ && message.findingsRequestId !== null && !accountSubsTracker.removalAllowed && !withheldFindingsLogged) {
        withheldFindingsLogged = true;
        console.debug("[feedscr] removing, skipping and queue removal wait until this account's subscriptions are loaded");
    }

    if (message.findingsRequestId === null || !accountSubsTracker.removalAllowed) {
        return blockedItemIndexes;
    }

    for (let itemIndex = 0; itemIndex < message.items.length; itemIndex++) {
        const item = message.items[itemIndex];
        if (item === undefined) continue;

        const knownChannels = item.channelIds.length > 0 || item.videoId === null ? undefined : itemRegistry.channelIdsForVideo(item.videoId);
        const itemIds: ItemIds = knownChannels === undefined ? item : { videoId: item.videoId, channelIds: knownChannels, channelNames: [] };
        if (findingsService.isItemBlocked(itemIds)) blockedItemIndexes.push(itemIndex);
    }
    return blockedItemIndexes;
});
pageConnector.listen();
const accountSubsTracker = new AccountSubsTracker(subscriptionSaving, findingsService, feedbackCollector, runtime, () => {
    aiChannelDetector.sendWaitingAutoBlocks(accountSubsTracker.removalAllowed);
    domBlocker.scheduleFullPass();
    pageConnector.sendFindingsChanged();
}, (scope) => subscriptionBridge.requestSubscriptions(scope), inPrivateWindow);
const subscriptionBridge = new IsolatedSubsBridge((message) => AsyncFailureHelper.runSafely(accountSubsTracker.handlePageContext(message), "handlePageContext"), (message) => accountSubsTracker.applySubsChange(message, itemRegistry.channelNameFor(message.channelId) ?? ""), (message) => accountSubsTracker.storeSubsResult(message));
subscriptionBridge.listen();
if (inPrivateWindow) subsStorage.addChangeListener((changedKeys) => accountSubsTracker.handleStorageChange(changedKeys));
storage.addChangeListener((changedKeys) => {
    if (changedKeys.includes(StorageKeyConstants.ACTIVE_CHANNELS)) AsyncFailureHelper.runSafely(reloadBlockedChannels(), "reloadBlockedChannels");
    if (changedKeys.includes(StorageKeyConstants.SETTINGS)) AsyncFailureHelper.runSafely(reloadFeedbackSetting(), "reloadFeedbackSetting");

    if (changedKeys.includes(StorageKeyConstants.SETTINGS)) AsyncFailureHelper.runSafely(reloadAiDetectionSettings(), "reloadAiDetectionSettings");

    if (changedKeys.includes(StorageKeyConstants.AUTO_DISMISSED)) AsyncFailureHelper.runSafely(reloadDismissedChannels(), "reloadDismissedChannels");
    accountSubsTracker.handleStorageChange(changedKeys);
});
AsyncFailureHelper.runSafely(reloadBlockedChannels(), "reloadBlockedChannels");
AsyncFailureHelper.runSafely(reloadFeedbackSetting(), "reloadFeedbackSetting");
AsyncFailureHelper.runSafely(reloadAiDetectionSettings(), "reloadAiDetectionSettings");
AsyncFailureHelper.runSafely(reloadDismissedChannels(), "reloadDismissedChannels");
setInterval(() => feedbackCollector.removeExpiredItems(), FeedbackConstants.SEEN_ITEM_CLEANUP_MINUTES * 60 * 1000);

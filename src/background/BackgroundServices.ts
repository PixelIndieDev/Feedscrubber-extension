import { FeedbackPauser } from "./feedback/FeedbackPauser";
import { FeedbackQueue } from "./feedback/FeedbackQueue";
import { FeedbackRateLimiter } from "./feedback/FeedbackRateLimiter";
import { FeedbackScheduler } from "./feedback/FeedbackScheduler";
import { FeedbackTabSelector } from "./feedback/FeedbackTabSelector";
import { ActiveListBuilder } from "./lists/ActiveListBuilder";
import { ListSyncScheduler } from "./lists/ListSyncScheduler";
import { ListSyncService } from "./lists/ListSyncService";
import { ManualAdditionSaving } from "./manual/ManualAdditionSaving";
import { ManualAdditionSharer } from "./manual/ManualAdditionSharer";
import { PlayerQuestionController } from "./onboarding/PlayerQuestionController";
import { SubsPageSync } from "./subscriptions/SubsPageSync";
import { SubsSaving } from "../content/isolated/SubsSaving";
import { AlarmsAccessor } from "../platform/AlarmsAccessor";
import { PermissionsAccessor } from "../platform/PermissionsAccessor";
import { RuntimeAccessor } from "../platform/RuntimeAccessor";
import { StorageAccessor } from "../platform/StorageAccessor";
import { TabsAccessor } from "../platform/TabsAccessor";
import { ListFormatConstants } from "../shared/constants/ListFormatConstants";
import { PageConnectorConstants } from "../shared/constants/PageConnectorConstants";
import { ListSyncOutcome } from "../shared/enums/ListSyncOutcomeEnum";
import type { StrictnessMode } from "../shared/enums/StrictnessModeEnum";
import { AsyncFailureHelper } from "../shared/helpers/AsyncFailureHelper";
import { FeedbackMessageChecker } from "../shared/helpers/FeedbackMessageChecker";
import { SettingsSaving } from "../shared/settings/SettingsSaving";
import type { ParsedBlocklist } from "../shared/structs/ParsedBlocklistStruct";

import type { DevChannelAddition } from "../shared/structs/DevChannelAdditionStruct";

export class BackgroundServices {
    readonly storage = new StorageAccessor();
    readonly runtime = new RuntimeAccessor();
    readonly settingsSaving = new SettingsSaving(this.storage);
    readonly activeListBuilder: ActiveListBuilder;
    readonly feedbackScheduler: FeedbackScheduler;
    private readonly alarms = new AlarmsAccessor();
    private readonly listSyncScheduler: ListSyncScheduler;
    private readonly playerQuestionController: PlayerQuestionController;
    private readonly subsPageSync = new SubsPageSync(new SubsSaving(this.storage));
    private readonly manualAdditionSaving: ManualAdditionSaving;
    readonly manualAdditionSharer: ManualAdditionSharer;

    constructor(readExtraChannels?: () => Promise<Readonly<Record<string, DevChannelAddition>>>, readExtraListValues?: (parsedBlocklist: ParsedBlocklist) => Record<string, unknown>) {
        this.activeListBuilder = new ActiveListBuilder(this.storage, readExtraChannels);
        this.manualAdditionSaving = new ManualAdditionSaving(this.storage, this.activeListBuilder, this.settingsSaving);
        this.listSyncScheduler = new ListSyncScheduler(this.alarms, new ListSyncService(__FEEDSCR_LIST_URL__ === "" ? this.runtime.packagedFileUrl(ListFormatConstants.PACKAGED_LIST_FILE_NAME) : __FEEDSCR_LIST_URL__, this.storage, this.activeListBuilder, this.settingsSaving, this.manualAdditionSaving, readExtraListValues));
        const tabs = new TabsAccessor();
        this.manualAdditionSharer = new ManualAdditionSharer(this.storage, this.alarms, this.settingsSaving, this.manualAdditionSaving, new PermissionsAccessor());
        this.playerQuestionController = new PlayerQuestionController(this.storage, tabs, this.runtime);
        const feedbackRateLimiter = new FeedbackRateLimiter(this.storage);
        this.feedbackScheduler = new FeedbackScheduler(this.alarms, new FeedbackQueue(this.storage, feedbackRateLimiter), feedbackRateLimiter, new FeedbackPauser(this.storage), new FeedbackTabSelector(tabs), async () => (await this.settingsSaving.loadSettings()).feedbackEnabled);
    }

    start(): void {
        this.runtime.addInstalledListener((reason) => {
            if (reason === "install") AsyncFailureHelper.runSafely(this.playerQuestionController.showPlayerQuestionOnce(), "showPlayerQuestionOnce");
            AsyncFailureHelper.runSafely(this.syncAfterInstallOrUpdate(), "syncAfterInstallOrUpdate");
        });
        this.runtime.addStartupListener(() => AsyncFailureHelper.runSafely(this.listSyncScheduler.syncIfDue(), "syncIfDue"));
        this.alarms.addAlarmListener((alarmName) => {
            AsyncFailureHelper.runSafely(this.listSyncScheduler.handleAlarm(alarmName), "handleAlarm");
            AsyncFailureHelper.runSafely(this.feedbackScheduler.handleAlarm(alarmName), "handleAlarm");
            AsyncFailureHelper.runSafely(this.manualAdditionSharer.handleAlarm(alarmName), "handleAlarm");
        });
        this.runtime.addMessageListener((message) => {
            const requestFields = typeof message === "object" && message !== null ? message as Record<string, unknown> : {};
            if (requestFields.type === "list.sync") return this.listSyncScheduler.syncForUser();

            if (requestFields.type === "settings.setMode" && SettingsSaving.isStrictnessMode(requestFields.mode)) {
                return this.changeMode(requestFields.mode);
            }

            if (requestFields.type === "settings.setFeedback" && typeof requestFields.feedbackEnabled === "boolean") {
                return this.changeFeedback(requestFields.feedbackEnabled);
            }

            if (requestFields.type === "settings.setShareManualAdditions" && typeof requestFields.shareManualAdditions === "boolean") {
                return this.changeSharing(requestFields.shareManualAdditions);
            }

            if (requestFields.type === "settings.setAiDetection" && typeof requestFields.aiDetectionEnabled === "boolean") {
                return this.settingsSaving.updateSettings({ aiDetectionEnabled: requestFields.aiDetectionEnabled });
            }

            if (requestFields.type === "settings.setAutoBlock" && typeof requestFields.autoBlockDetected === "boolean") {
                return this.settingsSaving.updateSettings({ autoBlockDetected: requestFields.autoBlockDetected });
            }

            if (requestFields.type === "autoAddition.add" && ManualAdditionSaving.isValidTarget(requestFields.target) && SettingsSaving.isStrictnessMode(requestFields.mode)) {
                return this.manualAdditionSaving.addAutomaticChannel(requestFields.target, requestFields.mode);
            }

            if (requestFields.type === "manualAddition.add" && ManualAdditionSaving.isValidTarget(requestFields.target)) {
                return this.manualAdditionSaving.addChannel(requestFields.target);
            }

            if (requestFields.type === "manualAddition.remove" && typeof requestFields.channelId === "string" && ListFormatConstants.CHANNEL_ID_PATTERN.test(requestFields.channelId)) {
                return this.manualAdditionSaving.removeChannel(requestFields.channelId);
            }

            if (requestFields.type === "feedback.enqueue" && Array.isArray(requestFields.actions)) {
                return this.feedbackScheduler.enqueueActions(requestFields.actions.filter((action: unknown) => FeedbackMessageChecker.isValidFeedbackAction(action)));
            }

            if (requestFields.type === "feedback.tabReady" && typeof requestFields.identityKey === "string" && typeof requestFields.host === "string") {
                return this.feedbackScheduler.nudgeForTab(requestFields.identityKey, requestFields.host);
            }

            if (requestFields.type === "subscriptions.readYTPage" && typeof requestFields.identityKey === "string" && PageConnectorConstants.IDENTITY_KEY_PATTERN.test(requestFields.identityKey)) {
                return this.subsPageSync.syncForIdentity(requestFields.identityKey);
            }
            return undefined;
        });
        AsyncFailureHelper.runSafely(this.listSyncScheduler.ensurePeriodicSync(), "ensurePeriodicSync");
        AsyncFailureHelper.runSafely(this.feedbackScheduler.ensureScheduled(), "ensureScheduled");
        AsyncFailureHelper.runSafely(this.manualAdditionSharer.ensureScheduled(), "ensureScheduled");
    }

    private async syncAfterInstallOrUpdate(): Promise<void> {
        if (await this.listSyncScheduler.syncNow() !== ListSyncOutcome.UPDATED) await this.activeListBuilder.buildActiveList((await this.settingsSaving.loadSettings()).mode);
    }

    private async changeMode(mode: StrictnessMode): Promise<void> {
        await this.settingsSaving.updateSettings({ mode });
        await this.activeListBuilder.buildActiveList(mode);
    }

    private async changeSharing(shareManualAdditions: boolean): Promise<void> {
        await this.settingsSaving.updateSettings({ shareManualAdditions });
        if (shareManualAdditions) AsyncFailureHelper.runSafely(this.manualAdditionSharer.shareWaitingAdditions(false), "shareWaitingAdditions");
    }

    private async changeFeedback(feedbackEnabled: boolean): Promise<void> {
        await this.settingsSaving.updateSettings({ feedbackEnabled });
        if (!feedbackEnabled) {
            await this.feedbackScheduler.turnOff();
        }
    }
}

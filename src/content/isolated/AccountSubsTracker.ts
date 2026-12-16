import type { FeedbackCollector } from "./FeedbackCollector";
import { SubsSaving } from "./SubsSaving";
import type { FindingsService } from "./FindingsService";
import type { RuntimeAccessor } from "../../platform/RuntimeAccessor";
import { SubsConstants } from "../../shared/constants/SubsConstants";
import { SubsScope } from "../../shared/enums/SubsScopeEnum";
import { AsyncFailureHelper } from "../../shared/helpers/AsyncFailureHelper";
import type { ExtensionRequest } from "../../shared/structs/ExtensionRequestStruct";
import type { PageContextMessage } from "../../shared/structs/PageContextMessageStruct";
import type { SubsChangeMessage } from "../../shared/structs/SubsChangeMessageStruct";
import type { SubsResultMessage } from "../../shared/structs/SubsResultMessageStruct";

export class AccountSubsTracker {
    private currentIdentityKey: string | null | undefined;
    private removalAllowedForAccount = false;
    private feedbackReadyIdentityKey: string | null = null;
    private tabReadyIdentityKey: string | null = null;
    private staleRefreshPending = false;
    private readonly onMusic = location.hostname === "music.youtube.com";
    private readonly readsYTSubsInBackground = location.hostname !== "www.youtube.com";

    constructor(private readonly subsSaving: SubsSaving, private readonly findingsService: FindingsService, private readonly feedbackCollector: FeedbackCollector, private readonly runtime: RuntimeAccessor, private readonly onSubsReloaded: () => void, private readonly requestSubs: (scope: SubsScope) => void, private readonly inPrivateWindow: boolean) {
        
    }

    get identityKey(): string | null | undefined {
        return this.currentIdentityKey;
    }

    get removalAllowed(): boolean {
        return this.removalAllowedForAccount;
    }

    isFeedbackReady(identityKey: string): boolean {
        return this.feedbackReadyIdentityKey === identityKey;
    }

    async handlePageContext(message: PageContextMessage): Promise<void> {
        this.currentIdentityKey = message.identityKey;
        this.feedbackReadyIdentityKey = null;
        await this.reloadSubs();
        const scope = this.onMusic ? SubsScope.MUSIC : SubsScope.YOUTUBE;
        if (this.currentIdentityKey !== null && (scope === SubsScope.MUSIC || !this.readsYTSubsInBackground) && await this.subsSaving.claimSyncIfDue(this.currentIdentityKey, scope)) {
            this.requestSubs(scope);
        }
        if (this.readsYTSubsInBackground && !this.inPrivateWindow && this.currentIdentityKey !== null && await this.subsSaving.claimPageReadIfDue(this.currentIdentityKey)) {
            AsyncFailureHelper.runSafely(this.readYTSubsInBackground(this.currentIdentityKey), "readYTSubsInBackground");
        }
    }

    applySubsChange(message: SubsChangeMessage, channelName: string): void {
        if (typeof this.currentIdentityKey === "string") AsyncFailureHelper.runSafely(this.subsSaving.applyChange(this.currentIdentityKey, message.channelId, message.subscribed, channelName), "applyChange");
    }

    storeSubsResult(message: SubsResultMessage): void {
        if (message.identityKey !== this.currentIdentityKey) return;

        if (message.pageFailed) {
            AsyncFailureHelper.runSafely(this.subsSaving.mergeSubscriptions(message.identityKey, message.scope, message.channels), "mergeSubscriptions");
        } else {
            AsyncFailureHelper.runSafely(this.subsSaving.replaceSubscriptions(message.identityKey, message.scope, message.channels), "replaceSubscriptions");
        }
    }

    handleStorageChange(changedKeys: readonly string[]): void {
        if (typeof this.currentIdentityKey !== "string") return;

        for (const scope of [SubsScope.YOUTUBE, SubsScope.MUSIC]) {
            if (changedKeys.includes(SubsSaving.listKey(this.currentIdentityKey, scope)) || changedKeys.includes(SubsSaving.metaKey(this.currentIdentityKey, scope))) {
                AsyncFailureHelper.runSafely(this.reloadSubs(), "reloadSubs");
                return;
            }
        }
    }

    private async reloadSubs(): Promise<void> {
        const identityKey = this.currentIdentityKey;
        const loadedSubs = typeof identityKey === "string" ? await this.subsSaving.loadSubscriptions(identityKey) : null;
        const feedbackSubsKnown = loadedSubs !== null && loadedSubs.ytSynced && !loadedSubs.ytStale && (!this.onMusic || (loadedSubs.musicSynced && !loadedSubs.musicStale));
        this.findingsService.setSubscribedChannels(loadedSubs?.channelRecords ?? "");
        this.removalAllowedForAccount = identityKey === null || (loadedSubs !== null && (loadedSubs.ytSynced || (this.onMusic && loadedSubs.musicSynced)));
        this.feedbackReadyIdentityKey = typeof identityKey === "string" && feedbackSubsKnown ? identityKey : null;
        this.feedbackCollector.updateContext(identityKey, feedbackSubsKnown);

        if (typeof identityKey === "string" && feedbackSubsKnown && this.feedbackCollector.enabled && this.tabReadyIdentityKey !== identityKey) {
            this.tabReadyIdentityKey = identityKey;
            const tabReadyRequest: ExtensionRequest = { type: "feedback.tabReady", identityKey, host: location.hostname };
            AsyncFailureHelper.runSafely(this.runtime.sendToServiceWorker(tabReadyRequest), "sendToServiceWorker");
        }

        if (__FEEDSCR_DEV__) console.debug(`[feedscr] account: ${identityKey === null ? "signed out" : identityKey === undefined ? "not known yet" : `${identityKey}, ${(loadedSubs?.channelRecords.length ?? 0) / SubsConstants.RECORD_LENGTH} subscription records, subscriptions from www.youtube.com ${loadedSubs?.ytSynced ? "loaded" : "not loaded yet"}${loadedSubs?.ytStale ? " (refreshing after a change)" : ""}, from YouTube Music ${loadedSubs?.musicSynced ? "loaded" : "not loaded yet"}${loadedSubs?.musicStale ? " (refreshing after a change)" : ""}, feedback ${feedbackSubsKnown ? "on" : "waits until all subscription checks are done"}`}`);
        this.onSubsReloaded();

        if (typeof identityKey === "string" && (loadedSubs?.ytStale === true || (this.onMusic && loadedSubs?.musicStale === true))) {
            this.scheduleStaleRefresh(identityKey, SubsConstants.MUSIC_REFRESH_AFTER_SUBSCRIBE_SEC);
        }
    }

    private scheduleStaleRefresh(identityKey: string, delaySec: number): void {
        if (this.staleRefreshPending) return;

        this.staleRefreshPending = true;
        setTimeout(() => AsyncFailureHelper.runSafely(this.refreshStaleSubs(identityKey), "refreshStaleSubs"), delaySec * 1000);
    }

    private async refreshStaleSubs(identityKey: string): Promise<void> {
        this.staleRefreshPending = false;

        if (identityKey !== this.currentIdentityKey) return;

        const loadedSubs = await this.subsSaving.loadSubscriptions(identityKey);
        if (this.onMusic && loadedSubs.musicStale && await this.subsSaving.claimSyncIfDue(identityKey, SubsScope.MUSIC)) {
            if (__FEEDSCR_DEV__) console.debug("[feedscr] subscriptions changed, refreshing the YouTube Music subscriptions");
            this.requestSubs(SubsScope.MUSIC);
        }

        if (loadedSubs.ytStale && !this.readsYTSubsInBackground && await this.subsSaving.claimSyncIfDue(identityKey, SubsScope.YOUTUBE)) {
            if (__FEEDSCR_DEV__) console.debug("[feedscr] subscriptions changed, refreshing the www.youtube.com subscriptions");
            this.requestSubs(SubsScope.YOUTUBE);
        }

        if (loadedSubs.ytStale && this.readsYTSubsInBackground && !this.inPrivateWindow && await this.subsSaving.claimPageReadIfDue(identityKey)) {
            AsyncFailureHelper.runSafely(this.readYTSubsInBackground(identityKey), "readYTSubsInBackground");
        }

        if ((this.onMusic && await this.subsSaving.isChangeRefreshPending(identityKey, SubsScope.MUSIC, false)) || await this.subsSaving.isChangeRefreshPending(identityKey, SubsScope.YOUTUBE, this.readsYTSubsInBackground)) {
            this.scheduleStaleRefresh(identityKey, SubsConstants.CHANGE_REFRESH_GAP_SEC);
        }
    }

    private async readYTSubsInBackground(identityKey: string): Promise<void> {
        const pageReadRequest: ExtensionRequest = { type: "subscriptions.readYTPage", identityKey };
        const storedCount = await this.runtime.sendToServiceWorker(pageReadRequest).catch(() => null);
        if (typeof storedCount !== "number") await this.subsSaving.retryPageReadSoon(identityKey);

        if (__FEEDSCR_DEV__) console.debug(`[feedscr] www.youtube.com subscriptions read in the background: ${typeof storedCount === "number" ? `${storedCount} channels` : `not read (www.youtube.com uses another account or is signed out, or the page could not be read), tried again in ${SubsConstants.PAGE_READ_RETRY_HOURS} h`}`);
    }
}

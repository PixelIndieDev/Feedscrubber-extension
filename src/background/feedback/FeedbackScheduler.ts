import type { FeedbackPauser } from "./FeedbackPauser";
import { FeedbackQueue } from "./FeedbackQueue";
import { FeedbackRateLimiter } from "./FeedbackRateLimiter";
import type { FeedbackTabSelector } from "./FeedbackTabSelector";
import type { AlarmsAccessor } from "../../platform/AlarmsAccessor";
import { FeedbackConstants } from "../../shared/constants/FeedbackConstants";
import { FeedbackOutcome } from "../../shared/enums/FeedbackOutcomeEnum";
import type { FeedbackAction } from "../../shared/structs/FeedbackActionStruct";

export class FeedbackScheduler {
    private exclusiveChain: Promise<unknown> = Promise.resolve();

    constructor(private readonly alarms: AlarmsAccessor, private readonly feedbackQueue: FeedbackQueue, private readonly rateLimiter: FeedbackRateLimiter, private readonly feedbackPauser: FeedbackPauser, private readonly tabSelector: FeedbackTabSelector, private readonly isFeedbackEnabled: () => Promise<boolean>) {
        
    }

    static randomDelayMillisec(): number {
        return (FeedbackConstants.MIN_DELAY_SEC + Math.random() * (FeedbackConstants.MAX_DELAY_SEC - FeedbackConstants.MIN_DELAY_SEC)) * 1000;
    }

    enqueueActions(actions: readonly FeedbackAction[]): Promise<void> {
        return this.runExclusive(async () => {
            if (!await this.isFeedbackEnabled()) return;
            if (await this.feedbackQueue.enqueueActions(actions, Date.now()) > 0 && await this.alarms.scheduledTime(FeedbackConstants.SEND_ALARM_NAME) === null) {
                await this.scheduleSendAt(Date.now() + FeedbackScheduler.randomDelayMillisec());
            }
        });
    }

    async handleAlarm(alarmName: string): Promise<void> {
        if (alarmName === FeedbackConstants.SEND_ALARM_NAME) await this.runExclusive(() => this.sendNextAction());
    }

    sendNextNow(): Promise<string> {
        return this.runExclusive(() => this.sendNextAction());
    }

    turnOff(): Promise<void> {
        return this.runExclusive(async () => {
            await this.feedbackQueue.clearQueue();
            await this.alarms.clearAlarm(FeedbackConstants.SEND_ALARM_NAME);
        });
    }

    nudgeForTab(identityKey: string, host: string): Promise<void> {
        return this.runExclusive(async () => {
            if (!await this.isFeedbackEnabled()) return;

            let waitingForTab = false;
            for (const action of await this.feedbackQueue.loadQueue()) {
                if (action.identityKey === identityKey && action.host === host) {
                    waitingForTab = true;
                }
            }
            const scheduledAt = await this.alarms.scheduledTime(FeedbackConstants.SEND_ALARM_NAME);
            if (waitingForTab && (scheduledAt === null || scheduledAt > Date.now() + FeedbackConstants.MAX_DELAY_SEC * 1000)) {
                await this.scheduleSendAt(Date.now() + FeedbackScheduler.randomDelayMillisec());
            }
        });
    }

    async ensureScheduled(): Promise<void> {
        if (await this.isFeedbackEnabled() && (await this.feedbackQueue.loadQueue()).length > 0 && await this.alarms.scheduledTime(FeedbackConstants.SEND_ALARM_NAME) === null) {
            await this.scheduleSendAt(Date.now() + FeedbackScheduler.randomDelayMillisec());
        }
    }

    private runExclusive<T>(task: () => Promise<T>): Promise<T> {
        const taskRun = this.exclusiveChain.then(task, task);
        this.exclusiveChain = taskRun.catch(() => undefined);
        return taskRun;
    }

    private async scheduleSendAt(sendAt: number): Promise<void> {
        await this.alarms.createAlarmAt(FeedbackConstants.SEND_ALARM_NAME, sendAt);
        if (__FEEDSCR_DEV__) console.debug(`[feedscr] next feedback send in ${Math.round((sendAt - Date.now()) / 1000)} s`);
    }

    private async sendNextAction(): Promise<string> {
        if (!await this.isFeedbackEnabled()) return "feedback is off";

        const now = Date.now();
        const pauserState = await this.feedbackPauser.loadState();
        if (pauserState.pausedUntil > now) {
            await this.scheduleSendAt(pauserState.pausedUntil + FeedbackScheduler.randomDelayMillisec());
            return `paused until ${new Date(pauserState.pausedUntil).toLocaleString()}: ${pauserState.reason}`;
        }

        const allCounters = await this.rateLimiter.loadCounters();
        const action = await this.feedbackQueue.takeNextSendable(now, (identityKey) => FeedbackRateLimiter.isCapped(allCounters[identityKey], now));
        const queue = await this.feedbackQueue.loadQueue();
        if (action === null) {
            if (queue.length === 0) return "queue is empty";
            let nextWindow = Number.POSITIVE_INFINITY;
            for (const queuedAction of queue) {
                nextWindow = Math.min(nextWindow, FeedbackRateLimiter.nextWindowStart(allCounters[queuedAction.identityKey], now));
            }
            await this.scheduleSendAt(nextWindow + FeedbackScheduler.randomDelayMillisec());
            return "hourly or daily cap reached";
        }

        const result = await this.tabSelector.executeInMatchingTab(action);
        if (result.outcome === FeedbackOutcome.DRY_RUN || result.outcome === FeedbackOutcome.SENT) {
            await this.rateLimiter.recordAttempt(action.identityKey, now);
            await this.rateLimiter.recordSent(FeedbackQueue.actionKey(action), now);
            await this.feedbackQueue.removeAction(action);
            await this.feedbackPauser.recordSuccess();
        } else if (result.outcome === FeedbackOutcome.FAILED || result.outcome === FeedbackOutcome.TIMEOUT) {
            await this.rateLimiter.recordAttempt(action.identityKey, now);
            await this.feedbackQueue.removeAction(action);
            await this.feedbackPauser.recordFailure(`${action.type} ${action.entityId}: ${result.detail}`, result.outcome === FeedbackOutcome.FAILED, now);
        } else if (result.outcome === FeedbackOutcome.NO_LONGER_BLOCKED) {
            await this.feedbackQueue.removeAction(action);
        }

        if ((await this.feedbackQueue.loadQueue()).length > 0) await this.scheduleSendAt(now + (result.outcome === FeedbackOutcome.NO_TAB ? FeedbackConstants.NO_TAB_RETRY_MINUTES * 60 * 1000 : FeedbackScheduler.randomDelayMillisec()));
        const report = `${result.outcome === FeedbackOutcome.DRY_RUN ? "feedback dry run" : `feedback ${result.outcome}`} ${action.type} ${action.entityId}${result.detail === "" ? "" : ` (${result.detail})`}`;
        if (__FEEDSCR_DEV__) console.debug(`[feedscr] ${report}`);
        return report;
    }
}

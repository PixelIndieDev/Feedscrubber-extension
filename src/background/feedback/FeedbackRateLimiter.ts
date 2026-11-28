import type { FeedbackCounters } from "./structs/FeedbackCountersStruct";
import type { StorageAccessor } from "../../platform/StorageAccessor";
import { FeedbackConstants } from "../../shared/constants/FeedbackConstants";

export class FeedbackRateLimiter {
    private static readonly HOUR_MILLISEC = 60 * 60 * 1000;
    private static readonly DAY_MILLISEC = 24 * 60 * 60 * 1000;

    constructor(private readonly storage: StorageAccessor) {
        
    }

    async loadCounters(): Promise<Record<string, FeedbackCounters>> {
        return ((await this.storage.getValues([FeedbackConstants.COUNTERS]))[FeedbackConstants.COUNTERS] as Record<string, FeedbackCounters> | undefined) ?? {};
    }

    static isCapped(counters: FeedbackCounters | undefined, now: number): boolean {
        if (counters === undefined) return false;
        return (counters.hourBucket === Math.floor(now / FeedbackRateLimiter.HOUR_MILLISEC) ? counters.hourCount : 0) >= FeedbackConstants.MAX_SENDS_PER_HOUR || (counters.dayBucket === Math.floor(now / FeedbackRateLimiter.DAY_MILLISEC) ? counters.dayCount : 0) >= FeedbackConstants.MAX_SENDS_PER_DAY;
    }

    static nextWindowStart(counters: FeedbackCounters | undefined, now: number): number {
        const dayBucket = Math.floor(now / FeedbackRateLimiter.DAY_MILLISEC);
        if (counters !== undefined && counters.dayBucket === dayBucket && counters.dayCount >= FeedbackConstants.MAX_SENDS_PER_DAY) {
            return (dayBucket + 1) * FeedbackRateLimiter.DAY_MILLISEC;
        }
        return (Math.floor(now / FeedbackRateLimiter.HOUR_MILLISEC) + 1) * FeedbackRateLimiter.HOUR_MILLISEC;
    }

    async recordAttempt(identityKey: string, now: number): Promise<void> {
        const allCounters = await this.loadCounters();
        const previous = allCounters[identityKey];
        const hourBucket = Math.floor(now / FeedbackRateLimiter.HOUR_MILLISEC);
        const dayBucket = Math.floor(now / FeedbackRateLimiter.DAY_MILLISEC);
        allCounters[identityKey] = { hourBucket, hourCount: previous?.hourBucket === hourBucket ? previous.hourCount + 1 : 1, dayBucket, dayCount: previous?.dayBucket === dayBucket ? previous.dayCount + 1 : 1 };
        await this.storage.setValues({ [FeedbackConstants.COUNTERS]: allCounters });
    }

    static isInCooldown(sentTimes: Readonly<Record<string, number>>, actionKey: string, now: number): boolean {
        const sentAt = sentTimes[actionKey];
        return sentAt !== undefined && now - sentAt < FeedbackConstants.ENTITY_COOLDOWN_DAYS * FeedbackRateLimiter.DAY_MILLISEC;
    }

    async recordSent(actionKey: string, now: number): Promise<void> {
        const sentTimes = await this.loadSentTimes();
        for (const key in sentTimes) {
            if (now - (sentTimes[key] ?? 0) >= FeedbackConstants.ENTITY_COOLDOWN_DAYS * FeedbackRateLimiter.DAY_MILLISEC) delete sentTimes[key];
        }
        sentTimes[actionKey] = now;
        await this.storage.setValues({ [FeedbackConstants.SENT]: sentTimes });
    }

    async loadSentTimes(): Promise<Record<string, number>> {
        return ((await this.storage.getValues([FeedbackConstants.SENT]))[FeedbackConstants.SENT] as Record<string, number> | undefined) ?? {};
    }
}

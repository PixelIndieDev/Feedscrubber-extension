import { FeedbackRateLimiter } from "./FeedbackRateLimiter";
import type { StorageAccessor } from "../../platform/StorageAccessor";
import { FeedbackConstants } from "../../shared/constants/FeedbackConstants";
import { FeedbackType } from "../../shared/enums/FeedbackTypeEnum";
import type { FeedbackAction } from "../../shared/structs/FeedbackActionStruct";

export class FeedbackQueue {
    constructor(private readonly storage: StorageAccessor, private readonly rateLimiter: FeedbackRateLimiter) {
        
    }

    static actionKey(action: FeedbackAction): string {
        return `${action.identityKey}|${action.type}|${action.entityId}`;
    }

    async loadQueue(): Promise<FeedbackAction[]> {
        const storedQueue = (await this.storage.getValues([FeedbackConstants.QUEUE]))[FeedbackConstants.QUEUE];
        return Array.isArray(storedQueue) ? storedQueue as FeedbackAction[] : [];
    }

    async clearQueue(): Promise<void> {
        await this.storage.setValues({ [FeedbackConstants.QUEUE]: [] });
    }

    async enqueueActions(actions: readonly FeedbackAction[], now: number): Promise<number> {
        const queue = await this.loadQueue();
        const queuedIndexes = new Map<string, number>();
        for (const [index, queuedAction] of queue.entries()) {
            queuedIndexes.set(FeedbackQueue.actionKey(queuedAction), index);
        }

        const sentTimes = await this.rateLimiter.loadSentTimes();
        let addedCount = 0;
        for (const action of actions) {
            const key = FeedbackQueue.actionKey(action);
            if (FeedbackRateLimiter.isInCooldown(sentTimes, key, now)) continue;

            const queuedIndex = queuedIndexes.get(key);
            if (queuedIndex !== undefined) {
                queue[queuedIndex] = action;
                continue;
            }
            queuedIndexes.set(key, queue.length);
            queue.push(action);
            addedCount++;
        }

        while (queue.length > FeedbackConstants.QUEUE_LIMIT) {
            const oldestNotInterested = queue.findIndex((queuedAction) => queuedAction.type === FeedbackType.NOT_INTERESTED);
            queue.splice(oldestNotInterested === -1 ? 0 : oldestNotInterested, 1);
        }
        await this.storage.setValues({ [FeedbackConstants.QUEUE]: queue });
        return addedCount;
    }

    async takeNextSendable(now: number, isIdentityCapped: (identityKey: string) => boolean): Promise<FeedbackAction | null> {
        const queue = await this.loadQueue();
        const sendableQueue: FeedbackAction[] = [];
        for (const action of queue) {
            if (now - action.seenAt <= FeedbackConstants.TOKEN_MAX_AGE_HOURS * 60 * 60 * 1000) sendableQueue.push(action);
        }

        if (sendableQueue.length !== queue.length) await this.storage.setValues({ [FeedbackConstants.QUEUE]: sendableQueue });
        let nextAction: FeedbackAction | null = null;
        for (const action of sendableQueue) {
            if (isIdentityCapped(action.identityKey)) continue;
            if (action.type === FeedbackType.DONT_RECOMMEND_CHANNEL) return action;
            nextAction ??= action;
        }
        return nextAction;
    }

    async removeAction(action: FeedbackAction): Promise<void> {
        const removedKey = FeedbackQueue.actionKey(action);
        const remainingQueue: FeedbackAction[] = [];
        for (const queuedAction of await this.loadQueue()) {
            if (FeedbackQueue.actionKey(queuedAction) !== removedKey) remainingQueue.push(queuedAction);
        }
        await this.storage.setValues({ [FeedbackConstants.QUEUE]: remainingQueue });
    }
}

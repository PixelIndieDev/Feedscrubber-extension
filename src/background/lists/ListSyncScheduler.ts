import type { ListSyncService } from "./ListSyncService";
import type { AlarmsAccessor } from "../../platform/AlarmsAccessor";
import { ListFormatConstants } from "../../shared/constants/ListFormatConstants";
import { ListSyncOutcome } from "../../shared/enums/ListSyncOutcomeEnum";

export class ListSyncScheduler {
    constructor(private readonly alarms: AlarmsAccessor, private readonly listSyncService: ListSyncService) {
        
    }

    ensurePeriodicSync(): Promise<void> {
        return this.alarms.ensurePeriodicAlarm("list-sync", 6 * 60);
    }

    async handleAlarm(alarmName: string): Promise<void> {
        if (alarmName === "list-sync" || alarmName === "list-sync-retry") {
            await this.syncNow();
        }
    }

    async syncIfDue(): Promise<void> {
        const syncedAt = (await this.listSyncService.loadListMeta()).syncedAt;
        if (syncedAt === null || Date.now() - syncedAt >= 6 * 60 * 60 * 1000) {
            await this.syncNow();
        }
    }

    async syncForUser(): Promise<ListSyncOutcome> {
        const attemptedAt = (await this.listSyncService.loadListMeta()).attemptedAt;
        if (typeof attemptedAt === "number" && Date.now() - attemptedAt < ListFormatConstants.USER_SYNC_COOLDOWN_SEC * 1000) {
            return ListSyncOutcome.TOO_SOON;
        }
        return this.syncNow();
    }

    async syncNow(): Promise<ListSyncOutcome> {
        const outcome = await this.listSyncService.syncList();
        if (outcome === ListSyncOutcome.FAILED) {
            await this.alarms.createOneShotAlarm("list-sync-retry", Math.min(15 * 2 ** (((await this.listSyncService.loadListMeta()).retryCount) - 1), 24 * 60));
        }
        return outcome;
    }
}

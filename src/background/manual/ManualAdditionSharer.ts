import { ManualAdditionSaving } from "./ManualAdditionSaving";
import type { AlarmsAccessor } from "../../platform/AlarmsAccessor";
import type { PermissionsAccessor } from "../../platform/PermissionsAccessor";
import type { StorageAccessor } from "../../platform/StorageAccessor";
import { ManualAdditionConstants } from "../../shared/constants/ManualAdditionConstants";
import { StorageKeyConstants } from "../../shared/constants/StorageKeyConstants";
import type { SettingsSaving } from "../../shared/settings/SettingsSaving";
import type { SharedAdditionsBody } from "../../shared/structs/SharedAdditionsBodyStruct";

export class ManualAdditionSharer {
    constructor(private readonly storage: StorageAccessor, private readonly alarms: AlarmsAccessor, private readonly settingsSaving: SettingsSaving, private readonly manualAdditionSaving: ManualAdditionSaving, private readonly permissions: PermissionsAccessor) {
        
    }

    async ensureScheduled(): Promise<void> {
        if (__FEEDSCR_ADDITIONS_URL__ === "") return;
        await this.alarms.ensurePeriodicAlarm(ManualAdditionConstants.SHARE_ALARM_NAME, ManualAdditionConstants.SHARE_PERIOD_MINUTES);
    }

    async handleAlarm(alarmName: string): Promise<void> {
        if (alarmName === ManualAdditionConstants.SHARE_ALARM_NAME) await this.shareWaitingAdditions(false);
    }

    async shareWaitingAdditions(forceShare: boolean): Promise<void> {
        if (__FEEDSCR_ADDITIONS_URL__ === "") return;

        if (!forceShare && (!(await this.settingsSaving.loadSettings()).shareManualAdditions || !await this.permissions.mayCollectData(ManualAdditionConstants.DATA_COLLECTION_TYPE))) {
            return;
        }
        const listIndex = await ManualAdditionSaving.loadListIndex(this.storage);
        const waitingIds: string[] = [];
        for (const additionsKey of [StorageKeyConstants.MANUAL_ADDITIONS, StorageKeyConstants.AUTO_ADDITIONS]) {
            for (const [channelId, addition] of Object.entries(await ManualAdditionSaving.readAdditions(this.storage, additionsKey))) {
                if (addition.sharedAt !== null || listIndex.has(channelId) || waitingIds.length >= ManualAdditionConstants.MAX_SHARED_PER_REQUEST) {
                    continue;
                }
                waitingIds.push(channelId);
            }
        }

        if (waitingIds.length === 0) {
            console.info("[feedscr] no manual additions wait for sharing");
            return;
        }
        const shareAttemptedAt = (await this.storage.getValues([StorageKeyConstants.MANUAL_SHARE_ATTEMPTED_AT]))[StorageKeyConstants.MANUAL_SHARE_ATTEMPTED_AT];
        if (!forceShare && typeof shareAttemptedAt === "number" && Date.now() - shareAttemptedAt < ManualAdditionConstants.MIN_SHARE_GAP_MINUTES * ManualAdditionConstants.MILLISEC_PER_MINUTE) {
            console.info(`[feedscr] ${waitingIds.length} manual additions wait for the next share, the last one was less than ${ManualAdditionConstants.MIN_SHARE_GAP_MINUTES / 60} hours ago`);
            return;
        }
        await this.storage.setValues({ [StorageKeyConstants.MANUAL_SHARE_ATTEMPTED_AT]: Date.now() });
        const sharedBody: SharedAdditionsBody = { channelIds: waitingIds };
        console.info(`[feedscr] sending ${waitingIds.length} manual additions to the additions worker`);
        const response = await fetch(__FEEDSCR_ADDITIONS_URL__, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(sharedBody), cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
        const answerFields = response.headers.get("Content-Type")?.startsWith("application/json") === true ? await response.json() as Record<string, unknown> | null : null;
        console.info(`[feedscr] the additions worker answered ${response.status} ${String(answerFields?.result ?? "without a result")}${answerFields?.result === ManualAdditionConstants.ACCEPTED_SHARE_RESULT ? "" : ", the manual additions are sent again later"}`);

        if (answerFields?.result === ManualAdditionConstants.ACCEPTED_SHARE_RESULT) await this.manualAdditionSaving.markShared(waitingIds, Date.now());
    }
}

import type { ActiveListBuilder } from "../lists/ActiveListBuilder";
import type { StorageAccessor } from "../../platform/StorageAccessor";
import { ChannelIdHashIndex } from "../../shared/ChannelIdHashIndex";
import { ListFormatConstants } from "../../shared/constants/ListFormatConstants";
import { ManualAdditionConstants } from "../../shared/constants/ManualAdditionConstants";
import { StorageKeyConstants } from "../../shared/constants/StorageKeyConstants";
import { ManualAdditionOutcome } from "../../shared/enums/ManualAdditionOutcomeEnum";
import type { StrictnessMode } from "../../shared/enums/StrictnessModeEnum";
import type { SettingsSaving } from "../../shared/settings/SettingsSaving";
import type { MenuChannelTarget } from "../../shared/structs/MenuChannelTargetStruct";
import type { ManualChannelAddition } from "../../shared/structs/ManualChannelAdditionStruct";

export class ManualAdditionSaving {
    private changeChain: Promise<unknown> = Promise.resolve();
    constructor(private readonly storage: StorageAccessor, private readonly activeListBuilder: ActiveListBuilder, private readonly settingsSaving: SettingsSaving) {
        
    }

    static async readAdditions(storage: StorageAccessor, additionsKey: string): Promise<Record<string, ManualChannelAddition>> {
        return ((await storage.getValues([additionsKey]))[additionsKey] as Record<string, ManualChannelAddition> | undefined) ?? {};
    }

    static isValidTarget(candidate: unknown): candidate is MenuChannelTarget {
        if (typeof candidate !== "object" || candidate === null) {
            return false;
        }
        const targetFields = candidate as Record<string, unknown>;
        return typeof targetFields.channelId === "string" && ListFormatConstants.CHANNEL_ID_PATTERN.test(targetFields.channelId) && typeof targetFields.name === "string" && targetFields.name.length <= ManualAdditionConstants.MAX_NAME_LENGTH;
    }

    static async loadListIndex(storage: StorageAccessor): Promise<ChannelIdHashIndex> {
        const storedList = await storage.getValues([StorageKeyConstants.LIST_CHANNEL_IDS, StorageKeyConstants.LIST_CHANNEL_TABLE]);
        const listIds = storedList[StorageKeyConstants.LIST_CHANNEL_IDS];
        if (typeof listIds !== "string") return new ChannelIdHashIndex("", "");
        const listTable = storedList[StorageKeyConstants.LIST_CHANNEL_TABLE];
        return new ChannelIdHashIndex(listIds, typeof listTable === "string" ? listTable : ChannelIdHashIndex.buildTableText(listIds));
    }

    async addChannel(target: MenuChannelTarget): Promise<ManualAdditionOutcome> {
        const listIndex = await ManualAdditionSaving.loadListIndex(this.storage);
        let outcome: ManualAdditionOutcome = ManualAdditionOutcome.ADDED;
        const added = await this.changeStoredRecord<ManualChannelAddition>(StorageKeyConstants.MANUAL_ADDITIONS, (manualAdditions) => {
            if (manualAdditions[target.channelId] !== undefined) {
                outcome = ManualAdditionOutcome.ALREADY_ADDED;
                return false;
            }
            if (Object.keys(manualAdditions).length >= ManualAdditionConstants.MAX_MANUAL_ADDITIONS) {
                outcome = ManualAdditionOutcome.ADDITIONS_FULL;
                return false;
            }
            const manualAddition: ManualChannelAddition = { name: target.name, addedAt: Date.now(), listed: listIndex.has(target.channelId), sharedAt: null };
            manualAdditions[target.channelId] = manualAddition;
            return true;
        });
        if (added) {
            await this.changeStoredRecord<ManualChannelAddition>(StorageKeyConstants.AUTO_ADDITIONS, (autoAdditions) => target.channelId in autoAdditions && delete autoAdditions[target.channelId]);
            await this.changeStoredRecord<number>(StorageKeyConstants.AUTO_DISMISSED, (dismissedChannels) => target.channelId in dismissedChannels && delete dismissedChannels[target.channelId]);
            await this.activeListBuilder.buildActiveList((await this.settingsSaving.loadSettings()).mode);
        }
        return outcome;
    }

    async addAutomaticChannel(target: MenuChannelTarget, foundInMode: StrictnessMode): Promise<boolean> {
        const storedValues = await this.storage.getValues([StorageKeyConstants.MANUAL_ADDITIONS, StorageKeyConstants.AUTO_DISMISSED]);
        const settings = await this.settingsSaving.loadSettings();
        if (!settings.aiDetectionEnabled || !settings.autoBlockDetected || (storedValues[StorageKeyConstants.MANUAL_ADDITIONS] as Record<string, unknown> | undefined)?.[target.channelId] !== undefined || (storedValues[StorageKeyConstants.AUTO_DISMISSED] as Record<string, unknown> | undefined)?.[target.channelId] !== undefined) {
            return false;
        }
        const listIndex = await ManualAdditionSaving.loadListIndex(this.storage);
        const added = await this.changeStoredRecord<ManualChannelAddition>(StorageKeyConstants.AUTO_ADDITIONS, (autoAdditions) => {
            const storedAddition = autoAdditions[target.channelId];
            if (storedAddition !== undefined) {
                if (storedAddition.foundInMode === undefined || storedAddition.foundInMode <= foundInMode) return false;
                autoAdditions[target.channelId] = { ...storedAddition, foundInMode };
                return true;
            }
            const autoAddition: ManualChannelAddition = { name: target.name, addedAt: Date.now(), listed: listIndex.has(target.channelId), sharedAt: null, foundInMode };
            autoAdditions[target.channelId] = autoAddition;
            return true;
        });
        if (added) {
            await this.activeListBuilder.buildActiveList(settings.mode);
        }
        return added;
    }

    async removeChannel(channelId: string): Promise<void> {
        const removedManual = await this.changeStoredRecord<ManualChannelAddition>(StorageKeyConstants.MANUAL_ADDITIONS, (manualAdditions) => channelId in manualAdditions && delete manualAdditions[channelId]);
        const removedAutomatic = await this.changeStoredRecord<ManualChannelAddition>(StorageKeyConstants.AUTO_ADDITIONS, (autoAdditions) => channelId in autoAdditions && delete autoAdditions[channelId]);
        if (!removedManual && !removedAutomatic) {
            return;
        }

        await this.changeStoredRecord<number>(StorageKeyConstants.AUTO_DISMISSED, (dismissedChannels) => {
            dismissedChannels[channelId] = Date.now();
            return true;
        });
        await this.activeListBuilder.buildActiveList((await this.settingsSaving.loadSettings()).mode);
    }

    async markListedAdditions(listIndex: ChannelIdHashIndex): Promise<void> {
        for (const additionsKey of [StorageKeyConstants.MANUAL_ADDITIONS, StorageKeyConstants.AUTO_ADDITIONS]) {
            await this.changeStoredRecord<ManualChannelAddition>(additionsKey, (additions) => {
                let changed = false;
                for (const [channelId, addition] of Object.entries(additions)) {
                    const listed = listIndex.has(channelId);
                    if (listed === addition.listed) continue;
                    additions[channelId] = { ...addition, listed };
                    changed = true;
                }
                return changed;
            });
        }
    }

    async markShared(channelIds: readonly string[], sharedAt: number): Promise<void> {
        for (const additionsKey of [StorageKeyConstants.MANUAL_ADDITIONS, StorageKeyConstants.AUTO_ADDITIONS]) {
            await this.changeStoredRecord<ManualChannelAddition>(additionsKey, (additions) => {
                let changed = false;
                for (const channelId of channelIds) {
                    const addition = additions[channelId];
                    if (addition === undefined) continue;
                    additions[channelId] = { ...addition, sharedAt };
                    changed = true;
                }
                return changed;
            });
        }
    }

    private changeStoredRecord<StoredValue>(storageKey: string, editRecord: (storedRecord: Record<string, StoredValue>) => boolean): Promise<boolean> {
        const change = this.changeChain.catch(() => undefined).then(async () => {
            const storedRecord = ((await this.storage.getValues([storageKey]))[storageKey] as Record<string, StoredValue> | undefined) ?? {};
            if (!editRecord(storedRecord)) return false;
            await this.storage.setValues({ [storageKey]: storedRecord });
            return true;
        });
        this.changeChain = change;
        return change;
    }
}

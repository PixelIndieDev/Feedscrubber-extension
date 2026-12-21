import type { StorageAccessor } from "../../platform/StorageAccessor";
import { ChannelIdHashIndex } from "../../shared/ChannelIdHashIndex";
import { ListFormatConstants } from "../../shared/constants/ListFormatConstants";
import { StorageKeyConstants } from "../../shared/constants/StorageKeyConstants";
import type { StrictnessMode } from "../../shared/enums/StrictnessModeEnum";
import type { ActiveListMeta } from "../../shared/structs/ActiveListMetaStruct";
import type { ManualChannelAddition } from "../../shared/structs/ManualChannelAdditionStruct";

import type { DevChannelAddition } from "../../shared/structs/DevChannelAdditionStruct";

export class ActiveListBuilder {
    private requestedMode: StrictnessMode = ListFormatConstants.DEFAULT_MODE;
    private lastBuild: Promise<void> = Promise.resolve();
    private queuedBuild: Promise<void> | null = null;

    constructor(private readonly storage: StorageAccessor, private readonly readExtraChannels: () => Promise<Readonly<Record<string, DevChannelAddition>>> = async () => ({})) {
        
    }

    buildActiveList(mode: StrictnessMode): Promise<void> {
        this.requestedMode = mode;
        if (this.queuedBuild === null) {
            const queuedBuild = this.lastBuild.catch(() => undefined).then(() => {
                this.queuedBuild = null;
                return this.writeActiveList(this.requestedMode);
            });
            this.queuedBuild = queuedBuild;
            this.lastBuild = queuedBuild;
        }
        return this.queuedBuild;
    }

    private async writeActiveList(mode: StrictnessMode): Promise<void> {
        const storedList = await this.storage.getValues([StorageKeyConstants.LIST_CHANNEL_IDS, StorageKeyConstants.LIST_CONFIDENCES, StorageKeyConstants.MANUAL_ADDITIONS, StorageKeyConstants.AUTO_ADDITIONS]);
        const storedIds = storedList[StorageKeyConstants.LIST_CHANNEL_IDS];
        const storedConfidences = storedList[StorageKeyConstants.LIST_CONFIDENCES];
        const channelIds = typeof storedIds === "string" ? storedIds : "";
        const confidences = typeof storedConfidences === "string" ? storedConfidences : "";
        const minConfidence = ListFormatConstants.MIN_CONFIDENCE_BY_MODE[mode];
        const extraConfidences = new Map<string, number>();
        for (const [devId, devAddition] of Object.entries(await this.readExtraChannels())) extraConfidences.set(devId, devAddition.confidence);
        for (const manualId of Object.keys((storedList[StorageKeyConstants.MANUAL_ADDITIONS] as Record<string, ManualChannelAddition> | undefined) ?? {})) {
            extraConfidences.set(manualId, ListFormatConstants.MAX_CONFIDENCE);
        }
        for (const [autoId, autoAddition] of Object.entries((storedList[StorageKeyConstants.AUTO_ADDITIONS] as Record<string, ManualChannelAddition> | undefined) ?? {})) {
            extraConfidences.set(autoId, autoAddition.foundInMode === undefined ? ListFormatConstants.MAX_CONFIDENCE : ListFormatConstants.MIN_CONFIDENCE_BY_MODE[autoAddition.foundInMode]);
        }
        const extraIds = [...extraConfidences.keys()].sort();
        let extraIndex = 0;
        let activeChannels = "";
        let extraChannelCount = 0;
        for (let index = 0; index < confidences.length; index++) {
            const listId = channelIds.slice(index * ListFormatConstants.CHANNEL_ID_LENGTH, (index + 1) * ListFormatConstants.CHANNEL_ID_LENGTH);
            for (; extraIndex < extraIds.length && (extraIds[extraIndex] ?? "") < listId; extraIndex++) {
                if ((extraConfidences.get(extraIds[extraIndex] ?? "") ?? 0) >= minConfidence) {
                    activeChannels += extraIds[extraIndex];
                    extraChannelCount++;
                }
            }
            const overridingConfidence = extraConfidences.get(listId);
            if (overridingConfidence !== undefined) {
                extraIndex++;
            }

            if ((overridingConfidence ?? confidences.charCodeAt(index)) >= minConfidence) {
                activeChannels += listId;
            }
        }

        for (; extraIndex < extraIds.length; extraIndex++) {
            if ((extraConfidences.get(extraIds[extraIndex] ?? "") ?? 0) >= minConfidence) {
                activeChannels += extraIds[extraIndex];
                extraChannelCount++;
            }
        }
        const activeMeta: ActiveListMeta = { channelCount: activeChannels.length / ListFormatConstants.CHANNEL_ID_LENGTH, extraChannelCount };
        await this.storage.setValues({ [StorageKeyConstants.ACTIVE_CHANNELS]: activeChannels, [StorageKeyConstants.ACTIVE_CHANNEL_TABLE]: ChannelIdHashIndex.buildTableText(activeChannels), [StorageKeyConstants.ACTIVE_META]: activeMeta });
    }
}

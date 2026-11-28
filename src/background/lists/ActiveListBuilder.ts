import type { StorageAccessor } from "../../platform/StorageAccessor";
import { ChannelIdHashIndex } from "../../shared/ChannelIdHashIndex";
import { ListFormatConstants } from "../../shared/constants/ListFormatConstants";
import { StorageKeyConstants } from "../../shared/constants/StorageKeyConstants";
import type { StrictnessMode } from "../../shared/enums/StrictnessModeEnum";
import type { ActiveListMeta } from "../../shared/structs/ActiveListMetaStruct";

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
        const storedList = await this.storage.getValues([StorageKeyConstants.LIST_CHANNEL_IDS, StorageKeyConstants.LIST_CONFIDENCES]);
        const storedIds = storedList[StorageKeyConstants.LIST_CHANNEL_IDS];
        const storedConfidences = storedList[StorageKeyConstants.LIST_CONFIDENCES];
        const channelIds = typeof storedIds === "string" ? storedIds : "";
        const confidences = typeof storedConfidences === "string" ? storedConfidences : "";
        const minConfidence = ListFormatConstants.MIN_CONFIDENCE_BY_MODE[mode];
        const devAdditions = await this.readExtraChannels();
        const devIds = Object.keys(devAdditions).sort();
        let devIndex = 0;
        let activeChannels = "";
        for (let index = 0; index < confidences.length; index++) {
            const listId = channelIds.slice(index * ListFormatConstants.CHANNEL_ID_LENGTH, (index + 1) * ListFormatConstants.CHANNEL_ID_LENGTH);
            for (; devIndex < devIds.length && (devIds[devIndex] ?? "") < listId; devIndex++) {
                if ((devAdditions[devIds[devIndex] ?? ""]?.confidence ?? 0) >= minConfidence) activeChannels += devIds[devIndex];
            }
            const overridingAddition = devAdditions[listId];
            if (overridingAddition !== undefined) {
                devIndex++;
            }
            if ((overridingAddition?.confidence ?? confidences.charCodeAt(index)) >= minConfidence) {
                activeChannels += listId;
            }
        }

        for (; devIndex < devIds.length; devIndex++) {
            if ((devAdditions[devIds[devIndex] ?? ""]?.confidence ?? 0) >= minConfidence) activeChannels += devIds[devIndex];
        }
        const activeMeta: ActiveListMeta = { channelCount: activeChannels.length / ListFormatConstants.CHANNEL_ID_LENGTH };
        await this.storage.setValues({ [StorageKeyConstants.ACTIVE_CHANNELS]: activeChannels, [StorageKeyConstants.ACTIVE_CHANNEL_TABLE]: ChannelIdHashIndex.buildTableText(activeChannels), [StorageKeyConstants.ACTIVE_META]: activeMeta });
    }
}

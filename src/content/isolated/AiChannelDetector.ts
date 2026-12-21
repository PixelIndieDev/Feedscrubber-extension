import { AiDetectionConstants } from "../../shared/constants/AiDetectionConstants";
import { StrictnessMode } from "../../shared/enums/StrictnessModeEnum";
import type { FindingsService } from "./FindingsService";
import { AiClueChecker } from "../../shared/helpers/AiClueChecker";
import type { ItemRegistry } from "./ItemRegistry";
import type { ExtractedItemsMessage } from "../../shared/structs/ExtractedItemsMessageStruct";
import type { ItemIds } from "../../shared/structs/ItemIdsStruct";
import type { MenuChannelTarget } from "../../shared/structs/MenuChannelTargetStruct";
import type { WaitingAutoBlock } from "./structs/WaitingAutoBlockStruct";

export class AiChannelDetector {
    private detectionEnabled = false;
    private autoBlockEnabled = false;
    private detectionMode = StrictnessMode.RELAXED;
    private dismissedChannels: ReadonlySet<string> = new Set();
    private readonly waitingAutoBlocks = new Map<string, WaitingAutoBlock>();

    constructor(private readonly findingsService: FindingsService, private readonly itemRegistry: ItemRegistry, private readonly inPrivateWindow: boolean, private readonly requestAutoBlock: (target: MenuChannelTarget, foundInMode: StrictnessMode) => void) {
        
    }

    applySettings(detectionEnabled: boolean, autoBlockEnabled: boolean, detectionMode: StrictnessMode): boolean {
        const modeLoosened = detectionMode < this.detectionMode;
        this.detectionEnabled = detectionEnabled;
        this.autoBlockEnabled = autoBlockEnabled && !this.inPrivateWindow;
        this.detectionMode = detectionMode;
        if (!this.autoBlockEnabled) {
            this.waitingAutoBlocks.clear();
        }

        for (const [channelId, waitingAutoBlock] of this.waitingAutoBlocks) {
            if (waitingAutoBlock.foundInMode > detectionMode) this.waitingAutoBlocks.delete(channelId);
        }
        return (!detectionEnabled || modeLoosened) && this.findingsService.clearDetectedChannels();
    }

    setDismissedChannels(dismissedChannels: ReadonlySet<string>): boolean {
        this.dismissedChannels = dismissedChannels;
        return this.findingsService.forgetDetectedChannels(dismissedChannels);
    }

    detectInMessage(message: ExtractedItemsMessage): boolean {
        if (!this.detectionEnabled || !message.feedbackAllowed) {
            return false;
        }

        let detectedNew = false;
        for (const channelId of message.aiLabelChannelIds ?? []) {
            if (this.markDetected(channelId, this.itemRegistry.channelNameFor(channelId) ?? "", StrictnessMode.RELAXED)) detectedNew = true;
        }

        for (const item of message.items) {
            const channelId = item.channelIds[0] ?? (item.videoId === null ? undefined : this.itemRegistry.channelIdsForVideo(item.videoId)?.[0]);
            if (channelId === undefined || item.title === undefined || this.findingsService.isChannelBlocked(channelId) || this.dismissedChannels.has(channelId)) {
                continue;
            }
            const channelName = item.channelNames[0] ?? this.itemRegistry.channelNameFor(channelId) ?? "";
            const foundInMode = AiClueChecker.findLowestDetectingMode(item.title, channelName);
            if (foundInMode !== null && foundInMode <= this.detectionMode && this.markDetected(channelId, channelName, foundInMode)) {
                detectedNew = true;
            }
        }
        return detectedNew;
    }

    sendWaitingAutoBlocks(subsKnown: boolean): void {
        if (!subsKnown) return;
        for (const [channelId, waitingAutoBlock] of this.waitingAutoBlocks) {
            const detectedChannel: ItemIds = { videoId: null, channelIds: [channelId], channelNames: [waitingAutoBlock.channelName] };
            if (this.findingsService.findBlockedChannel(detectedChannel) === null) {
                continue;
            }
            const autoBlockTarget: MenuChannelTarget = { channelId, name: waitingAutoBlock.channelName };
            this.requestAutoBlock(autoBlockTarget, waitingAutoBlock.foundInMode);
        }
        this.waitingAutoBlocks.clear();
    }

    private markDetected(channelId: string, channelName: string, foundInMode: StrictnessMode): boolean {
        if (this.dismissedChannels.has(channelId) || this.findingsService.isChannelBlocked(channelId)) {
            return false;
        }
        this.findingsService.addDetectedChannel(channelId);
        if (this.autoBlockEnabled && this.waitingAutoBlocks.size < AiDetectionConstants.MAX_WAITING_AUTO_BLOCKS) {
            this.waitingAutoBlocks.set(channelId, { channelName, foundInMode });
        }
        return true;
    }
}

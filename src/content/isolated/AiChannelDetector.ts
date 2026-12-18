import { AiDetectionConstants } from "../../shared/constants/AiDetectionConstants";
import type { FindingsService } from "./FindingsService";
import { AiClueChecker } from "./helpers/AiClueChecker";
import type { ItemRegistry } from "./ItemRegistry";
import type { ExtractedItemsMessage } from "../../shared/structs/ExtractedItemsMessageStruct";
import type { ItemIds } from "../../shared/structs/ItemIdsStruct";
import type { MenuChannelTarget } from "../../shared/structs/MenuChannelTargetStruct";

export class AiChannelDetector {
    private detectionEnabled = false;
    private autoBlockEnabled = false;
    private dismissedChannels: ReadonlySet<string> = new Set();
    private readonly waitingAutoBlocks = new Map<string, string>();

    constructor(private readonly findingsService: FindingsService, private readonly itemRegistry: ItemRegistry, private readonly inPrivateWindow: boolean, private readonly requestAutoBlock: (target: MenuChannelTarget) => void) {
        
    }

    applySettings(detectionEnabled: boolean, autoBlockEnabled: boolean): boolean {
        this.detectionEnabled = detectionEnabled;
        this.autoBlockEnabled = autoBlockEnabled && !this.inPrivateWindow;
        if (!this.autoBlockEnabled) {
            this.waitingAutoBlocks.clear();
        }
        return !detectionEnabled && this.findingsService.clearDetectedChannels();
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
            if (this.markDetected(channelId, this.itemRegistry.channelNameFor(channelId) ?? "")) detectedNew = true;
        }

        for (const item of message.items) {
            const channelId = item.channelIds[0] ?? (item.videoId === null ? undefined : this.itemRegistry.channelIdsForVideo(item.videoId)?.[0]);
            if (channelId === undefined || item.title === undefined || this.findingsService.isChannelBlocked(channelId) || this.dismissedChannels.has(channelId)) {
                continue;
            }
            const channelName = item.channelNames[0] ?? this.itemRegistry.channelNameFor(channelId) ?? "";
            if (AiClueChecker.isObviousAiItem(item.title, channelName) && this.markDetected(channelId, channelName)) {
                detectedNew = true;
            }
        }
        return detectedNew;
    }

    sendWaitingAutoBlocks(subsKnown: boolean): void {
        if (!subsKnown) return;
        for (const [channelId, channelName] of this.waitingAutoBlocks) {
            const detectedChannel: ItemIds = { videoId: null, channelIds: [channelId], channelNames: [channelName] };
            if (this.findingsService.findBlockedChannel(detectedChannel) === null) {
                continue;
            }
            const autoBlockTarget: MenuChannelTarget = { channelId, name: channelName };
            this.requestAutoBlock(autoBlockTarget);
        }
        this.waitingAutoBlocks.clear();
    }

    private markDetected(channelId: string, channelName: string): boolean {
        if (this.dismissedChannels.has(channelId) || this.findingsService.isChannelBlocked(channelId)) {
            return false;
        }
        this.findingsService.addDetectedChannel(channelId);
        if (this.autoBlockEnabled && this.waitingAutoBlocks.size < AiDetectionConstants.MAX_WAITING_AUTO_BLOCKS) {
            this.waitingAutoBlocks.set(channelId, channelName);
        }
        return true;
    }
}

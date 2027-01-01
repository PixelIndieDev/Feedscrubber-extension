import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";
import { PlayerDataParser } from "./helpers/PlayerDataParser";
import type { MainWorldPageConnector } from "./MainWorldPageConnector";
import type { VisualsWalker } from "./VisualsWalker";
import type { ShortsController } from "./ShortsController";
import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import type { ExtractedItem } from "../../shared/structs/ExtractedItemStruct";
import type { ExtractionResult } from "../../shared/structs/ExtractionResultStruct";

export class ShortsResponseHandler {
    private readonly seenShorts = new Map<string, ExtractedItem>();

    constructor(private readonly visualsWalker: VisualsWalker, private readonly pageConnector: MainWorldPageConnector, private readonly shortsController: ShortsController) {
        
    }

    async handleReelResponse(endpoint: string, responseData: unknown): Promise<void> {
        const walkResult = this.visualsWalker.extractItems(responseData);
        const checkedItems = [...walkResult.extraction.items, ...(endpoint === "reel/reel_watch_sequence" ? PlayerDataParser.readShortsSequenceEntries(responseData) : [])];
        if (checkedItems.length === 0) {
            this.pageConnector.sendExtraction(walkResult.extraction, true);
            return;
        }

        this.rememberSeenShorts(checkedItems);
        const reelExtraction: ExtractionResult = { items: checkedItems, usernameChannels: walkResult.extraction.usernameChannels, aiLabelChannelIds: walkResult.extraction.aiLabelChannelIds };
        const blockedVideoIds = await this.checkShorts(reelExtraction);
        if (__FEEDSCR_DEV__ && blockedVideoIds.length > 0) {
            console.debug(`[feedscr] ${endpoint}: ${blockedVideoIds.length} blocked Shorts, skipped when they play`);
        }
    }

    async checkShortsPlayer(playerResponse: unknown): Promise<void> {
        const playerItem = PlayerDataParser.readPlayingItem(playerResponse);
        if (playerItem === null || playerItem.videoId === null) {
            return;
        }
        this.rememberSeenShorts([playerItem]);
        const playerExtraction: ExtractionResult = { items: [playerItem], usernameChannels: [] };
        await this.checkShorts(playerExtraction);
    }

    async recheckSeenShorts(): Promise<void> {
        if (this.seenShorts.size === 0) return;
        const seenExtraction: ExtractionResult = { items: [...this.seenShorts.values()], usernameChannels: [] };
        await this.checkShorts(seenExtraction);
    }

    private rememberSeenShorts(items: readonly ExtractedItem[]): void {
        for (const item of items) {
            if (item.videoId === null || item.channelIds.length === 0) {
                continue;
            }
            this.seenShorts.delete(item.videoId);
            this.seenShorts.set(item.videoId, item);
            if (this.seenShorts.size > InnerTubeFormatConstants.SHORTS_REMEMBERED_LIMIT) {
                const oldestVideoId = this.seenShorts.keys().next().value;
                if (oldestVideoId !== undefined) this.seenShorts.delete(oldestVideoId);
            }
        }
    }

    private async checkShorts(extraction: ExtractionResult): Promise<string[]> {
        const blockedItemIndexes = await this.pageConnector.requestFindings(extraction, PageConnectorConstants.CHECK_FINDINGS_WAIT_MILLISEC) ?? [];
        const blockedVideoIds: string[] = [];
        for (const itemIndex of blockedItemIndexes) {
            const videoId = extraction.items[itemIndex]?.videoId;
            if (videoId !== null && videoId !== undefined) {
                blockedVideoIds.push(videoId);
            }
        }
        this.shortsController.rememberBlockedShorts(blockedVideoIds);
        return blockedVideoIds;
    }
}

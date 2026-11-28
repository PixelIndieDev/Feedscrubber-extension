import { PlayerDataParser } from "./helpers/PlayerDataParser";
import type { MainWorldPageConnector } from "./MainWorldPageConnector";
import type { VisualsWalker } from "./VisualsWalker";
import type { ShortsController } from "./ShortsController";
import type { ExtractionResult } from "../../shared/structs/ExtractionResultStruct";

export class ShortsResponseHandler {
    constructor(private readonly visualsWalker: VisualsWalker, private readonly pageConnector: MainWorldPageConnector, private readonly shortsController: ShortsController) {
        
    }

    async handleReelResponse(endpoint: string, responseData: unknown): Promise<void> {
        const walkResult = this.visualsWalker.extractItems(responseData);
        const checkedItems = [...walkResult.extraction.items, ...(endpoint === "reel/reel_watch_sequence" ? PlayerDataParser.readShortsSequenceEntries(responseData) : [])];
        if (checkedItems.length === 0) {
            this.pageConnector.sendExtraction(walkResult.extraction, true);
            return;
        }

        const checkedExtraction: ExtractionResult = { items: checkedItems, usernameChannels: walkResult.extraction.usernameChannels };
        const blockedItemIndexes = await this.pageConnector.requestFindings(checkedExtraction) ?? [];
        const blockedVideoIds: string[] = [];
        for (const itemIndex of blockedItemIndexes) {
            const videoId = checkedItems[itemIndex]?.videoId;
            if (videoId !== null && videoId !== undefined) {
                blockedVideoIds.push(videoId);
            }
        }
        this.shortsController.rememberBlockedShorts(blockedVideoIds);

        if (__FEEDSCR_DEV__ && blockedVideoIds.length > 0) {
            console.debug(`[feedscr] ${endpoint}: ${blockedVideoIds.length} blocked Shorts, skipped when they play`);
        }
    }

    async checkShortsPlayer(playerResponse: unknown): Promise<void> {
        const playerItem = PlayerDataParser.readPlayingItem(playerResponse);
        if (playerItem === null || playerItem.videoId === null) {
            return;
        }
        const playerExtraction: ExtractionResult = { items: [playerItem], usernameChannels: [] };
        if ((await this.pageConnector.requestFindings(playerExtraction))?.includes(0)) this.shortsController.rememberBlockedShorts([playerItem.videoId]);
    }
}

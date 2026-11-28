import { PlayerDataParser } from "./helpers/PlayerDataParser";
import type { MainWorldPageConnector } from "./MainWorldPageConnector";
import type { MusicQueueController } from "./MusicQueueController";
import type { PlayerController } from "./PlayerController";
import type { ExtractedItem } from "../../shared/structs/ExtractedItemStruct";
import type { ExtractionResult } from "../../shared/structs/ExtractionResultStruct";

export class MusicFindingsChecker {
    private nowPlayingItem: ExtractedItem | null = null;

    constructor(private readonly pageConnector: MainWorldPageConnector, private readonly musicQueueController: MusicQueueController, private readonly playerController: PlayerController) {
        
    }

    async recheckQueue(): Promise<void> {
        const queueItems = this.musicQueueController.rememberedQueueItems();
        if (queueItems.length === 0) return;

        const queueExtraction: ExtractionResult = { items: queueItems, usernameChannels: [] };
        const blockedItemIndexes = await this.pageConnector.requestFindings(queueExtraction);
        const blockedVideoIds: string[] = [];
        for (const itemIndex of blockedItemIndexes ?? []) {
            const videoId = queueItems[itemIndex]?.videoId;
            if (videoId !== null && videoId !== undefined) {
                blockedVideoIds.push(videoId);
            }
        }

        if (__FEEDSCR_DEV__) {
            const queueArtists = new Set<string>();
            for (const item of queueItems) {
                if (queueArtists.size < 12 && item.channelIds[0] !== undefined) {
                    queueArtists.add(item.channelIds[0]);
                }
            }
            console.debug(`[feedscr] queue check: ${queueItems.length} tracks, ${blockedVideoIds.length} blocked${blockedItemIndexes === null ? " (no findings)" : ""}${blockedVideoIds.length === 0 ? `, artist channel IDs in the queue: ${[...queueArtists].join(" ")}` : ""}`);
        }
        if (blockedItemIndexes !== null) this.musicQueueController.applyQueueFindings(queueItems, blockedVideoIds);
    }

    rememberNowPlaying(playerResponse: unknown): void {
        this.nowPlayingItem = PlayerDataParser.readPlayingItem(playerResponse) ?? this.nowPlayingItem;
    }

    async checkNowPlaying(): Promise<void> {
        if (this.nowPlayingItem === null) return;

        const videoId = this.nowPlayingItem.videoId ?? "";
        const nowPlaying: ExtractionResult = { items: [this.nowPlayingItem], usernameChannels: [] };
        if ((await this.pageConnector.requestFindings(nowPlaying))?.includes(0) !== true) return;

        const skipped = await this.playerController.skipWhenPlaying(videoId);
        if (skipped && __FEEDSCR_DEV__) {
            console.debug(`[feedscr] skipped blocked track ${videoId}`);
        }
    }
}

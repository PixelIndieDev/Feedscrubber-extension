import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";
import { PlayerDataParser } from "./helpers/PlayerDataParser";
import type { MainWorldPageConnector } from "./MainWorldPageConnector";
import type { MusicQueueController } from "./MusicQueueController";
import type { PlayerController } from "./PlayerController";
import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import { AsyncFailureHelper } from "../../shared/helpers/AsyncFailureHelper";
import type { ExtractionResult } from "../../shared/structs/ExtractionResultStruct";

export class MusicFindingsChecker {
    private checkedVideoId: string | null = null;
    private blockedVideoId: string | null = null;

    constructor(private readonly pageConnector: MainWorldPageConnector, private readonly musicQueueController: MusicQueueController, private readonly playerController: PlayerController) {
        
    }

    start(): void {
        setInterval(() => AsyncFailureHelper.runSafely(this.checkNowPlaying(), "checkNowPlaying"), InnerTubeFormatConstants.MUSIC_CHECK_INTERVAL_MILLISEC);
    }

    async recheckQueue(): Promise<void> {
        const queueItems = this.musicQueueController.rememberedQueueItems();
        if (queueItems.length === 0) return;

        const queueExtraction: ExtractionResult = { items: queueItems, usernameChannels: [] };
        const blockedItemIndexes = await this.pageConnector.requestFindings(queueExtraction, PageConnectorConstants.CHECK_FINDINGS_WAIT_MILLISEC);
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

    acceptPlayerResponse(playerResponse: unknown): void {
        const loadedItem = PlayerDataParser.readPlayingItem(playerResponse);
        if (loadedItem === null) return;
        const loadedTrack: ExtractionResult = { items: [loadedItem], usernameChannels: [] };
        this.pageConnector.sendExtraction(loadedTrack, true);
        this.recheckNowPlaying();
    }

    recheckNowPlaying(): void {
        this.checkedVideoId = null;
    }

    private async checkNowPlaying(): Promise<void> {
        const playingItem = this.playerController.readPlayingItem();
        if (playingItem === null) return;

        if (playingItem.videoId !== this.checkedVideoId) {
            this.checkedVideoId = playingItem.videoId;
            const nowPlaying: ExtractionResult = { items: [playingItem], usernameChannels: [] };
            const blockedItemIndexes = await this.pageConnector.requestFindings(nowPlaying, PageConnectorConstants.CHECK_FINDINGS_WAIT_MILLISEC);
            if (this.checkedVideoId !== playingItem.videoId) return;

            if (blockedItemIndexes === null) {
                this.checkedVideoId = null;
                return;
            }
            this.blockedVideoId = blockedItemIndexes.includes(0) ? playingItem.videoId : null;
            if (this.blockedVideoId === null) this.playerController.forgetSkips();
        }

        if (this.blockedVideoId !== null) this.playerController.skipWhilePlaying(this.blockedVideoId);
    }
}

import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";
import { PlayerDataParser } from "./helpers/PlayerDataParser";
import type { WatchPlayer } from "./structs/WatchPlayerStruct";
import { AutoplaySkipConstants } from "../../shared/constants/AutoplaySkipConstants";
import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import type { ExtractedItem } from "../../shared/structs/ExtractedItemStruct";
import { AsyncFailureHelper } from "../../shared/helpers/AsyncFailureHelper";

export class AutoplaySkipController {
    private lastVideoId: string | null = null;
    private endedVideoId: string | null = null;
    private endedAt = 0;
    private autoplayedVideoId: string | null = null;
    private autoplayedUntil = 0;
    private checkedVideoId: string | null = null;
    private skipsInARow = 0;
    private listenedPlayer: WatchPlayer | null = null;

    constructor(private readonly isItemBlocked: (item: ExtractedItem) => Promise<boolean>) {
        
    }

    start(): void {
        setInterval(() => this.checkPlayer(), InnerTubeFormatConstants.AUTOPLAY_CHECK_INTERVAL_MILLISEC);
    }

    private static playingVideoId(player: WatchPlayer): string | null {
        const videoId = typeof player.getVideoData === "function" ? player.getVideoData().video_id : undefined;
        return typeof videoId === "string" && PageConnectorConstants.VIDEO_ID_PATTERN.test(videoId) ? videoId : null;
    }

    private noteEnded(player: WatchPlayer): void {
        const videoId = AutoplaySkipController.playingVideoId(player);
        if (videoId === null) return;
        this.endedVideoId = videoId;
        this.endedAt = Date.now();
    }

    private checkPlayer(): void {
        if (location.pathname !== InnerTubeFormatConstants.WATCH_PAGE_PATH) return;
        const player = document.querySelector("#movie_player") as WatchPlayer | null;
        const videoId = player === null ? null : AutoplaySkipController.playingVideoId(player);
        if (player === null || videoId === null) {
            return;
        }

        if (player !== this.listenedPlayer && typeof player.addEventListener === "function") {
            this.listenedPlayer = player;
            player.addEventListener("onStateChange", (state) => {
                if (state === InnerTubeFormatConstants.PLAYER_STATE_ENDED) this.noteEnded(player);
            });
        }

        const now = Date.now();
        if (videoId !== this.lastVideoId) {
            const autoplayed = this.lastVideoId !== null && this.endedVideoId === this.lastVideoId && now - this.endedAt <= AutoplaySkipConstants.AFTER_END_SEC * 1000;
            if (!autoplayed) this.skipsInARow = 0;

            this.autoplayedVideoId = autoplayed ? videoId : null;
            this.autoplayedUntil = now + AutoplaySkipConstants.CHANNEL_WAIT_SEC * 1000;
            this.lastVideoId = videoId;
        }

        if (typeof player.getPlayerState === "function" && player.getPlayerState() === InnerTubeFormatConstants.PLAYER_STATE_ENDED) {
            this.noteEnded(player);
        }

        if (this.autoplayedVideoId === videoId && now <= this.autoplayedUntil && this.checkedVideoId !== videoId) {
            AsyncFailureHelper.runSafely(this.checkAutoplayedVideo(player, videoId), "checkAutoplayedVideo");
        }
    }

    private async checkAutoplayedVideo(player: WatchPlayer, videoId: string): Promise<void> {
        const autoplayedItem = PlayerDataParser.readPlayingItem(typeof player.getPlayerResponse === "function" ? player.getPlayerResponse() : undefined);
        if (autoplayedItem === null || autoplayedItem.videoId !== videoId) {
            return;
        }

        this.checkedVideoId = videoId;
        if (!await this.isItemBlocked(autoplayedItem) || AutoplaySkipController.playingVideoId(player) !== videoId) {
            this.skipsInARow = 0;
            return;
        }

        this.skipsInARow++;
        player.pauseVideo?.();
        if (this.skipsInARow > AutoplaySkipConstants.MAX_SKIPS_IN_A_ROW) {
            AutoplaySkipController.logPaused(videoId, `${this.skipsInARow - 1} blocked videos skipped in a row`);
            return;
        }
        this.endedVideoId = videoId;
        this.endedAt = Date.now();
        await this.clickNextWhenReady(player, videoId, Date.now() + AutoplaySkipConstants.NEXT_BUTTON_WAIT_SEC * 1000);
    }

    private async clickNextWhenReady(player: WatchPlayer, videoId: string, deadline: number): Promise<void> {
        let problem = "not tried";
        while (AutoplaySkipController.playingVideoId(player) === videoId && Date.now() < deadline) {
            const nextButton = document.querySelector(InnerTubeFormatConstants.PLAYER_NEXT_BUTTON_SELECTOR) as HTMLElement | null;
            if (nextButton === null) {
                problem = "the player has no next button";
            } else if (nextButton.getAttribute("aria-disabled") === "true") {
                problem = "the next button is disabled";
            } else if (nextButton.tagName === "A" && (nextButton.getAttribute("href") ?? "") === "") {
                problem = "the next button has no link";
            } else {
                nextButton.click();
                if (__FEEDSCR_DEV__) console.debug(`[feedscr] autoplay started blocked video ${videoId}, paused it and clicked the player's next button`);
                return;
            }
            await new Promise((resolve) => setTimeout(resolve, InnerTubeFormatConstants.AUTOPLAY_CHECK_INTERVAL_MILLISEC));
        }
        if (AutoplaySkipController.playingVideoId(player) === videoId) AutoplaySkipController.logPaused(videoId, problem);
    }

    private static logPaused(videoId: string, reason: string): void {
        if (__FEEDSCR_DEV__) console.debug(`[feedscr] autoplay started blocked video ${videoId}, paused (${reason})`);
    }
}

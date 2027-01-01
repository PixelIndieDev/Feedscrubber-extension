import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";
import { PlayerDataParser } from "./helpers/PlayerDataParser";
import type { WatchPlayer } from "./structs/WatchPlayerStruct";
import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import type { ExtractedItem } from "../../shared/structs/ExtractedItemStruct";

export class PlayerController {
    private skippedVideoId: string | null = null;
    private skipAttempts = 0;
    private lastSkipAt = 0;
    private skipsInARow = 0;

    private static findPlayer(): WatchPlayer | null {
        return document.querySelector("#movie_player") as WatchPlayer | null;
    }

    private static playingVideoId(player: WatchPlayer | null): string | null {
        const videoId = typeof player?.getVideoData === "function" ? player.getVideoData().video_id : undefined;
        return typeof videoId === "string" && PageConnectorConstants.VIDEO_ID_PATTERN.test(videoId) ? videoId : null;
    }

    readPlayingItem(): ExtractedItem | null {
        const player = PlayerController.findPlayer();
        const videoId = PlayerController.playingVideoId(player);
        if (videoId === null) return null;
        if (videoId !== this.skippedVideoId) this.skippedVideoId = null;
        const loadedItem = PlayerDataParser.readPlayingItem(typeof player?.getPlayerResponse === "function" ? player.getPlayerResponse() : undefined);
        if (loadedItem?.videoId === videoId) return loadedItem;
        const bareItem: ExtractedItem = { itemType: "videoDetails", videoId, channelIds: [], channelNames: [], notInterestedFeedbackToken: null, dontRecommendChannelFeedbackToken: null };
        return bareItem;
    }

    forgetSkips(): void {
        this.skipsInARow = 0;
    }

    skipWhilePlaying(videoId: string): void {
        const player = PlayerController.findPlayer();
        if (PlayerController.playingVideoId(player) !== videoId) return;
        if (this.skippedVideoId !== videoId) {
            this.skippedVideoId = videoId;
            this.skipAttempts = 0;
            this.lastSkipAt = 0;
        }
        if (this.skipAttempts > InnerTubeFormatConstants.MUSIC_SKIP_ATTEMPTS || Date.now() - this.lastSkipAt < InnerTubeFormatConstants.MUSIC_SKIP_RETRY_SEC * 1000) {
            return;
        }
        this.skipAttempts++;
        this.lastSkipAt = Date.now();
        if (this.skipAttempts > InnerTubeFormatConstants.MUSIC_SKIP_ATTEMPTS || this.skipsInARow >= InnerTubeFormatConstants.MUSIC_SKIPS_IN_A_ROW_LIMIT) {
            this.skipAttempts = InnerTubeFormatConstants.MUSIC_SKIP_ATTEMPTS + 1;
            player?.pauseVideo?.();
            if (__FEEDSCR_DEV__) console.debug(`[feedscr] blocked track ${videoId} could not be skipped, paused it`);
            return;
        }
        this.skipsInARow++;
        player?.nextVideo?.();
        if (__FEEDSCR_DEV__) console.debug(`[feedscr] skipped blocked track ${videoId}`);
    }
}

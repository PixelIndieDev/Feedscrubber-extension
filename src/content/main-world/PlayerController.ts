import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";
import type { WatchPlayer } from "./structs/WatchPlayerStruct";

export class PlayerController {
    private skippingVideoId: string | null = null;

    async skipWhenPlaying(videoId: string): Promise<boolean> {
        if (this.skippingVideoId === videoId) return false;

        this.skippingVideoId = videoId;
        const deadline = Date.now() + InnerTubeFormatConstants.SKIP_WAIT_SEC * 1000;
        while (Date.now() < deadline) {
            const player = document.querySelector("#movie_player") as WatchPlayer | null;
            if (typeof player?.getVideoData === "function" && typeof player.nextVideo === "function" && player.getVideoData().video_id === videoId) {
                player.nextVideo();
                this.skippingVideoId = null;
                return true;
            }
            await new Promise((resolve) => setTimeout(resolve, 250));
        }
        this.skippingVideoId = null;
        return false;
    }
}

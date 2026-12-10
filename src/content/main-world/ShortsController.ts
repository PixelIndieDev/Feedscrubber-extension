import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";
import { AsyncFailureHelper } from "../../shared/helpers/AsyncFailureHelper";

export class ShortsController {
    private readonly blockedVideoIds = new Set<string>();
    private enteredVideoId: string | null = null;
    private lastPageWasShorts = false;
    private skippedVideoId: string | null = null;
    private checkTimer: ReturnType<typeof setInterval> | null = null;

    start(): void {
        this.notePageChange();
        window.addEventListener("yt-navigate-finish", () => this.notePageChange());
    }

    rememberBlockedShorts(videoIds: readonly string[]): void {
        for (const videoId of videoIds) {
            this.blockedVideoIds.delete(videoId);
            this.blockedVideoIds.add(videoId);
            if (this.blockedVideoIds.size > InnerTubeFormatConstants.SHORTS_REMEMBERED_LIMIT) {
                const oldestVideoId = this.blockedVideoIds.values().next().value;
                if (oldestVideoId !== undefined) this.blockedVideoIds.delete(oldestVideoId);
            }
        }
        if (this.blockedVideoIds.size > 0 && this.checkTimer === null) {
            this.checkTimer = setInterval(() => this.skipBlockedShort(), InnerTubeFormatConstants.SHORTS_CHECK_INTERVAL_MILLISEC);
        }
    }

    forgetBlockedShorts(): void {
        this.blockedVideoIds.clear();
    }

    private notePageChange(): void {
        const shortsVideoId = location.pathname.startsWith(InnerTubeFormatConstants.SHORTS_PAGE_PREFIX) ? location.pathname.slice(InnerTubeFormatConstants.SHORTS_PAGE_PREFIX.length).split("/")[0] ?? null : null;
        if (shortsVideoId !== null && !this.lastPageWasShorts) {
            this.enteredVideoId = shortsVideoId;
        }
        this.lastPageWasShorts = shortsVideoId !== null;
    }

    private skipBlockedShort(): void {
        if (!location.pathname.startsWith(InnerTubeFormatConstants.SHORTS_PAGE_PREFIX)) return;
        const playingVideoId = ShortsController.readPlayingVideoId();
        if (playingVideoId === null || !this.blockedVideoIds.has(playingVideoId) || playingVideoId === this.enteredVideoId || playingVideoId === this.skippedVideoId) return;
        this.skipShort(playingVideoId);
        if (__FEEDSCR_DEV__) console.debug(`[feedscr] skipped blocked Short ${playingVideoId}`);
    }

    skipPlayingShort(): void {
        if (!location.pathname.startsWith(InnerTubeFormatConstants.SHORTS_PAGE_PREFIX)) return;
        const playingVideoId = ShortsController.readPlayingVideoId() ?? location.pathname.slice(InnerTubeFormatConstants.SHORTS_PAGE_PREFIX.length).split("/")[0] ?? "";
        this.skipShort(playingVideoId);
        if (__FEEDSCR_DEV__) console.debug(`[feedscr] skipped the Short ${playingVideoId} after blocking its channel`);
    }

    private static readPlayingVideoId(): string | null {
        const shortsPlayer = document.querySelector("#shorts-player, shorts-video #movie_player") as { getVideoData?: () => { video_id?: unknown } } | null;
        const playingVideoId = typeof shortsPlayer?.getVideoData === "function" ? shortsPlayer.getVideoData().video_id : undefined;
        return typeof playingVideoId === "string" ? playingVideoId : null;
    }

    private skipShort(playingVideoId: string): void {
        this.skippedVideoId = playingVideoId;
        const shortsPage = document.querySelector("ytd-shorts") as { handleNextButtonClick?: (event: undefined, gestureType: string) => unknown } | null;
        if (typeof shortsPage?.handleNextButtonClick === "function") {
            AsyncFailureHelper.runSafely(Promise.resolve(shortsPage.handleNextButtonClick(undefined, InnerTubeFormatConstants.SHORTS_AUTOMATED_GESTURE)), "handleNextButtonClick");
        } else if (shortsPage !== null) {
            (document.querySelector("#navigation-button-down button") as HTMLElement | null)?.click();
        } else {
            window.dispatchEvent(new Event(InnerTubeFormatConstants.MOBILE_NEXT_SHORT_EVENT));
        }
    }
}

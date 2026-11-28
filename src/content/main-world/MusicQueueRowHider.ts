import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";
import { JsonPathHelper } from "./helpers/JsonPathHelper";
import type { ExtractedItem } from "../../shared/structs/ExtractedItemStruct";
import { SurfaceSelectors } from "../isolated/SurfaceSelectors";

export class MusicQueueRowHider {
    private readonly blockedQueueVideoIds = new Set<string>();
    private observedQueueView: Element | null = null;
    private hidePassScheduled = false;

    applyFindings(checkedItems: readonly ExtractedItem[], blockedVideoIds: readonly string[]): void {
        for (const item of checkedItems) {
            if (item.videoId !== null) this.blockedQueueVideoIds.delete(item.videoId);
        }
        for (const videoId of blockedVideoIds) {
            this.blockedQueueVideoIds.add(videoId);
        }
        this.scheduleHidePass();
    }

    private scheduleHidePass(): void {
        if (this.hidePassScheduled) return;

        this.hidePassScheduled = true;
        requestAnimationFrame(() => {
            this.hidePassScheduled = false;
            this.hideBlockedQueueRows();
        });
    }

    private hideBlockedQueueRows(): void {
        const queueView = document.querySelector("ytmusic-player-queue");
        if (queueView !== null && queueView !== this.observedQueueView) {
            this.observedQueueView = queueView;
            new MutationObserver(() => this.scheduleHidePass()).observe(queueView, { childList: true, subtree: true, characterData: true });
        }

        let hiddenRows = 0;
        for (const queueRow of document.querySelectorAll("ytmusic-player-queue-item, ytmusic-playlist-panel-video-wrapper-renderer")) {
            const rowData = (queueRow as Element & { data?: unknown }).data;
            const rowVideoId = JsonPathHelper.readPath(rowData, ["videoId"]);
            let blocked = typeof rowVideoId === "string" && this.blockedQueueVideoIds.has(rowVideoId);
            for (const videoIdPath of typeof rowVideoId === "string" ? [] : InnerTubeFormatConstants.QUEUE_WRAPPER_VIDEO_ID_PATHS) {
                const wrappedVideoId = JsonPathHelper.readPath(rowData, videoIdPath);
                if (typeof wrappedVideoId === "string" && this.blockedQueueVideoIds.has(wrappedVideoId)) {
                    blocked = true;
                }
            }
            if (queueRow.hasAttribute(SurfaceSelectors.HIDDEN_ATTRIBUTE) !== blocked) queueRow.toggleAttribute(SurfaceSelectors.HIDDEN_ATTRIBUTE, blocked);
            if (blocked) hiddenRows++;
        }

        if (__FEEDSCR_DEV__ && hiddenRows > 0) {
            console.debug(`[feedscr] ${hiddenRows} blocked tracks hidden in the queue`);
        }
    }
}

import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";
import { JsonPathHelper } from "./helpers/JsonPathHelper";
import { MusicQueueRowHider } from "./MusicQueueRowHider";
import type { PageContextReader } from "./PageContextReader";
import type { ResponseInterceptor } from "./ResponseInterceptor";
import type { EditPlaylistAction } from "./structs/EditPlaylistActionStruct";
import type { EditPlaylistRequestBody } from "./structs/EditPlaylistRequestBodyStruct";
import type { QueueTrack } from "./structs/QueueTrackStruct";
import { FeedbackConstants } from "../../shared/constants/FeedbackConstants";
import type { ExtractedItem } from "../../shared/structs/ExtractedItemStruct";

export class MusicQueueController {
    private queueContextParams: string | null = null;
    private playlistId: string | null = null;
    private readonly queueTracks = new Map<string, QueueTrack>();
    private readonly queueItems = new Map<string, ExtractedItem>();
    private readonly handledSetVideoIds = new Set<string>();
    private removalChain: Promise<void> = Promise.resolve();
    private removalPausedUntil = 0;
    private consecutiveRemovalFailures = 0;
    private readonly removalAttempts = new Map<string, number>();
    private readonly queueRowHider = new MusicQueueRowHider();

    constructor(private readonly responseInterceptor: ResponseInterceptor, private readonly pageContextReader: PageContextReader) {
        
    }

    rememberQueueState(responseData: unknown): void {
        const queueContextParams = JsonPathHelper.readPath(responseData, ["queueContextParams"]);
        if (typeof queueContextParams === "string" && queueContextParams !== "") {
            this.queueContextParams = queueContextParams;
        }

        const playlistId = JsonPathHelper.readPath(responseData, InnerTubeFormatConstants.QUEUE_PLAYLIST_ID_PATH);
        if (typeof playlistId === "string" && playlistId !== "") {
            this.playlistId = playlistId;
        }
        this.collectQueueTracks(responseData, 0);
    }

    rememberQueueItems(items: readonly ExtractedItem[]): void {
        for (const item of items) {
            if (item.itemType !== "playlistPanelVideoRenderer" || item.videoId === null || item.channelIds.length === 0) {
                continue;
            }

            this.queueItems.delete(item.videoId);
            this.queueItems.set(item.videoId, item);
            if (this.queueItems.size > FeedbackConstants.QUEUE_LIMIT) {
                const oldestVideoId = this.queueItems.keys().next().value;
                if (oldestVideoId !== undefined) this.queueItems.delete(oldestVideoId);
            }
        }
    }

    rememberedQueueItems(): ExtractedItem[] {
        return [...this.queueItems.values()];
    }

    applyQueueFindings(checkedItems: readonly ExtractedItem[], blockedVideoIds: readonly string[]): void {
        this.queueRowHider.applyFindings(checkedItems, blockedVideoIds);
        for (const videoId of blockedVideoIds) {
            const queueTrack = this.queueTracks.get(videoId);
            if (queueTrack === undefined || this.handledSetVideoIds.has(queueTrack.setVideoId)) {
                continue;
            }
            this.handledSetVideoIds.add(queueTrack.setVideoId);
            this.removalChain = this.removalChain.then(() => this.removeTrack(videoId, queueTrack)).catch(() => undefined);
        }
    }

    private collectQueueTracks(node: unknown, depth: number): void {
        if (depth > InnerTubeFormatConstants.MAX_WALK_DEPTH || typeof node !== "object" || node === null) {
            return;
        }

        if (Array.isArray(node)) {
            for (const child of node) {
                this.collectQueueTracks(child, depth + 1);
            }
            return;
        }

        const fields = node as Record<string, unknown>;
        for (const key in fields) {
            if (key !== "playlistPanelVideoRenderer") {
                this.collectQueueTracks(fields[key], depth + 1);
                continue;
            }

            const videoId = JsonPathHelper.readPath(fields[key], ["videoId"]);
            const setVideoId = JsonPathHelper.readPath(fields[key], ["playlistSetVideoId"]);
            const editParams = JsonPathHelper.readPath(fields[key], ["playlistEditParams"]);
            if (typeof videoId !== "string" || typeof setVideoId !== "string" || typeof editParams !== "string") {
                continue;
            }

            this.queueTracks.delete(videoId);
            this.queueTracks.set(videoId, { setVideoId, editParams });
            if (this.queueTracks.size > FeedbackConstants.QUEUE_LIMIT) {
                const oldestVideoId = this.queueTracks.keys().next().value;
                if (oldestVideoId !== undefined) this.queueTracks.delete(oldestVideoId);
            }
        }
    }

    private async removeTrack(videoId: string, queueTrack: QueueTrack): Promise<void> {
        await new Promise((resolve) => setTimeout(resolve, (FeedbackConstants.QUEUE_REMOVAL_MIN_DELAY_SEC + Math.random() * (FeedbackConstants.QUEUE_REMOVAL_MAX_DELAY_SEC - FeedbackConstants.QUEUE_REMOVAL_MIN_DELAY_SEC)) * 1000));
        const headers = new Headers(await this.responseInterceptor.latestRequestHeaders());
        const innerTubeContext = this.pageContextReader.readInnerTubeContext(headers);
        if (Date.now() < this.removalPausedUntil || this.queueContextParams === null || this.playlistId === null || innerTubeContext === null) {
            this.handledSetVideoIds.delete(queueTrack.setVideoId);
            if (__FEEDSCR_DEV__) console.debug(`[feedscr] queue remove ${videoId} postponed to a later queue check, ${Date.now() < this.removalPausedUntil ? "removals are paused after a failure" : "the queue state is not known yet"}`);
            return;
        }

        headers.set("content-type", "application/json");
        const requestUrl = `${location.origin}/youtubei/v1/browse/edit_playlist?prettyPrint=false`;
        const removeAction: EditPlaylistAction = { action: "ACTION_REMOVE_VIDEO", setVideoId: queueTrack.setVideoId };
        const requestBody: EditPlaylistRequestBody = { context: innerTubeContext, queueContextParams: this.queueContextParams, actions: [removeAction], params: queueTrack.editParams, playlistId: this.playlistId };
        const bodyText = JSON.stringify(requestBody);
        if (!__FEEDSCR_LIVE_FEEDBACK__) {
            if (__FEEDSCR_DEV__) console.debug(`[feedscr] DRY RUN queue remove ${videoId}, nothing was sent\nPOST ${requestUrl}\nheaders: ${[...headers.keys()].join(", ")}\n${bodyText}`);
            return;
        }

        const response = await fetch(requestUrl, { method: "POST", headers, body: bodyText, credentials: "same-origin", signal: AbortSignal.timeout(FeedbackConstants.REQUEST_TIMEOUT_SEC * 1000) }).catch(() => null);
        const responseData: unknown = response?.ok ? await response.json().catch(() => null) : null;
        if (JsonPathHelper.readPath(responseData, ["status"]) !== "STATUS_SUCCEEDED") {
            this.consecutiveRemovalFailures++;
            const pauseMinutes = Math.min(FeedbackConstants.QUEUE_REMOVAL_RETRY_START_MINUTES * 2 ** (this.consecutiveRemovalFailures - 1), FeedbackConstants.QUEUE_REMOVAL_RETRY_MAX_MINUTES);
            this.removalPausedUntil = Date.now() + pauseMinutes * 60 * 1000;
            const attempts = (this.removalAttempts.get(queueTrack.setVideoId) ?? 0) + 1;
            this.removalAttempts.set(queueTrack.setVideoId, attempts);
            if (attempts < FeedbackConstants.QUEUE_REMOVAL_MAX_ATTEMPTS) this.handledSetVideoIds.delete(queueTrack.setVideoId);
            if (__FEEDSCR_DEV__) {
                console.debug(`[feedscr] queue remove ${videoId} failed (${response === null ? "no answer" : `status ${response.status}`}), removals pause for ${pauseMinutes} min${attempts < FeedbackConstants.QUEUE_REMOVAL_MAX_ATTEMPTS ? ", this track is tried again later" : ", this track is not tried again (it stays hidden and is skipped)"}`);
            }
            return;
        }
        this.consecutiveRemovalFailures = 0;
        this.rememberQueueState(responseData);
        if (__FEEDSCR_DEV__) console.debug(`[feedscr] removed ${videoId} from the queue`);
    }
}

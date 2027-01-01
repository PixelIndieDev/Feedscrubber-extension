import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";
import { AutoplaySkipController } from "./AutoplaySkipController";
import { FeedbackDoer } from "./FeedbackDoer";
import { SubsResponseParser } from "./helpers/SubsResponseParser";
import { InitialDataReader } from "./InitialDataReader";
import { MainWorldFeedbackBridge } from "./MainWorldFeedbackBridge";
import { MainWorldPageConnector } from "./MainWorldPageConnector";
import { MainWorldSubsBridge } from "./MainWorldSubsBridge";
import { MenuDropdownRefitter } from "./MenuDropdownRefitter";
import { MenuRowIconLabeler } from "./MenuRowIconLabeler";
import { MusicQueueController } from "./MusicQueueController";
import { MusicFindingsChecker } from "./MusicFindingsChecker";
import { PageContextReader } from "./PageContextReader";
import { PlayerController } from "./PlayerController";
import { VisualsWalker } from "./VisualsWalker";
import { ResponseInterceptor } from "./ResponseInterceptor";
import { ResponseRemover } from "./ResponseRemover";
import { ShortsController } from "./ShortsController";
import { ShortsResponseHandler } from "./ShortsResponseHandler";
import { SubsFetcher } from "./SubsFetcher";
import { SurfaceSelectors } from "../isolated/SurfaceSelectors";
import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import { SubsScope } from "../../shared/enums/SubsScopeEnum";
import type { ExtractionResult } from "../../shared/structs/ExtractionResultStruct";
import { AsyncFailureHelper } from "../../shared/helpers/AsyncFailureHelper";

const visualsWalker = new VisualsWalker();
const pageConnector = new MainWorldPageConnector();
const responseRemover = new ResponseRemover();
const pageContextReader = new PageContextReader();
const subscriptionBridge = new MainWorldSubsBridge();
const onMusic = location.hostname === InnerTubeFormatConstants.MUSIC_HOST;
const shortsController = new ShortsController();
const shortsResponseHandler = new ShortsResponseHandler(visualsWalker, pageConnector, shortsController);

function recheckAfterFindingsChange(): void {
    if (!onMusic) {
        shortsController.forgetBlockedShorts();
        AsyncFailureHelper.runSafely(shortsResponseHandler.recheckSeenShorts(), "recheckSeenShorts");
        return;
    }
    if (__FEEDSCR_DEV__) console.debug("[feedscr] blocklist or subscriptions changed, checking the queue and the playing track again");
    AsyncFailureHelper.runSafely(musicFindingsChecker.recheckQueue(), "recheckQueue");
    musicFindingsChecker.recheckNowPlaying();
}

async function handleInnerTubeResponse(endpoint: string, responseData: unknown): Promise<unknown> {
    if (endpoint.startsWith("subscription/")) {
        for (const subscriptionChange of SubsResponseParser.readSubscribeButtonUpdates(responseData)) {
            subscriptionBridge.sendSubscriptionChange(subscriptionChange.channelId, subscriptionChange.subscribed);
        }
        return null;
    }

    if (onMusic && InnerTubeFormatConstants.MUSIC_QUEUE_ENDPOINTS.has(endpoint)) {
        musicQueueController.rememberQueueState(responseData);
    }

    if (endpoint === "player" || endpoint === "browse/edit_playlist") {
        if (onMusic && endpoint === "player") {
            musicFindingsChecker.acceptPlayerResponse(responseData);
        } else if (endpoint === "player") {
            AsyncFailureHelper.runSafely(shortsResponseHandler.checkShortsPlayer(responseData), "checkShortsPlayer");
        }
        return null;
    }

    if (!onMusic && InnerTubeFormatConstants.REEL_ENDPOINTS.has(endpoint)) {
        await shortsResponseHandler.handleReelResponse(endpoint, responseData);
        return null;
    }

    const startTime = performance.now();
    const walkResult = visualsWalker.extractItems(responseData);
    if (onMusic && InnerTubeFormatConstants.MUSIC_QUEUE_ENDPOINTS.has(endpoint)) {
        musicQueueController.rememberQueueItems(walkResult.extraction.items);
        AsyncFailureHelper.runSafely(musicFindingsChecker.recheckQueue(), "recheckQueue");
        musicFindingsChecker.recheckNowPlaying();
    }
    if (!InnerTubeFormatConstants.REMOVAL_ENDPOINTS.has(endpoint) || !responseRemover.isRemovableResponse(endpoint, responseData)) {
        pageConnector.sendExtraction(walkResult.extraction, false);
        if (__FEEDSCR_DEV__) console.debug(`[feedscr] ${endpoint}: ${walkResult.extraction.items.length} items, nothing removed (not on the removal list)`);
        return null;
    }
    if (walkResult.extraction.items.length === 0) {
        pageConnector.sendExtraction(walkResult.extraction, true);
        return null;
    }

    const blockedItemIndexes = await pageConnector.requestFindings(walkResult.extraction, PageConnectorConstants.RESPONSE_FINDINGS_WAIT_MILLISEC);
    const removed = blockedItemIndexes !== null && responseRemover.removeBlockedItems(walkResult, blockedItemIndexes);
    if (__FEEDSCR_DEV__) console.debug(`[feedscr] ${endpoint}: ${walkResult.extraction.items.length} items, removed ${removed ? blockedItemIndexes?.length : 0} in ${(performance.now() - startTime).toFixed(1)} ms`);
    return removed ? responseData : null;
}

async function syncSubscriptions(scope: SubsScope): Promise<void> {
    const identityKey = await pageContextReader.readIdentityKey();
    if (identityKey === null) return;

    const fetchResult = scope === SubsScope.MUSIC ? await subscriptionFetcher.fetchMusicSubscribedArtistIds() : await subscriptionFetcher.fetchSubscribedChannels();

    if (__FEEDSCR_DEV__) console.debug(`[feedscr] ${scope === SubsScope.MUSIC ? "YouTube Music" : "www.youtube.com"} subscriptions fetched: ${fetchResult === null ? "failed, tried again later" : `${fetchResult.channels.length} channels${fetchResult.pageFailed ? " (a page failed to load, merged into the stored list, tried again in 1 h)" : ""}`}`);

    if (fetchResult !== null) subscriptionBridge.sendSubscriptionsResult(scope, identityKey, fetchResult.channels, fetchResult.pageFailed);
}

async function sendPageContext(): Promise<void> {
    subscriptionBridge.sendPageContext(await pageContextReader.readIdentityKey());
}

const responseInterceptor = new ResponseInterceptor(handleInnerTubeResponse);
const subscriptionFetcher = new SubsFetcher(responseInterceptor, pageContextReader);
const feedbackDoer = new FeedbackDoer(responseInterceptor, pageContextReader);
const musicQueueController = new MusicQueueController(responseInterceptor, pageContextReader);
const musicFindingsChecker = new MusicFindingsChecker(pageConnector, musicQueueController, new PlayerController());
pageConnector.listen();
new MenuRowIconLabeler().listen();
new MenuDropdownRefitter().listen();

if (!onMusic) {
    shortsController.start();
    new AutoplaySkipController(async (item) => {
        const autoplayedExtraction: ExtractionResult = { items: [item], usernameChannels: [] };
        return (await pageConnector.requestFindings(autoplayedExtraction, PageConnectorConstants.CHECK_FINDINGS_WAIT_MILLISEC))?.includes(0) === true;
    }).start();
} else {
    musicFindingsChecker.start();
}
pageConnector.listenForFindingsChanges(recheckAfterFindingsChange);
pageConnector.listenForSkipShort(() => shortsController.skipPlayingShort());
responseInterceptor.install();
new MainWorldFeedbackBridge().listenForFeedbackRequests((action) => feedbackDoer.executeFeedback(action));
subscriptionBridge.listenForSubscriptionRequests((scope) => requestIdleCallback(() => AsyncFailureHelper.runSafely(syncSubscriptions(scope), "syncSubscriptions")));

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => AsyncFailureHelper.runSafely(sendPageContext(), "sendPageContext"), { once: true });
} else {
    AsyncFailureHelper.runSafely(sendPageContext(), "sendPageContext");
}
new InitialDataReader(pageContextReader, (initialData) => pageConnector.sendExtraction(visualsWalker.extractItems(initialData).extraction, !SurfaceSelectors.isPageExcluded(location.pathname))).readWhenReady();

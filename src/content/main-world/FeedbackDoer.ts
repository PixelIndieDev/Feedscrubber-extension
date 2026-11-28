import { JsonPathHelper } from "./helpers/JsonPathHelper";
import type { PageContextReader } from "./PageContextReader";
import type { ResponseInterceptor } from "./ResponseInterceptor";
import { FeedbackConstants } from "../../shared/constants/FeedbackConstants";
import { FeedbackOutcome } from "../../shared/enums/FeedbackOutcomeEnum";
import type { FeedbackAction } from "../../shared/structs/FeedbackActionStruct";
import type { FeedbackRequestBody } from "../../shared/structs/FeedbackRequestBodyStruct";
import type { FeedbackResult } from "../../shared/structs/FeedbackResultStruct";

export class FeedbackDoer {
    constructor(private readonly responseInterceptor: ResponseInterceptor, private readonly pageContextReader: PageContextReader) {
        
    }

    private static resultOf(outcome: FeedbackOutcome, detail: string): FeedbackResult {
        const feedbackResult: FeedbackResult = { outcome, detail };
        return feedbackResult;
    }

    async executeFeedback(action: FeedbackAction): Promise<FeedbackResult> {
        const identityKey = await this.pageContextReader.readIdentityKey();
        if (identityKey === null) return FeedbackDoer.resultOf(FeedbackOutcome.SIGNED_OUT, "signed out");
        if (identityKey !== action.identityKey) return FeedbackDoer.resultOf(FeedbackOutcome.WRONG_IDENTITY, "another account is active");

        const headers = new Headers(await this.responseInterceptor.latestRequestHeaders());
        const innerTubeContext = this.pageContextReader.readInnerTubeContext(headers);
        if (innerTubeContext === null) return FeedbackDoer.resultOf(FeedbackOutcome.FAILED, "no INNERTUBE_CONTEXT on the page");

        headers.set("content-type", "application/json");
        const requestUrl = `${location.origin}/youtubei/v1/feedback?prettyPrint=false`;
        const requestBody: FeedbackRequestBody = { context: innerTubeContext, feedbackTokens: [action.feedbackToken], isFeedbackTokenUnencrypted: false, shouldMerge: false };
        const bodyText = JSON.stringify(requestBody);

        if (!__FEEDSCR_LIVE_FEEDBACK__) {
            if (__FEEDSCR_DEV__) console.debug(`[feedscr] DRY RUN ${action.type} ${action.entityId}, nothing was sent\nPOST ${requestUrl}\nheaders: ${[...headers.keys()].join(", ")}\n${bodyText}`);
            return FeedbackDoer.resultOf(FeedbackOutcome.DRY_RUN, "");
        }

        let liveResult: FeedbackResult;
        try {
            const response = await fetch(requestUrl, { method: "POST", headers, body: bodyText, credentials: "same-origin", signal: AbortSignal.timeout(FeedbackConstants.REQUEST_TIMEOUT_SEC * 1000) });
            if (!response.ok) {
                liveResult = FeedbackDoer.resultOf(FeedbackOutcome.FAILED, `status ${response.status}`);
            } else if (JsonPathHelper.readPath(await response.json().catch(() => null), ["feedbackResponses", "0", "isProcessed"]) !== true) {
                liveResult = FeedbackDoer.resultOf(FeedbackOutcome.FAILED, "YouTube did not confirm the feedback");
            } else {
                liveResult = FeedbackDoer.resultOf(FeedbackOutcome.SENT, "");
            }
        } catch (error) {
            const timedOut = error instanceof DOMException && error.name === "TimeoutError";
            liveResult = FeedbackDoer.resultOf(timedOut ? FeedbackOutcome.TIMEOUT : FeedbackOutcome.FAILED, timedOut ? "no answer in time" : `network error: ${error instanceof Error ? error.message : String(error)}`);
        }
        if (__FEEDSCR_DEV__) console.debug(`[feedscr] LIVE ${action.type} ${action.entityId}: ${liveResult.outcome}${liveResult.detail === "" ? "" : ` (${liveResult.detail})`}, Authorization header ${headers.has("authorization") ? "copied from YouTube's request" : "not present"}, headers: ${[...headers.keys()].join(", ")}`);
        return liveResult;
    }
}

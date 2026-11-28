import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";
import { SubsResponseParser } from "./helpers/SubsResponseParser";
import type { PageContextReader } from "./PageContextReader";
import type { ResponseInterceptor } from "./ResponseInterceptor";
import type { SubsFetchResult } from "../../shared/structs/SubsFetchResultStruct";
import { IdentityKeyHelper } from "../../shared/helpers/IdentityKeyHelper";
import { SubsPageParser } from "../../shared/helpers/SubsPageParser";
import type { SubscribedChannel } from "../../shared/structs/SubscribedChannelStruct";

export class SubsFetcher {
    constructor(private readonly responseInterceptor: ResponseInterceptor, private readonly pageContextReader: PageContextReader) {
        
    }

    async fetchMusicSubscribedArtistIds(): Promise<SubsFetchResult | null> {
        const headers = new Headers(await this.responseInterceptor.latestRequestHeaders());
        const innerTubeContext = this.pageContextReader.readInnerTubeContext(headers);
        if (innerTubeContext === null) return null;

        headers.set("content-type", "application/json");
        const response = await fetch(`${location.origin}${InnerTubeFormatConstants.API_PATH}browse?prettyPrint=false`, { method: "POST", headers, body: JSON.stringify({ context: innerTubeContext, browseId: InnerTubeFormatConstants.MUSIC_SUBSCRIPTIONS_BROWSE_ID, params: InnerTubeFormatConstants.MUSIC_SUBSCRIPTIONS_PARAMS }), credentials: "same-origin" });
        if (!response.ok) return null;

        const responseData: unknown = await response.json();
        const musicResult: SubsFetchResult = { channels: SubsResponseParser.readMusicSubscribedArtists(responseData), pageFailed: false };
        return musicResult;
    }

    async fetchSubscribedChannels(): Promise<SubsFetchResult | null> {
        const pageResponse = await fetch(`${location.origin}${InnerTubeFormatConstants.SUBSCRIPTIONS_PAGE_PATH}`, { credentials: "same-origin" });
        const subscriptionPage = pageResponse.ok ? SubsPageParser.parsePage(await pageResponse.text()) : null;
        const identityKey = await this.pageContextReader.readIdentityKey();
        if (subscriptionPage === null || identityKey === null || await IdentityKeyHelper.hashDatasyncId(subscriptionPage.datasyncId) !== identityKey) {
            return null;
        }

        const channels = new Map<string, SubscribedChannel>();
        let responseData = subscriptionPage.initialData;
        for (let page = 1; page <= InnerTubeFormatConstants.SUBSCRIPTION_PAGE_LIMIT; page++) {
            for (const channel of SubsResponseParser.readSubscribedChannels(responseData)) {
                channels.set(channel.channelId, channel);
            }

            const continuation = SubsResponseParser.readContinuationToken(responseData);
            if (continuation === null || page === InnerTubeFormatConstants.SUBSCRIPTION_PAGE_LIMIT) {
                const fullResult: SubsFetchResult = { channels: [...channels.values()], pageFailed: false };
                return fullResult;
            }

            const headers = new Headers(await this.responseInterceptor.latestRequestHeaders());
            const innerTubeContext = this.pageContextReader.readInnerTubeContext(headers);
            if (innerTubeContext === null) break;

            headers.set("content-type", "application/json");
            const response = await fetch(`${location.origin}${InnerTubeFormatConstants.API_PATH}browse?prettyPrint=false`, { method: "POST", headers, body: JSON.stringify({ context: innerTubeContext, continuation }), credentials: "same-origin" }).catch(() => null);
            const nextData: unknown = response?.ok ? await response.json().catch(() => null) : null;
            if (nextData === null) break;
            responseData = nextData;
        }
        const partialResult: SubsFetchResult = { channels: [...channels.values()], pageFailed: true };
        return partialResult;
    }
}

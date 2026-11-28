import { ListFormatConstants } from "../../shared/constants/ListFormatConstants";

import { DevToolConstants } from "../../shared/constants/DevToolConstants";

export class ChannelUsernameResolver {
    private static redirectError(responseUrl: string): Error | null {
        if (responseUrl === "") return null;

        const hostname = new URL(responseUrl).hostname;
        return hostname === "www.youtube.com" || hostname === "music.youtube.com" ? null : new Error(`YouTube sent the lookup to ${hostname} (a consent or sign-in page), open youtube.com once in this browser, accept, and try again`);
    }

    private static async discardBody(response: Response): Promise<void> {
        await response.body?.cancel().catch(() => undefined);
    }

    async resolveUsername(username: string): Promise<string | null> {
        const response = await fetch(`https://www.youtube.com/@${encodeURIComponent(username.slice(1))}`, { credentials: "include" });
        const redirectError = ChannelUsernameResolver.redirectError(response.url);
        if (redirectError !== null || !response.ok) {
            await ChannelUsernameResolver.discardBody(response);
            if (redirectError !== null) throw redirectError;
            return null;
        }
        return ChannelUsernameResolver.readChannelIdFromPage(response);
    }

    private static async readChannelIdFromPage(response: Response): Promise<string | null> {
        const channelIdPatterns = [/<meta itemprop="identifier" content="(UC[0-9A-Za-z_-]{22})">/, /<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[0-9A-Za-z_-]{22})">/];
        if (response.body === null) {
            const pageText = await response.text();
            for (const pattern of channelIdPatterns) {
                const channelId = pattern.exec(pageText)?.[1];
                if (channelId !== undefined) return channelId;
            }
            return null;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let carriedText = "";
        for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
            const searchedText = carriedText + decoder.decode(chunk.value, { stream: true });
            carriedText = searchedText.slice(-DevToolConstants.PAGE_SEARCH_OVERLAP_LENGTH);
            for (const pattern of channelIdPatterns) {
                const channelId = pattern.exec(searchedText)?.[1];
                if (channelId !== undefined) {
                    await reader.cancel().catch(() => undefined);
                    return channelId;
                }
            }
        }
        return null;
    }

    async findMusicArtistMainChannel(channelId: string): Promise<string | null> {
        const response = await fetch(`https://music.youtube.com/channel/${channelId}`, { credentials: "include" });
        const redirectError = ChannelUsernameResolver.redirectError(response.url);
        if (redirectError !== null || !response.ok) {
            await ChannelUsernameResolver.discardBody(response);
            if (redirectError !== null) throw redirectError;
            return null;
        }

        const escapedBrowseData = /initialData\.push\(\{path: '\\\/browse', params: JSON\.parse\('[^']*'\), data: '([^']*)'\}\)/.exec(await response.text())?.[1];
        if (escapedBrowseData === undefined) return null;

        let browseData: unknown;
        try {
            browseData = JSON.parse(escapedBrowseData.replace(/\\(x[0-9a-fA-F]{2}|\/|\\)/g, (_escape, escaped: string) => escaped.startsWith("x") ? String.fromCharCode(parseInt(escaped.slice(1), 16)) : escaped));
        } catch {
            return null;
        }
        const mainChannelId = ((browseData as { header?: { musicImmersiveHeaderRenderer?: { subscriptionButton?: { subscribeButtonRenderer?: { channelId?: unknown } } } } }).header)?.musicImmersiveHeaderRenderer?.subscriptionButton?.subscribeButtonRenderer?.channelId;
        return typeof mainChannelId === "string" && ListFormatConstants.CHANNEL_ID_PATTERN.test(mainChannelId) ? mainChannelId : null;
    }
}

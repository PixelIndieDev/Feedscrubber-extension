import { JsonPathHelper } from "./JsonPathHelper";
import type { SubsChange } from "../../../shared/structs/SubsChangeStruct";
import { InnerTubeFormatConstants } from "../constants/InnerTubeFormatConstants";
import { ListFormatConstants } from "../../../shared/constants/ListFormatConstants";
import { PageConnectorConstants } from "../../../shared/constants/PageConnectorConstants";
import type { SubscribedChannel } from "../../../shared/structs/SubscribedChannelStruct";

export class SubsResponseParser {
    static readSubscribeButtonUpdates(responseData: unknown): SubsChange[] {
        const changes: SubsChange[] = [];
        const actions = JsonPathHelper.readPath(responseData, ["actions"]);
        for (const action of Array.isArray(actions) ? actions as unknown[] : []) {
            const channelId = JsonPathHelper.readPath(action, ["updateSubscribeButtonAction", "channelId"]);
            const subscribed = JsonPathHelper.readPath(action, ["updateSubscribeButtonAction", "subscribed"]);
            if (typeof channelId === "string" && typeof subscribed === "boolean" && ListFormatConstants.CHANNEL_ID_PATTERN.test(channelId)) {
                const change: SubsChange = { channelId, subscribed };
                changes.push(change);
            }
        }
        return changes;
    }

    static readSubscribedChannels(responseData: unknown): SubscribedChannel[] {
        const channels: SubscribedChannel[] = [];
        SubsResponseParser.visitObjects(responseData, 0, (key, value) => {
            if (key !== "channelRenderer") return;
            const channelId = JsonPathHelper.readPath(value, ["channelId"]);
            if (typeof channelId === "string" && ListFormatConstants.CHANNEL_ID_PATTERN.test(channelId) && JsonPathHelper.readPath(value, ["subscribeButton", "subscribeButtonRenderer", "subscribed"]) === true) {
                const channel: SubscribedChannel = { channelId, channelName: SubsResponseParser.readName(value, InnerTubeFormatConstants.SUBSCRIBED_CHANNEL_NAME_PATHS) };
                channels.push(channel);
            }
        });
        return channels;
    }

    static readMusicSubscribedArtists(responseData: unknown): SubscribedChannel[] {
        const artists: SubscribedChannel[] = [];
        SubsResponseParser.visitObjects(responseData, 0, (key, value) => {
            if (key !== "musicResponsiveListItemRenderer") return;
            const artistId = JsonPathHelper.readPath(value, ["navigationEndpoint", "browseEndpoint", "browseId"]);
            if (typeof artistId === "string" && ListFormatConstants.CHANNEL_ID_PATTERN.test(artistId) && JsonPathHelper.readPath(value, ["navigationEndpoint", "browseEndpoint", "browseEndpointContextSupportedConfigs", "browseEndpointContextMusicConfig", "pageType"]) === "MUSIC_PAGE_TYPE_ARTIST") {
                const artist: SubscribedChannel = { channelId: artistId, channelName: SubsResponseParser.readName(value, InnerTubeFormatConstants.SUBSCRIBED_ARTIST_NAME_PATHS) };
                artists.push(artist);
            }
        });
        return artists;
    }

    private static readName(node: unknown, namePaths: readonly (readonly string[])[]): string {
        for (const namePath of namePaths) {
            const name = JsonPathHelper.readPath(node, namePath);
            if (typeof name === "string") return name.slice(0, PageConnectorConstants.MAX_CHANNEL_NAME_LENGTH);
        }
        return "";
    }


    static readContinuationToken(responseData: unknown): string | null {
        let token: string | null = null;
        SubsResponseParser.visitObjects(responseData, 0, (key, value) => {
            const candidate = key === "continuationItemRenderer" ? JsonPathHelper.readPath(value, ["continuationEndpoint", "continuationCommand", "token"]) : undefined;
            if (token === null && typeof candidate === "string") {
                token = candidate;
            }
        });
        return token;
    }

    private static visitObjects(node: unknown, depth: number, visit: (key: string, value: unknown) => void): void {
        if (depth > 128 || typeof node !== "object" || node === null) {
            return;
        }

        if (Array.isArray(node)) {
            for (const child of node) {
                SubsResponseParser.visitObjects(child, depth + 1, visit);
            }
            return;
        }
        
        const fields = node as Record<string, unknown>;
        for (const key in fields) {
            visit(key, fields[key]);
            SubsResponseParser.visitObjects(fields[key], depth + 1, visit);
        }
    }
}

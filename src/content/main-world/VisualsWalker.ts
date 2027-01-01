import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";
import { JsonPathHelper } from "./helpers/JsonPathHelper";
import { PlayerDataParser } from "./helpers/PlayerDataParser";
import type { ItemContainer } from "./structs/ItemContainerStruct";
import type { ItemScanState } from "./structs/ItemScanStateStruct";
import type { VisualsWalkResult } from "./structs/VisualsWalkResultStruct";
import type { WalkState } from "./structs/WalkStateStruct";
import { ListFormatConstants } from "../../shared/constants/ListFormatConstants";
import { PageConnectorConstants } from "../../shared/constants/PageConnectorConstants";
import type { ExtractedItem } from "../../shared/structs/ExtractedItemStruct";
import type { ExtractionResult } from "../../shared/structs/ExtractionResultStruct";
import type { UsernameChannelPair } from "../../shared/structs/UsernameChannelPairStruct";

export class VisualsWalker {
    extractItems(responseData: unknown): VisualsWalkResult {
        const walkState: WalkState = { items: [], itemContainers: [], usernameChannels: new Map(), aiLabelChannelIds: [], arrayStack: [], elementStack: [] };
        this.walkForItems(responseData, 0, walkState);
        const canonicalUrl = JsonPathHelper.readPath(responseData, InnerTubeFormatConstants.PAGE_CANONICAL_URL_PATH);
        if (typeof canonicalUrl === "string" && canonicalUrl.startsWith(InnerTubeFormatConstants.MUSIC_ORIGIN)) {
            this.rememberUsername({ browseId: JsonPathHelper.readPath(responseData, InnerTubeFormatConstants.MUSIC_PAGE_BROWSE_ID_PATH), canonicalBaseUrl: canonicalUrl.slice(InnerTubeFormatConstants.MUSIC_ORIGIN.length) }, walkState.usernameChannels);
        }
        const usernameChannelPairs: UsernameChannelPair[] = [];
        for (const [username, channelId] of walkState.usernameChannels) {
            const usernameChannelPair: UsernameChannelPair = { username, channelId };
            usernameChannelPairs.push(usernameChannelPair);
        }
        const extraction: ExtractionResult = { items: walkState.items, usernameChannels: usernameChannelPairs, aiLabelChannelIds: walkState.aiLabelChannelIds };
        const walkResult: VisualsWalkResult = { extraction, itemContainers: walkState.itemContainers };
        return walkResult;
    }

    private walkForItems(node: unknown, depth: number, walkState: WalkState): void {
        if (depth > InnerTubeFormatConstants.MAX_WALK_DEPTH || typeof node !== "object" || node === null) {
            return;
        }

        if (Array.isArray(node)) {
            for (const child of node) {
                walkState.arrayStack.push(node);
                walkState.elementStack.push(child);
                this.walkForItems(child, depth + 1, walkState);
                walkState.arrayStack.pop();
                walkState.elementStack.pop();
            }
            return;
        }

        const fields = node as Record<string, unknown>;
        for (const key in fields) {
            const child = fields[key];
            if (key === "browseEndpoint") this.rememberUsername(child, walkState.usernameChannels);

            if (key === "engagementPanels") VisualsWalker.readAiLabelChannels(child, walkState.aiLabelChannelIds);

            if (InnerTubeFormatConstants.SKIPPED_KEYS.has(key)) continue;
            if (!InnerTubeFormatConstants.ITEM_VIDEO_ID_PATHS.has(key)) {
                this.walkForItems(child, depth + 1, walkState);
                continue;
            }

            let itemNode = child;
            if (key === "musicCardShelfRenderer" && typeof child === "object" && child !== null) {
                const { contents, ...cardFields } = child as Record<string, unknown>;
                itemNode = cardFields;
                this.walkForItems(contents, depth + 1, { ...walkState, arrayStack: [], elementStack: [] });
            }

            const item = this.extractItem(key, itemNode, walkState.usernameChannels);
            if (item === null) continue;

            const stackSize = walkState.arrayStack.length;
            const itemContainer: ItemContainer = { array: walkState.arrayStack[stackSize - 1] ?? null, element: walkState.elementStack[stackSize - 1], outerArray: walkState.arrayStack[stackSize - 2] ?? null, outerElement: walkState.elementStack[stackSize - 2] };
            walkState.items.push(item);
            walkState.itemContainers.push(itemContainer);
        }
    }

    private extractItem(itemType: string, itemNode: unknown, usernameChannels: Map<string, string>): ExtractedItem | null {
        const scanState: ItemScanState = { channelIds: [], channelNames: [], notInterestedFeedbackToken: null, dontRecommendChannelFeedbackToken: null, feedbackContentId: null };
        if (itemType === "channelRenderer") {
            const titleText = JsonPathHelper.readPath(itemNode, ["title", "simpleText"]);
            VisualsWalker.addChannel(scanState, JsonPathHelper.readPath(itemNode, ["channelId"]), typeof titleText === "string" ? titleText : "");
        }
        this.scanItem(itemType, itemNode, 0, scanState, usernameChannels);

        if (itemType === "shortsLockupViewModel") VisualsWalker.addChannel(scanState, PlayerDataParser.readReelChannelId(JsonPathHelper.readPath(itemNode, InnerTubeFormatConstants.SHORTS_TILE_PARAMS_PATH)), "");

        const videoIdPath = InnerTubeFormatConstants.ITEM_VIDEO_ID_PATHS.get(itemType) ?? [];
        const videoIdCandidate = videoIdPath.length > 0 ? JsonPathHelper.readPath(itemNode, videoIdPath) : scanState.feedbackContentId;
        const videoId = typeof videoIdCandidate === "string" && PageConnectorConstants.VIDEO_ID_PATTERN.test(videoIdCandidate) ? videoIdCandidate : null;
        if (videoId === null && scanState.channelIds.length === 0) {
            return null;
        }
        const titleText = JsonPathHelper.readPath(itemNode, InnerTubeFormatConstants.ITEM_TITLE_PATHS.get(itemType) ?? []);
        const item: ExtractedItem = { itemType, title: typeof titleText === "string" ? titleText.slice(0, PageConnectorConstants.MAX_TITLE_LENGTH) : "", videoId, channelIds: scanState.channelIds.slice(0, PageConnectorConstants.MAX_CHANNELS_PER_ITEM), channelNames: scanState.channelNames.slice(0, PageConnectorConstants.MAX_CHANNELS_PER_ITEM), notInterestedFeedbackToken: scanState.notInterestedFeedbackToken, dontRecommendChannelFeedbackToken: scanState.dontRecommendChannelFeedbackToken };
        return item;
    }

    private scanItem(itemType: string, node: unknown, depth: number, scanState: ItemScanState, usernameChannels: Map<string, string>): void {
        if (depth > InnerTubeFormatConstants.MAX_WALK_DEPTH || typeof node !== "object" || node === null) {
            return;
        }

        if (Array.isArray(node)) {
            for (const child of node) {
                this.scanItem(itemType, child, depth + 1, scanState, usernameChannels);
            }
            return;
        }

        const fields = node as Record<string, unknown>;
        const content = fields.content;
        if (typeof content === "string" && Array.isArray(fields.commandRuns)) {
            for (const commandRun of fields.commandRuns as unknown[]) {
                const startIndex = JsonPathHelper.readPath(commandRun, ["startIndex"]);
                const length = JsonPathHelper.readPath(commandRun, ["length"]);
                VisualsWalker.addChannel(scanState, JsonPathHelper.readPath(commandRun, ["onTap", "innertubeCommand", "browseEndpoint", "browseId"]), typeof startIndex === "number" && typeof length === "number" ? content.slice(startIndex, startIndex + length) : content);
            }
        }

        for (const key in fields) {
            const child = fields[key];
            if (key === "runs" && Array.isArray(child)) {
                for (const run of child as unknown[]) {
                    const runText = JsonPathHelper.readPath(run, ["text"]);
                    VisualsWalker.addChannel(scanState, JsonPathHelper.readPath(run, ["navigationEndpoint", "browseEndpoint", "browseId"]), typeof runText === "string" ? runText : "");
                }
            } else if (key === "browseEndpoint") {
                VisualsWalker.addChannel(scanState, JsonPathHelper.readPath(child, ["browseId"]), "");
                this.rememberUsername(child, usernameChannels);
            } else if (key === "listItemViewModel" || key === "menuServiceItemRenderer") {
                this.readMenuEntry(itemType, key, child, scanState);
            }
            this.scanItem(itemType, child, depth + 1, scanState, usernameChannels);
        }
    }

    private static addChannel(scanState: ItemScanState, channelId: unknown, channelName: string): void {
        if (typeof channelId !== "string" || !ListFormatConstants.CHANNEL_ID_PATTERN.test(channelId)) {
            return;
        }

        const boundedName = channelName.slice(0, PageConnectorConstants.MAX_CHANNEL_NAME_LENGTH);
        const channelIndex = scanState.channelIds.indexOf(channelId);
        if (channelIndex < 0) {
            scanState.channelIds.push(channelId);
            scanState.channelNames.push(boundedName);
        } else if (scanState.channelNames[channelIndex] === "") {
            scanState.channelNames[channelIndex] = boundedName;
        }
    }

    private readMenuEntry(itemType: string, entryType: string, entry: unknown, scanState: ItemScanState): void {
        const isListItem = entryType === "listItemViewModel";
        const command = JsonPathHelper.readPath(entry, isListItem ? ["rendererContext", "commandContext", "onTap", "innertubeCommand"] : ["serviceEndpoint"]);
        let feedbackEndpoint = JsonPathHelper.readPath(command, ["feedbackEndpoint"]);
        const doerCommands = JsonPathHelper.readPath(command, ["commandExecutorCommand", "commands"]);
        if (feedbackEndpoint === undefined && Array.isArray(doerCommands)) {
            for (const doerCommand of doerCommands as unknown[]) {
                feedbackEndpoint = JsonPathHelper.readPath(doerCommand, ["feedbackEndpoint"]);
                if (feedbackEndpoint !== undefined) break;
            }
        }

        const feedbackToken = JsonPathHelper.readPath(feedbackEndpoint, ["feedbackToken"]);
        if (typeof feedbackToken !== "string" || feedbackToken.length === 0 || feedbackToken.length > PageConnectorConstants.MAX_FEEDBACK_TOKEN_LENGTH) {
            return;
        }

        const icon = JsonPathHelper.readPath(entry, isListItem ? ["leadingImage", "sources", "0", "clientResource", "imageName"] : ["icon", "iconType"]);
        if (icon === InnerTubeFormatConstants.NOT_INTERESTED_ICONS[itemType]) {
            scanState.notInterestedFeedbackToken = feedbackToken;
        } else if (icon === InnerTubeFormatConstants.DONT_RECOMMEND_CHANNEL_ICONS[itemType]) {
            scanState.dontRecommendChannelFeedbackToken = feedbackToken;
        } else {
            return;
        }
        const contentId = JsonPathHelper.readPath(feedbackEndpoint, ["contentId"]);
        if (typeof contentId === "string") scanState.feedbackContentId = contentId;
    }

    private static readAiLabelChannels(engagementPanels: unknown, aiLabelChannelIds: string[]): void {
        if (!Array.isArray(engagementPanels)) return;
        for (const engagementPanel of engagementPanels as unknown[]) {
            const descriptionItems = JsonPathHelper.readPath(engagementPanel, InnerTubeFormatConstants.DESCRIPTION_ITEMS_PATH);
            if (!Array.isArray(descriptionItems)) continue;
            
            let describedChannel: unknown;
            let hasAiLabel = false;
            for (const descriptionItem of descriptionItems as unknown[]) {
                describedChannel ??= JsonPathHelper.readPath(descriptionItem, InnerTubeFormatConstants.DESCRIPTION_CHANNEL_PATH);
                const labelRuns = JsonPathHelper.readPath(descriptionItem, InnerTubeFormatConstants.AI_LABEL_RUNS_PATH);
                if (!Array.isArray(labelRuns)) {
                    continue;
                }
                for (const labelRun of labelRuns as unknown[]) {
                    const helpUrl = JsonPathHelper.readPath(labelRun, InnerTubeFormatConstants.AI_LABEL_URL_PATH);
                    if (typeof helpUrl === "string" && InnerTubeFormatConstants.AI_LABEL_HELP_URL_PATTERN.test(helpUrl)) {
                        hasAiLabel = true;
                    }
                }
            }

            if (hasAiLabel && typeof describedChannel === "string" && ListFormatConstants.CHANNEL_ID_PATTERN.test(describedChannel) && !aiLabelChannelIds.includes(describedChannel) && aiLabelChannelIds.length < PageConnectorConstants.MAX_AI_LABEL_CHANNELS) {
                aiLabelChannelIds.push(describedChannel);
            }
        }
    }

    private rememberUsername(browseEndpoint: unknown, usernameChannels: Map<string, string>): void {
        const channelId = JsonPathHelper.readPath(browseEndpoint, ["browseId"]);
        const canonicalBaseUrl = JsonPathHelper.readPath(browseEndpoint, ["canonicalBaseUrl"]);
        if (typeof channelId === "string" && typeof canonicalBaseUrl === "string" && canonicalBaseUrl.startsWith("/@") && canonicalBaseUrl.length <= PageConnectorConstants.MAX_USERNAME_LENGTH && ListFormatConstants.CHANNEL_ID_PATTERN.test(channelId)) {
            usernameChannels.set(canonicalBaseUrl.slice(1), channelId);
        }
    }
}

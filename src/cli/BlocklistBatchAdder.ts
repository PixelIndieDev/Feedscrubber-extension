import type { BatchAddResult } from "./structs/BatchAddResultStruct";
import { ListFormatConstants } from "../shared/constants/ListFormatConstants";
import { ChannelInputType } from "./enums/ChannelInputTypeEnum";
import { BlocklistFileFormatter } from "../shared/helpers/BlocklistFileFormatter";
import { BlocklistFileParser } from "../shared/helpers/BlocklistFileParser";
import { ChannelReferenceParser } from "../shared/helpers/ChannelReferenceParser";
import type { BlocklistEntry } from "../shared/structs/BlocklistEntryStruct";

import { ChannelUsernameResolver } from "../background/dev/ChannelUsernameResolver";
import { DevToolConstants } from "../shared/constants/DevToolConstants";

export class BlocklistBatchAdder {
    constructor(private readonly channelUsernameResolver: ChannelUsernameResolver = new ChannelUsernameResolver(), private readonly lookupDelayMillisec: number = DevToolConstants.BATCH_LOOKUP_DELAY_MILLISEC) {
        
    }

    async addChannels(listText: string, inputText: string, inputType: ChannelInputType, confidence: number, onReport: (reportLine: string) => void, onEntryLineAdded: (entryLine: string) => void, onInputLineDone: (lineIndex: number) => void = () => undefined): Promise<BatchAddResult> {
        if (!Number.isInteger(confidence) || confidence < 0 || confidence > ListFormatConstants.MAX_CONFIDENCE) {
            throw new Error(`confidence must be a whole number from 0 to ${ListFormatConstants.MAX_CONFIDENCE}`);
        }

        const channels = BlocklistFileParser.readBlocklistFile(listText).channels;
        const listedIds = new Set(channels.map((entry) => entry.id));
        const channelIdsByUsername = new Map<string, string | null>();
        for (const entry of channels) {
            if (entry.usrn !== undefined) channelIdsByUsername.set(entry.usrn.toLowerCase(), entry.id);
        }

        const reportLines: string[] = [];
        let addedCount = 0;
        let alreadyListedCount = 0;
        let failedCount = 0;
        let lookupsDone = 0;
        const report = (reportLine: string): void => {
            reportLines.push(reportLine);
            onReport(reportLine);
        };
        for (const [lineIndex, rawLine] of inputText.split(/\r?\n/u).entries()) {
            const inputLine = ChannelReferenceParser.readInputLines(rawLine)[0];
            if (inputLine === undefined) continue;

            const channelReference = ChannelReferenceParser.parseChannelReference(inputLine);
            if (channelReference === null || (inputType === ChannelInputType.ID ? channelReference.channelId === null : channelReference.username === null)) {
                failedCount++;
                report(`${inputLine}: not a ${inputType === ChannelInputType.ID ? "channel ID (UC…) or channel link" : "@username or youtube.com/@username link"}`);
                continue;
            }

            const usernameKey = channelReference.username?.toLowerCase() ?? "";
            let channelId = channelReference.channelId ?? channelIdsByUsername.get(usernameKey);
            if (channelId === undefined && channelReference.username !== null) {
                if (lookupsDone > 0) await new Promise((resolve) => setTimeout(resolve, this.lookupDelayMillisec));
                lookupsDone++;
                try {
                    channelId = await this.channelUsernameResolver.resolveUsername(channelReference.username);
                } catch (error) {
                    failedCount++;
                    report(`${inputLine}: lookup failed, ${error instanceof Error ? error.message : String(error)}`);
                    continue;
                }
                channelIdsByUsername.set(usernameKey, channelId);
            }

            if (channelId === null || channelId === undefined) {
                failedCount++;
                report(`${inputLine}: no channel found`);
                onInputLineDone(lineIndex);
                continue;
            }

            if (listedIds.has(channelId)) {
                alreadyListedCount++;
                report(`${inputLine === channelId ? channelId : `${inputLine} (${channelId})`} ${DevToolConstants.ALREADY_LISTED_TEXT}`);
                onInputLineDone(lineIndex);
                continue;
            }
            const addedEntry: BlocklistEntry = { id: channelId, usrn: channelReference.username ?? undefined, conf: confidence };
            listedIds.add(channelId);
            addedCount++;
            report(`${inputLine}: added ${channelId} with confidence ${confidence}`);
            onEntryLineAdded(BlocklistFileFormatter.formatEntryLine(addedEntry));
            onInputLineDone(lineIndex);
        }
        const batchResult: BatchAddResult = { reportLines, addedCount, alreadyListedCount, failedCount };
        return batchResult;
    }
}

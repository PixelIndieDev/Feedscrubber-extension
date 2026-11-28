import { ListFormatConstants } from "../constants/ListFormatConstants";
import type { BlocklistEntry } from "../structs/BlocklistEntryStruct";
import type { BlocklistFile } from "../structs/BlocklistFileStruct";
import type { ParsedBlocklist } from "../structs/ParsedBlocklistStruct";

export class BlocklistFileParser {
    static readBlocklistFile(listText: string): BlocklistFile {
        let listFile: unknown;
        try {
            listFile = JSON.parse(listText);
        } catch (error) {
            throw new Error(`list file is not valid JSON: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
        }
        if (typeof listFile !== "object" || listFile === null || Array.isArray(listFile)) {
            throw new Error("list file must be a JSON object");
        }

        const fileFields = listFile as Record<string, unknown>;
        if (fileFields.schema !== ListFormatConstants.SCHEMA_VERSION) throw new Error(`schema must be ${ListFormatConstants.SCHEMA_VERSION}`);

        const generatedAt = fileFields.generatedAt;
        if (generatedAt !== undefined && (typeof generatedAt !== "string" || Number.isNaN(Date.parse(generatedAt)))) {
            throw new Error("generatedAt must be an ISO time");
        }

        const channels = fileFields.channels;
        if (!Array.isArray(channels)) throw new Error("channels must be an array");
        if (channels.length > ListFormatConstants.MAX_CHANNEL_COUNT) throw new Error(`channels has ${channels.length} entries, at most ${ListFormatConstants.MAX_CHANNEL_COUNT} are allowed`);

        for (let index = 0; index < channels.length; index++) {
            const entry: unknown = channels[index];
            if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
                throw new Error(`channels[${index}] must be an object`);
            }

            const entryFields = entry as Record<string, unknown>;
            if (typeof entryFields.id !== "string" || !ListFormatConstants.CHANNEL_ID_PATTERN.test(entryFields.id)) {
                throw new Error(`channels[${index}].id is not a channel ID (UC followed by 22 characters)`);
            }

            const confidence = entryFields.conf;
            if (typeof confidence !== "number" || !Number.isInteger(confidence) || confidence < 0 || confidence > ListFormatConstants.MAX_CONFIDENCE) {
                throw new Error(`channels[${index}].conf is not an integer 0 to ${ListFormatConstants.MAX_CONFIDENCE}`);
            }

            if (typeof entryFields.src !== "string" || !ListFormatConstants.ENTRY_SOURCES.has(entryFields.src)) {
                throw new Error(`channels[${index}].src must be "man" or "auto"`);
            }

            const username = entryFields.usrn;
            if (username !== undefined && (typeof username !== "string" || !ListFormatConstants.USERNAME_PATTERN.test(username) || [...username].length > ListFormatConstants.MAX_USERNAME_LENGTH)) {
                throw new Error(`channels[${index}].usrn must start with @, have no spaces or slashes and be at most ${ListFormatConstants.MAX_USERNAME_LENGTH} characters`);
            }
        }
        const blocklistFile: BlocklistFile = { generatedAt: generatedAt ?? null, channels: channels as BlocklistEntry[] };
        return blocklistFile;
    }

    static parseBlocklistText(listText: string): ParsedBlocklist {
        const blocklistFile = BlocklistFileParser.readBlocklistFile(listText);
        const channels = blocklistFile.channels;
        const usernameOwnerIndexes = new Map<string, number>();
        let alreadySorted = true;
        for (const [index, entry] of channels.entries()) {
            if (alreadySorted && index > 0 && !((channels[index - 1]?.id ?? "") < entry.id)) {
                alreadySorted = false;
            }
            if (entry.usrn === undefined) continue;

            const usernameKey = entry.usrn.toLowerCase();
            const ownerIndex = usernameOwnerIndexes.get(usernameKey);
            if (ownerIndex !== undefined) {
                throw new Error(`channels[${ownerIndex}] and channels[${index}] have the same username ${entry.usrn}`);
            }
            usernameOwnerIndexes.set(usernameKey, index);
        }

        const channelIdsByUsername: Record<string, string> = {};
        for (const [usernameKey, ownerIndex] of usernameOwnerIndexes) {
            channelIdsByUsername[usernameKey] = channels[ownerIndex]?.id ?? "";
        }

        let sortedIds = "";
        let confidences = "";
        if (alreadySorted) {
            for (const entry of channels) {
                sortedIds += entry.id;
                confidences += String.fromCharCode(entry.conf);
            }
        } else {
            const sortOrder = new Uint32Array(channels.length);
            for (let index = 0; index < sortOrder.length; index++) {
                sortOrder[index] = index;
            }
            sortOrder.sort((left, right) => {
                const leftId = channels[left]?.id ?? "";
                const rightId = channels[right]?.id ?? "";
                if (leftId === rightId) return 0;
                return leftId < rightId ? -1 : 1;
            });

            let previousIndex = -1;
            for (const index of sortOrder) {
                const entry = channels[index];
                if (entry === undefined) continue;

                if (previousIndex !== -1 && channels[previousIndex]?.id === entry.id) {
                    throw new Error(`channels[${previousIndex}] and channels[${index}] have the same id ${entry.id}`);
                }
                sortedIds += entry.id;
                confidences += String.fromCharCode(entry.conf);
                previousIndex = index;
            }
        }
        const parsedBlocklist: ParsedBlocklist = { channelIds: sortedIds, confidences, channelCount: channels.length, generatedAt: blocklistFile.generatedAt, channelIdsByUsername };
        return parsedBlocklist;
    }
}

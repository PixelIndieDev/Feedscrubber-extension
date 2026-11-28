import { ListFormatConstants } from "../constants/ListFormatConstants";
import type { ChannelReference } from "../structs/ChannelReferenceStruct";

export class ChannelReferenceParser {
    static readInputLines(inputText: string): string[] {
        const inputLines: string[] = [];
        for (const line of inputText.split(/\r?\n/u)) {
            const trimmedLine = line.trim();
            if (trimmedLine !== "" && !trimmedLine.startsWith("#")) {
                inputLines.push(trimmedLine);
            }
        }
        return inputLines;
    }

    static parseChannelReference(input: string): ChannelReference | null {
        const trimmedInput = input.trim();
        const urlMatch = /^(?:https?:\/\/)?(?:www\.|music\.)?youtube\.com\/(?:channel\/(UC[0-9A-Za-z_-]{22})|@([^/?#\s]+))(?:[/?#].*)?$/.exec(trimmedInput);
        const channelId = ListFormatConstants.CHANNEL_ID_PATTERN.test(trimmedInput) ? trimmedInput : urlMatch?.[1];
        if (channelId !== undefined) {
            const idReference: ChannelReference = { channelId, username: null };
            return idReference;
        }

        let username = urlMatch?.[2] ?? /^@?([^/?#\s@]+)$/.exec(trimmedInput)?.[1];
        if (username === undefined) return null;
        try {
            username = decodeURIComponent(username);
        } catch {
            return null;
        }
        const usernameReference: ChannelReference = { channelId: null, username: `@${username}` };
        return usernameReference;
    }
}

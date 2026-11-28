import { ListFormatConstants } from "../constants/ListFormatConstants";
import type { BlocklistEntry } from "../structs/BlocklistEntryStruct";
import type { BlocklistFile } from "../structs/BlocklistFileStruct";
import type { FileByteWrite } from "../structs/FileByteWriteStruct";

import type { DevChannelAddition } from "../structs/DevChannelAdditionStruct";

export class BlocklistFileFormatter {
    static formatBlocklistFile(blocklistFile: BlocklistFile, devAdditions: Readonly<Record<string, DevChannelAddition>>, generatedAt: string): string {
        const entryLines: string[] = [];
        const writtenIds = new Set<string>();
        for (const entry of blocklistFile.channels) {
            const devAddition = devAdditions[entry.id];
            if (devAddition === undefined) {
                entryLines.push(BlocklistFileFormatter.formatEntryLine(entry));
            } else {
                const overriddenEntry: BlocklistEntry = { id: entry.id, usrn: entry.usrn ?? devAddition.username ?? undefined, conf: devAddition.confidence, src: "man" };
                entryLines.push(BlocklistFileFormatter.formatEntryLine(overriddenEntry));
            }
            writtenIds.add(entry.id);
        }

        const newIds: string[] = [];
        for (const channelId in devAdditions) {
            if (!writtenIds.has(channelId)) newIds.push(channelId);
        }
        newIds.sort((left, right) => (devAdditions[left]?.addedAt ?? 0) - (devAdditions[right]?.addedAt ?? 0));
        for (const channelId of newIds) {
            const devAddition = devAdditions[channelId];
            const addedEntry: BlocklistEntry = { id: channelId, usrn: devAddition?.username ?? undefined, conf: devAddition?.confidence ?? 0, src: "man" };
            entryLines.push(BlocklistFileFormatter.formatEntryLine(addedEntry));
        }
        return `{\n  "schema": ${ListFormatConstants.SCHEMA_VERSION},\n  "generatedAt": "${generatedAt}",\n  "channels": [\n${entryLines.length === 0 ? "" : entryLines.join(",\n") + "\n"}  ]\n}\n`;
    }

    static formatAppendWrite(fileBytes: Uint8Array, entryLines: readonly string[]): FileByteWrite {
        const fileText = new TextDecoder().decode(fileBytes);
        const tailMatch = /(\S)\s*\]\s*\}\s*$/u.exec(fileText);
        if (tailMatch === null) {
            throw new Error("the list file does not end with the closing ] and } of the channels array, fix it before adding channels");
        }
        const lineBreak = fileText.includes("\r\n") ? "\r\n" : "\n";
        const appendWrite: FileByteWrite = { position: new TextEncoder().encode(fileText.slice(0, tailMatch.index + 1)).length, bytes: new TextEncoder().encode(`${tailMatch[1] === "[" ? "" : ","}${lineBreak}${entryLines.join(`,${lineBreak}`)}${lineBreak}  ]${lineBreak}}${lineBreak}`) };
        return appendWrite;
    }

    static formatGeneratedAtWrite(fileBytes: Uint8Array, generatedAt: string): FileByteWrite | null {
        const headerText = new TextDecoder().decode(fileBytes.subarray(0, 512));
        const generatedAtMatch = /("generatedAt":\s*")([^"]*)"/u.exec(headerText);
        if (generatedAtMatch?.[1] === undefined || generatedAtMatch[2]?.length !== generatedAt.length) {
            return null;
        }
        const generatedAtWrite: FileByteWrite = { position: new TextEncoder().encode(headerText.slice(0, generatedAtMatch.index + generatedAtMatch[1].length)).length, bytes: new TextEncoder().encode(generatedAt) };
        return generatedAtWrite;
    }

    static formatEntryLine(entry: BlocklistEntry): string {
        return `    {"id":"${entry.id}",${entry.usrn === undefined ? "" : `"usrn":${JSON.stringify(entry.usrn)},`}"conf":${entry.conf},"src":"${entry.src}"}`;
    }
}

import { ListFormatConstants } from "./constants/ListFormatConstants";

export class ChannelIdHashIndex {
    private readonly slotIndexes: Int32Array;
    private readonly slotMask: number;

    constructor(private readonly channelIds: string, tableText: string) {
        this.slotIndexes = new Int32Array(tableText.length / 2);
        for (let slot = 0; slot < this.slotIndexes.length; slot++) {
            this.slotIndexes[slot] = ((tableText.charCodeAt(slot * 2) << 15) | tableText.charCodeAt(slot * 2 + 1)) - 1;
        }
        this.slotMask = this.slotIndexes.length - 1;
    }

    static buildTableText(channelIds: string): string {
        const channelCount = channelIds.length / ListFormatConstants.CHANNEL_ID_LENGTH;
        if (channelCount === 0) return "";
        let slotCount = 2;
        while (slotCount < channelCount * 2) {
            slotCount *= 2;
        }

        const slotMask = slotCount - 1;
        const slotCharacters = new Uint16Array(slotCount * 2);
        for (let channelIndex = 0; channelIndex < channelCount; channelIndex++) {
            let slot = ChannelIdHashIndex.hashChannelId(channelIds, channelIndex * ListFormatConstants.CHANNEL_ID_LENGTH) & slotMask;
            while (slotCharacters[slot * 2] !== 0 || slotCharacters[slot * 2 + 1] !== 0) {
                slot = (slot + 1) & slotMask;
            }
            slotCharacters[slot * 2] = (channelIndex + 1) >>> 15;
            slotCharacters[slot * 2 + 1] = (channelIndex + 1) & 0x7fff;
        }
        return new TextDecoder("utf-16le").decode(slotCharacters);
    }

    private static hashChannelId(text: string, offset: number): number {
        let hash = 0x811c9dc5;
        for (let charIndex = 2; charIndex < ListFormatConstants.CHANNEL_ID_LENGTH; charIndex++) {
            hash = Math.imul(hash ^ text.charCodeAt(offset + charIndex), 0x01000193);
        }
        return hash >>> 0;
    }

    has(channelId: string): boolean {
        if (this.slotMask < 0 || channelId.length !== ListFormatConstants.CHANNEL_ID_LENGTH || !channelId.startsWith("UC")) {
            return false;
        }

        let slot = ChannelIdHashIndex.hashChannelId(channelId, 0) & this.slotMask;
        let channelIndex = this.slotIndexes[slot] ?? -1;
        while (channelIndex !== -1) {
            const offset = channelIndex * ListFormatConstants.CHANNEL_ID_LENGTH;
            let charIndex = 2;
            while (charIndex < ListFormatConstants.CHANNEL_ID_LENGTH && this.channelIds.charCodeAt(offset + charIndex) === channelId.charCodeAt(charIndex)) {
                charIndex++;
            }
            if (charIndex === ListFormatConstants.CHANNEL_ID_LENGTH) return true;
            slot = (slot + 1) & this.slotMask;
            channelIndex = this.slotIndexes[slot] ?? -1;
        }
        return false;
    }
}

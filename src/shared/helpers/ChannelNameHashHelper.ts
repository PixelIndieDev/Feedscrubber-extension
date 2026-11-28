import { SubsConstants } from "../constants/SubsConstants";

export class ChannelNameHashHelper {
    static hashName(channelName: string): string {
        const normalizedName = channelName.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
        let hash = 0x811c9dc5;
        for (let index = 0; index < normalizedName.length; index++) {
            hash ^= normalizedName.charCodeAt(index);
            hash = Math.imul(hash, 0x01000193);
        }
        return (hash >>> 0).toString(16).padStart(SubsConstants.NAME_HASH_LENGTH, "0");
    }

    static topicArtistName(channelName: string): string | null {
        const suffix = SubsConstants.TOPIC_SUFFIX;
        return channelName.length > suffix.length && channelName.endsWith(suffix) ? channelName.slice(0, -suffix.length) : null;
    }
}

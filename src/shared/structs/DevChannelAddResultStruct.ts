import type { ChannelReference } from "./ChannelReferenceStruct";

export interface DevChannelAddResult extends ChannelReference {
    readonly lookedUpOnYT: boolean;
    readonly linkedChannelId: string | null;
    readonly error: string | null;
    readonly alreadyListed: boolean;
}

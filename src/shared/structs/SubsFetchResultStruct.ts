import type { SubscribedChannel } from "./SubscribedChannelStruct";

export interface SubsFetchResult {
    readonly channels: readonly SubscribedChannel[];
    readonly pageFailed: boolean;
}

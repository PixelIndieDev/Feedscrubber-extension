import type { SubsSaving } from "../../content/isolated/SubsSaving";
import { SubsResponseParser } from "../../content/main-world/helpers/SubsResponseParser";
import { SubsScope } from "../../shared/enums/SubsScopeEnum";
import { IdentityKeyHelper } from "../../shared/helpers/IdentityKeyHelper";
import { SubsPageParser } from "../../shared/helpers/SubsPageParser";

export class SubsPageSync {
    constructor(private readonly subscriptionSaving: SubsSaving) {
        
    }

    async syncForIdentity(identityKey: string): Promise<number | null> {
        const response = await fetch("https://www.youtube.com/feed/channels", { credentials: "include" }).catch(() => null);
        if (response === null || !response.ok || (response.url !== "" && new URL(response.url).hostname !== "www.youtube.com")) {
            return null;
        }

        const subscriptionPage = SubsPageParser.parsePage(await response.text().catch(() => ""));
        if (subscriptionPage === null || await IdentityKeyHelper.hashDatasyncId(subscriptionPage.datasyncId) !== identityKey) {
            return null;
        }

        const channels = SubsResponseParser.readSubscribedChannels(subscriptionPage.initialData);
        if (SubsResponseParser.readContinuationToken(subscriptionPage.initialData) === null) {
            await this.subscriptionSaving.replaceSubscriptions(identityKey, SubsScope.YOUTUBE, channels);
        } else {
            await this.subscriptionSaving.mergeSubscriptions(identityKey, SubsScope.YOUTUBE, channels);
        }
        return channels.length;
    }
}

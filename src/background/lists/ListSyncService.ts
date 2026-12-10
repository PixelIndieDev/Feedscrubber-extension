import type { ActiveListBuilder } from "./ActiveListBuilder";
import type { ManualAdditionSaving } from "../manual/ManualAdditionSaving";
import { ChannelIdHashIndex } from "../../shared/ChannelIdHashIndex";
import type { StorageAccessor } from "../../platform/StorageAccessor";
import { StorageKeyConstants } from "../../shared/constants/StorageKeyConstants";
import { ListSyncOutcome } from "../../shared/enums/ListSyncOutcomeEnum";
import { BlocklistFileParser } from "../../shared/helpers/BlocklistFileParser";
import type { SettingsSaving } from "../../shared/settings/SettingsSaving";
import type { ListMeta } from "../../shared/structs/ListMetaStruct";
import type { ParsedBlocklist } from "../../shared/structs/ParsedBlocklistStruct";

export class ListSyncService {
    private runningSync: Promise<ListSyncOutcome> | null = null;

    constructor(private readonly listUrl: string, private readonly storage: StorageAccessor, private readonly activeListBuilder: ActiveListBuilder, private readonly settingsSaving: SettingsSaving, private readonly manualAdditionSaving: ManualAdditionSaving, private readonly readExtraListValues: (parsedBlocklist: ParsedBlocklist) => Record<string, unknown> = () => ({})) {
        
    }

    syncList(): Promise<ListSyncOutcome> {
        if (this.runningSync === null) {
            this.runningSync = this.runSync().finally(() => {
                this.runningSync = null;
            });
        }
        return this.runningSync;
    }

    async loadListMeta(): Promise<ListMeta> {
        const neverSyncedMeta: ListMeta = { etag: null, hash: null, channelCount: 0, generatedAt: null, syncedAt: null, attemptedAt: null, lastError: null, retryCount: 0 };
        return ((await this.storage.getValues([StorageKeyConstants.LIST_META]))[StorageKeyConstants.LIST_META] as ListMeta | undefined) ?? neverSyncedMeta;
    }

    private async runSync(): Promise<ListSyncOutcome> {
        const previousMeta: ListMeta = { ...await this.loadListMeta(), attemptedAt: Date.now() };
        try {
            const requestHeaders = new Headers();
            if (previousMeta.etag !== null) requestHeaders.set("If-None-Match", previousMeta.etag);

            const response = await fetch(this.listUrl, { headers: requestHeaders, cache: "no-store" });
            if (response.status === 304) {
                const notModifiedMeta: ListMeta = { ...previousMeta, syncedAt: Date.now(), lastError: null, retryCount: 0 };
                await this.storage.setValues({ [StorageKeyConstants.LIST_META]: notModifiedMeta });
                return ListSyncOutcome.UNCHANGED;
            }

            if (!response.ok) {
                throw new Error(`list download failed with status ${response.status}`);
            }

            const listText = await response.text();
            let hash = "";
            for (const byte of new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(listText)))) {
                hash += byte.toString(16).padStart(2, "0");
            }

            if (hash === previousMeta.hash) {
                const sameContentMeta: ListMeta = { ...previousMeta, etag: response.headers.get("ETag"), syncedAt: Date.now(), lastError: null, retryCount: 0 };
                await this.storage.setValues({ [StorageKeyConstants.LIST_META]: sameContentMeta });
                return ListSyncOutcome.UNCHANGED;
            }
            const parsedBlocklist = BlocklistFileParser.parseBlocklistText(listText);
            const listTableText = ChannelIdHashIndex.buildTableText(parsedBlocklist.channelIds);
            const syncedMeta: ListMeta = { ...previousMeta, etag: response.headers.get("ETag"), hash, channelCount: parsedBlocklist.channelCount, generatedAt: parsedBlocklist.generatedAt, syncedAt: Date.now(), lastError: null, retryCount: 0 };
            await this.storage.setValues({ ...this.readExtraListValues(parsedBlocklist), [StorageKeyConstants.LIST_CHANNEL_IDS]: parsedBlocklist.channelIds, [StorageKeyConstants.LIST_CHANNEL_TABLE]: listTableText, [StorageKeyConstants.LIST_CONFIDENCES]: parsedBlocklist.confidences, [StorageKeyConstants.LIST_META]: syncedMeta });
            await this.manualAdditionSaving.markListedAdditions(new ChannelIdHashIndex(parsedBlocklist.channelIds, listTableText));
            await this.activeListBuilder.buildActiveList((await this.settingsSaving.loadSettings()).mode);
            return ListSyncOutcome.UPDATED;
        } catch (error) {
            const failedMeta: ListMeta = { ...previousMeta, lastError: error instanceof Error ? error.message : String(error), retryCount: previousMeta.retryCount + 1 };
            await this.storage.setValues({ [StorageKeyConstants.LIST_META]: failedMeta });
            return ListSyncOutcome.FAILED;
        }
    }
}

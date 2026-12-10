import type { PermissionsAccessor } from "../../platform/PermissionsAccessor";
import type { RuntimeAccessor } from "../../platform/RuntimeAccessor";
import type { StorageAccessor } from "../../platform/StorageAccessor";
import { ManualAdditionConstants } from "../constants/ManualAdditionConstants";
import { AsyncFailureHelper } from "../helpers/AsyncFailureHelper";
import type { ExtensionRequest } from "../structs/ExtensionRequestStruct";
import { SettingsSaving } from "./SettingsSaving";

export class ManualSharingSwitch {
    private usesDataCollectionConsent = false;

    constructor(private readonly storage: StorageAccessor, private readonly runtime: RuntimeAccessor, private readonly permissions: PermissionsAccessor, private readonly shareCheckbox: HTMLInputElement, private readonly shareOptions: HTMLElement) {
        
    }

    async start(): Promise<void> {
        if (__FEEDSCR_ADDITIONS_URL__ === "") return;
        this.usesDataCollectionConsent = await this.permissions.usesDataCollectionConsent();
        this.shareCheckbox.checked = (await new SettingsSaving(this.storage).loadSettings()).shareManualAdditions && await this.permissions.mayCollectData(ManualAdditionConstants.DATA_COLLECTION_TYPE);
        this.shareCheckbox.addEventListener("change", () => AsyncFailureHelper.runSafely(this.changeSharing(this.shareCheckbox.checked), "changeSharing"));
        this.shareOptions.hidden = false;
    }

    private async changeSharing(shareManualAdditions: boolean): Promise<void> {
        if (this.usesDataCollectionConsent && shareManualAdditions && !await this.permissions.requestDataCollection(ManualAdditionConstants.DATA_COLLECTION_TYPE)) {
            this.shareCheckbox.checked = false;
            return;
        }
        if (this.usesDataCollectionConsent && !shareManualAdditions) await this.permissions.removeDataCollection(ManualAdditionConstants.DATA_COLLECTION_TYPE);
        const shareRequest: ExtensionRequest = { type: "settings.setShareManualAdditions", shareManualAdditions };
        await this.runtime.sendToServiceWorker(shareRequest);
    }
}

import type { ExtensionSettings } from "./structs/ExtensionSettingsStruct";
import type { StorageAccessor } from "../../platform/StorageAccessor";
import { ListFormatConstants } from "../constants/ListFormatConstants";
import { StorageKeyConstants } from "../constants/StorageKeyConstants";
import type { StrictnessMode } from "../enums/StrictnessModeEnum";

export class SettingsSaving {
    private updateChain: Promise<void> = Promise.resolve();

    constructor(private readonly storage: StorageAccessor) {
        
    }

    static isStrictnessMode(candidate: unknown): candidate is StrictnessMode {
        return typeof candidate === "number" && candidate in ListFormatConstants.MIN_CONFIDENCE_BY_MODE;
    }

    async loadSettings(): Promise<ExtensionSettings> {
        const storedSettings = (await this.storage.getValues([StorageKeyConstants.SETTINGS]))[StorageKeyConstants.SETTINGS] as Partial<ExtensionSettings> | undefined;
        const settings: ExtensionSettings = { mode: SettingsSaving.isStrictnessMode(storedSettings?.mode) ? storedSettings.mode : ListFormatConstants.DEFAULT_MODE, feedbackEnabled: storedSettings?.feedbackEnabled === true, shareManualAdditions: storedSettings?.shareManualAdditions === true, aiDetectionEnabled: storedSettings?.aiDetectionEnabled !== false, autoBlockDetected: storedSettings?.autoBlockDetected !== false };
        return settings;
    }

    updateSettings(change: Partial<ExtensionSettings>): Promise<void> {
        const update = this.updateChain.catch(() => undefined).then(async () => {
            const settings: ExtensionSettings = { ...await this.loadSettings(), ...change };
            await this.storage.setValues({ [StorageKeyConstants.SETTINGS]: settings });
        });
        this.updateChain = update;
        return update;
    }
}

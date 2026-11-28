import type { RuntimeAccessor } from "../../platform/RuntimeAccessor";
import type { StorageAccessor } from "../../platform/StorageAccessor";
import type { TabsAccessor } from "../../platform/TabsAccessor";
import { StorageKeyConstants } from "../../shared/constants/StorageKeyConstants";

export class PlayerQuestionController {
    constructor(private readonly storage: StorageAccessor, private readonly tabs: TabsAccessor, private readonly runtime: RuntimeAccessor) {
        
    }

    async showPlayerQuestionOnce(): Promise<void> {
        if ((await this.storage.getValues([StorageKeyConstants.ONBOARDING]))[StorageKeyConstants.ONBOARDING] !== undefined) {
            return;
        }
        await this.storage.setValues({ [StorageKeyConstants.ONBOARDING]: true });
        await this.tabs.openTab(this.runtime.packagedFileUrl("player-question.html"));
    }
}

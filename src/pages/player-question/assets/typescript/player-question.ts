import { PermissionsAccessor } from "../../../../platform/PermissionsAccessor";
import { RuntimeAccessor } from "../../../../platform/RuntimeAccessor";
import { StorageAccessor } from "../../../../platform/StorageAccessor";
import { TabsAccessor } from "../../../../platform/TabsAccessor";
import { AsyncFailureHelper } from "../../../../shared/helpers/AsyncFailureHelper";
import { PageTextHelper } from "../../../../shared/helpers/PageTextHelper";
import { ManualSharingSwitch } from "../../../../shared/settings/ManualSharingSwitch";
import { SettingsSaving } from "../../../../shared/settings/SettingsSaving";
import type { ExtensionRequest } from "../../../../shared/structs/ExtensionRequestStruct";

async function renderFeedbackOption(): Promise<void> {
    const feedbackCheckbox = document.getElementById("feedback-enabled") as HTMLInputElement;
    feedbackCheckbox.checked = (await new SettingsSaving(new StorageAccessor()).loadSettings()).feedbackEnabled;
    feedbackCheckbox.addEventListener("change", () => {
        const setFeedbackRequest: ExtensionRequest = { type: "settings.setFeedback", feedbackEnabled: feedbackCheckbox.checked };
        AsyncFailureHelper.runSafely(new RuntimeAccessor().sendToServiceWorker(setFeedbackRequest), "sendToServiceWorker");
    });
}

PageTextHelper.fillPageTexts(PageTextHelper.pickTexts(navigator.languages));
AsyncFailureHelper.runSafely(renderFeedbackOption(), "renderFeedbackOption");
AsyncFailureHelper.runSafely(new ManualSharingSwitch(new StorageAccessor(), new RuntimeAccessor(), new PermissionsAccessor(), document.getElementById("share-enabled") as HTMLInputElement, document.getElementById("share-options") as HTMLElement).start(), "startSharingSwitch");
document.getElementById("player-question-close")?.addEventListener("click", () => AsyncFailureHelper.runSafely(new TabsAccessor().closeCurrentTab(), "closeCurrentTab"));

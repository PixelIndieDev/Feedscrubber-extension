import { PermissionsAccessor } from "../../../../platform/PermissionsAccessor";
import { RuntimeAccessor } from "../../../../platform/RuntimeAccessor";
import { StorageAccessor } from "../../../../platform/StorageAccessor";
import { TabsAccessor } from "../../../../platform/TabsAccessor";
import { AsyncFailureHelper } from "../../../../shared/helpers/AsyncFailureHelper";
import { PageTextHelper } from "../../../../shared/helpers/PageTextHelper";
import { ManualSharingSwitch } from "../../../../shared/settings/ManualSharingSwitch";
import { SettingsSaving } from "../../../../shared/settings/SettingsSaving";
import type { ExtensionRequest } from "../../../../shared/structs/ExtensionRequestStruct";

const storage = new StorageAccessor();
const runtime = new RuntimeAccessor();

async function renderFeedbackOption(): Promise<void> {
    const feedbackCheckbox = document.getElementById("feedback-enabled") as HTMLInputElement;
    feedbackCheckbox.checked = (await new SettingsSaving(storage).loadSettings()).feedbackEnabled;
    feedbackCheckbox.addEventListener("change", () => {
        const setFeedbackRequest: ExtensionRequest = { type: "settings.setFeedback", feedbackEnabled: feedbackCheckbox.checked };
        AsyncFailureHelper.runSafely(runtime.sendToServiceWorker(setFeedbackRequest), "sendToServiceWorker");
    });
}

const pageTexts = PageTextHelper.pickTexts(navigator.languages);
PageTextHelper.fillPageTexts(pageTexts);
const privacyPolicyLink = document.getElementById("privacy-policy-link") as HTMLAnchorElement;
privacyPolicyLink.href = new URL(pageTexts.PRIVACY_POLICY_FILE, privacyPolicyLink.href).href;
AsyncFailureHelper.runSafely(renderFeedbackOption(), "renderFeedbackOption");
AsyncFailureHelper.runSafely(new ManualSharingSwitch(storage, runtime, new PermissionsAccessor(), document.getElementById("share-enabled") as HTMLInputElement, document.getElementById("share-options") as HTMLElement).start(), "startSharingSwitch");
(document.getElementById("player-question-close") as HTMLButtonElement).addEventListener("click", () => AsyncFailureHelper.runSafely(new TabsAccessor().closeCurrentTab(), "closeCurrentTab"));

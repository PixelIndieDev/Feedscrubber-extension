import { ManualAdditionSaving } from "../../../../background/manual/ManualAdditionSaving";
import type { PermissionsAccessor } from "../../../../platform/PermissionsAccessor";
import type { RuntimeAccessor } from "../../../../platform/RuntimeAccessor";
import type { StorageAccessor } from "../../../../platform/StorageAccessor";
import { StorageKeyConstants } from "../../../../shared/constants/StorageKeyConstants";
import { AsyncFailureHelper } from "../../../../shared/helpers/AsyncFailureHelper";
import { PageTextHelper } from "../../../../shared/helpers/PageTextHelper";
import { ManualSharingSwitch } from "../../../../shared/settings/ManualSharingSwitch";
import type { ExtensionRequest } from "../../../../shared/structs/ExtensionRequestStruct";
import type { ManualChannelAddition } from "../../../../shared/structs/ManualChannelAdditionStruct";

export class ManualAdditionsPanel {
    private readonly toggleButton = document.getElementById("manual-toggle") as HTMLButtonElement;
    private readonly panel = document.getElementById("manual-panel") as HTMLElement;
    private readonly searchInput = document.getElementById("manual-search") as HTMLInputElement;
    private readonly hideListedCheckbox = document.getElementById("manual-hide-listed") as HTMLInputElement;
    private readonly emptyText = document.getElementById("manual-empty") as HTMLElement;
    private readonly additionList = document.getElementById("manual-list") as HTMLUListElement;
    private readonly pageTexts = PageTextHelper.pickTexts(navigator.languages);
    private manualAdditions: Readonly<Record<string, ManualChannelAddition>> = {};

    constructor(private readonly storage: StorageAccessor, private readonly runtime: RuntimeAccessor, private readonly permissions: PermissionsAccessor) {
        
    }

    start(): void {
        this.searchInput.placeholder = this.pageTexts.MANUAL_SEARCH_PLACEHOLDER;
        this.toggleButton.addEventListener("click", () => this.showPanel(true));
        (document.getElementById("manual-back") as HTMLButtonElement).addEventListener("click", () => this.showPanel(false));
        this.searchInput.addEventListener("input", () => this.renderList());
        this.hideListedCheckbox.addEventListener("change", () => this.renderList());
        this.storage.addChangeListener((changedKeys) => {
            if (changedKeys.includes(StorageKeyConstants.MANUAL_ADDITIONS)) AsyncFailureHelper.runSafely(this.reloadAdditions(), "reloadAdditions");
        });
        AsyncFailureHelper.runSafely(this.reloadAdditions(), "reloadAdditions");
        AsyncFailureHelper.runSafely(new ManualSharingSwitch(this.storage, this.runtime, this.permissions, document.getElementById("share-enabled") as HTMLInputElement, document.getElementById("share-options") as HTMLElement).start(), "startSharingSwitch");
    }

    private showPanel(show: boolean): void {
        const bodyStyle = getComputedStyle(document.body);
        document.body.style.height = show ? `${Math.min(Number.parseFloat(bodyStyle.height), window.innerHeight - Number.parseFloat(bodyStyle.paddingTop) - Number.parseFloat(bodyStyle.paddingBottom))}px` : "";
        this.panel.hidden = !show;
        document.body.classList.toggle("manual-open", show);
        this.toggleButton.setAttribute("aria-expanded", String(show));
        if (show) {
            this.searchInput.focus();
        } else {
            this.toggleButton.focus();
        }
    }

    private async reloadAdditions(): Promise<void> {
        this.manualAdditions = await ManualAdditionSaving.readManualAdditions(this.storage);
        this.toggleButton.textContent = this.pageTexts.MANUAL_TOGGLE(Object.keys(this.manualAdditions).length);
        this.renderList();
    }

    private renderList(): void {
        const searchText = this.searchInput.value.trim().toLowerCase();
        const shownIds: string[] = [];
        for (const [channelId, manualAddition] of Object.entries(this.manualAdditions)) {
            if (this.hideListedCheckbox.checked && manualAddition.listed) {
                continue;
            }
            if (searchText === "" || channelId.toLowerCase().includes(searchText) || manualAddition.name.toLowerCase().includes(searchText)) {
                shownIds.push(channelId);
            }
        }
        
        shownIds.sort((leftId, rightId) => (this.manualAdditions[rightId]?.addedAt ?? 0) - (this.manualAdditions[leftId]?.addedAt ?? 0));
        const listItems: HTMLLIElement[] = [];
        for (const channelId of shownIds) {
            const manualAddition = this.manualAdditions[channelId];
            if (manualAddition === undefined) continue;
            const channelName = manualAddition.name === "" ? this.pageTexts.MANUAL_UNNAMED : manualAddition.name;
            const nameText = document.createElement("span");
            nameText.className = "manual-name";
            nameText.textContent = channelName;
            const idText = document.createElement("span");
            idText.className = "manual-id";
            idText.textContent = channelId;
            const channelText = document.createElement("span");
            channelText.className = "manual-channel";
            channelText.append(nameText, idText);
            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.textContent = this.pageTexts.MANUAL_REMOVE;
            removeButton.setAttribute("aria-label", this.pageTexts.MANUAL_REMOVE_LABEL(channelName));
            removeButton.addEventListener("click", () => {
                removeButton.disabled = true;
                const removeRequest: ExtensionRequest = { type: "manualAddition.remove", channelId };
                AsyncFailureHelper.runSafely(this.runtime.sendToServiceWorker(removeRequest), "sendToServiceWorker");
            });
            const listItem = document.createElement("li");

            if (manualAddition.listed) {
                listItem.className = "listed";
                listItem.title = this.pageTexts.MANUAL_LISTED;
            }
            listItem.append(channelText, removeButton);
            listItems.push(listItem);
        }
        this.additionList.replaceChildren(...listItems);
        this.emptyText.hidden = listItems.length > 0;
        this.emptyText.textContent = Object.keys(this.manualAdditions).length === 0 ? this.pageTexts.MANUAL_EMPTY : this.pageTexts.MANUAL_NO_MATCH;
    }
}

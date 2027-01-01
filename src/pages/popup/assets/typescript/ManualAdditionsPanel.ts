import { ManualAdditionSaving } from "../../../../background/manual/ManualAdditionSaving";
import type { PermissionsAccessor } from "../../../../platform/PermissionsAccessor";
import type { RuntimeAccessor } from "../../../../platform/RuntimeAccessor";
import type { StorageAccessor } from "../../../../platform/StorageAccessor";
import { ManualAdditionConstants } from "../../../../shared/constants/ManualAdditionConstants";
import { StorageKeyConstants } from "../../../../shared/constants/StorageKeyConstants";
import { AsyncFailureHelper } from "../../../../shared/helpers/AsyncFailureHelper";
import { ManualSharingSwitch } from "../../../../shared/settings/ManualSharingSwitch";
import type { PageTextConstants } from "../../../../shared/constants/PageTextConstants";
import type { ExtensionRequest } from "../../../../shared/structs/ExtensionRequestStruct";
import type { ManualChannelAddition } from "../../../../shared/structs/ManualChannelAdditionStruct";

export class ManualAdditionsPanel {
    private readonly toggleButton = document.getElementById("manual-toggle") as HTMLButtonElement;
    private readonly panel = document.getElementById("manual-panel") as HTMLElement;
    private readonly searchInput = document.getElementById("manual-search") as HTMLInputElement;
    private readonly hideListedCheckbox = document.getElementById("manual-hide-listed") as HTMLInputElement;
    private readonly countText = document.getElementById("manual-count") as HTMLElement;
    private readonly emptyText = document.getElementById("manual-empty") as HTMLElement;
    private readonly additionList = document.getElementById("manual-list") as HTMLUListElement;
    private manualAdditions: Readonly<Record<string, ManualChannelAddition>> = {};
    private autoAdditions: Readonly<Record<string, ManualChannelAddition>> = {};

    constructor(private readonly storage: StorageAccessor, private readonly runtime: RuntimeAccessor, private readonly permissions: PermissionsAccessor, private readonly pageTexts: typeof PageTextConstants) {
        
    }

    start(): void {
        this.searchInput.placeholder = this.pageTexts.MANUAL_SEARCH_PLACEHOLDER;
        this.toggleButton.addEventListener("click", () => this.showPanel(true));
        (document.getElementById("manual-back") as HTMLButtonElement).addEventListener("click", () => this.showPanel(false));
        this.searchInput.addEventListener("input", () => this.renderList());
        this.hideListedCheckbox.addEventListener("change", () => this.renderList());
        this.storage.addChangeListener((changedKeys) => {
            if (changedKeys.includes(StorageKeyConstants.MANUAL_ADDITIONS) || changedKeys.includes(StorageKeyConstants.AUTO_ADDITIONS)) {
                AsyncFailureHelper.runSafely(this.reloadAdditions(), "reloadAdditions");
            }
        });
        AsyncFailureHelper.runSafely(this.reloadAdditions(), "reloadAdditions");
        AsyncFailureHelper.runSafely(new ManualSharingSwitch(this.storage, this.runtime, this.permissions, document.getElementById("share-enabled") as HTMLInputElement, document.getElementById("share-options") as HTMLElement).start().then(() => this.fitPanelHeight()), "startSharingSwitch");
    }

    private fitPanelHeight(): void {
        const mainHeight = document.body.getBoundingClientRect().height;
        document.body.style.height = `${mainHeight}px`;
        document.body.classList.add("manual-open");
        this.panel.hidden = false;
        const panelSide = this.panel.querySelector(".manual-side") as HTMLElement;
        const missingHeight = panelSide.scrollHeight - panelSide.clientHeight;
        this.panel.hidden = true;
        document.body.classList.remove("manual-open");
        document.body.style.height = "";

        if (missingHeight > 0) document.body.style.minHeight = `${mainHeight + missingHeight}px`;
    }

    private showPanel(show: boolean): void {
        document.body.style.height = show ? `${document.body.getBoundingClientRect().height}px` : "";
        this.panel.hidden = !show;
        document.body.classList.toggle("manual-open", show);
        document.body.classList.toggle("manual-closed", !show);
        this.toggleButton.setAttribute("aria-expanded", String(show));
        if (show) {
            this.searchInput.focus();
        } else {
            this.toggleButton.focus();
        }
    }

    private async reloadAdditions(): Promise<void> {
        this.manualAdditions = await ManualAdditionSaving.readAdditions(this.storage, StorageKeyConstants.MANUAL_ADDITIONS);
        this.autoAdditions = await ManualAdditionSaving.readAdditions(this.storage, StorageKeyConstants.AUTO_ADDITIONS);
        const manualCount = Object.keys(this.manualAdditions).length;
        this.countText.textContent = this.pageTexts.MANUAL_COUNT(manualCount, ManualAdditionConstants.MAX_MANUAL_ADDITIONS);
        this.toggleButton.textContent = this.pageTexts.MANUAL_TOGGLE(manualCount + Object.keys(this.autoAdditions).length);
        this.renderList();
    }

    private renderList(): void {
        const searchText = this.searchInput.value.trim().toLowerCase();
        const shownAdditions: [string, ManualChannelAddition, boolean][] = [];
        for (const [channelId, manualAddition] of [...Object.entries(this.manualAdditions), ...Object.entries(this.autoAdditions)]) {
            const isAutomatic = this.manualAdditions[channelId] !== manualAddition;
            if (isAutomatic && this.manualAdditions[channelId] !== undefined) {
                continue;
            }
            if (this.hideListedCheckbox.checked && manualAddition.listed) {
                continue;
            }
            if (searchText === "" || channelId.toLowerCase().includes(searchText) || manualAddition.name.toLowerCase().includes(searchText)) {
                shownAdditions.push([channelId, manualAddition, isAutomatic]);
            }
        }
        
        shownAdditions.sort((leftAddition, rightAddition) => rightAddition[1].addedAt - leftAddition[1].addedAt);
        const listItems: HTMLLIElement[] = [];
        for (const [channelId, manualAddition, isAutomatic] of shownAdditions) {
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

            if (isAutomatic) {
                const automaticText = document.createElement("span");
                automaticText.className = "manual-automatic";
                automaticText.textContent = this.pageTexts.MANUAL_AUTOMATIC(manualAddition.foundInMode === undefined ? null : this.pageTexts.MODE_NAMES[manualAddition.foundInMode]);
                channelText.append(automaticText);
            }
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
        this.emptyText.textContent = Object.keys(this.manualAdditions).length + Object.keys(this.autoAdditions).length === 0 ? this.pageTexts.MANUAL_EMPTY : this.pageTexts.MANUAL_NO_MATCH;
    }
}

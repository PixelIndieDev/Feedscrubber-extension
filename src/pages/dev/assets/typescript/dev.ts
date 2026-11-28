import type { FeedbackPauserState } from "../../../../background/feedback/structs/FeedbackPauserStateStruct";
import { AlarmsAccessor } from "../../../../platform/AlarmsAccessor";
import { RuntimeAccessor } from "../../../../platform/RuntimeAccessor";
import { StorageAccessor } from "../../../../platform/StorageAccessor";
import { FeedbackConstants } from "../../../../shared/constants/FeedbackConstants";
import { ListFormatConstants } from "../../../../shared/constants/ListFormatConstants";
import { FeedbackType } from "../../../../shared/enums/FeedbackTypeEnum";
import { BlocklistFileFormatter } from "../../../../shared/helpers/BlocklistFileFormatter";
import { BlocklistFileParser } from "../../../../shared/helpers/BlocklistFileParser";
import { ChannelReferenceParser } from "../../../../shared/helpers/ChannelReferenceParser";
import { SettingsSaving } from "../../../../shared/settings/SettingsSaving";
import type { ExtensionRequest } from "../../../../shared/structs/ExtensionRequestStruct";
import type { FeedbackAction } from "../../../../shared/structs/FeedbackActionStruct";
import { AsyncFailureHelper } from "../../../../shared/helpers/AsyncFailureHelper";

import { DevToolConstants } from "../../../../shared/constants/DevToolConstants";
import type { DevChannelAddResult } from "../../../../shared/structs/DevChannelAddResultStruct";
import type { DevChannelAddition } from "../../../../shared/structs/DevChannelAdditionStruct";

const storage = new StorageAccessor();
const runtime = new RuntimeAccessor();
const channelInput = document.getElementById("channel-input") as HTMLInputElement;
const confidenceInput = document.getElementById("confidence-input") as HTMLInputElement;
const addButton = document.getElementById("add-button") as HTMLButtonElement;
const addStatus = document.getElementById("add-status") as HTMLElement;
const exportStatus = document.getElementById("export-status") as HTMLElement;

async function loadDevAdditions(): Promise<Record<string, DevChannelAddition>> {
    return ((await storage.getValues([DevToolConstants.DEV_ADDITIONS_KEY]))[DevToolConstants.DEV_ADDITIONS_KEY] as Record<string, DevChannelAddition> | undefined) ?? {};
}

async function renderDevAdditions(): Promise<void> {
    const devAdditions = await loadDevAdditions();
    const rows: HTMLTableRowElement[] = [];
    for (const channelId of Object.keys(devAdditions).sort()) {
        const devAddition = devAdditions[channelId];
        if (devAddition === undefined) continue;

        const row = document.createElement("tr");
        for (const cellText of [devAddition.username ?? "", channelId, String(devAddition.confidence), new Date(devAddition.addedAt).toLocaleString()]) {
            const cell = document.createElement("td");
            cell.textContent = cellText;
            row.append(cell);
        }
        row.children[1]?.classList.add("channel-id");
        const removeButton = document.createElement("button");
        removeButton.textContent = "Remove";
        removeButton.addEventListener("click", () => {
            const removeRequest: ExtensionRequest = { type: "dev.removeChannel", channelId };
            AsyncFailureHelper.runSafely(runtime.sendToServiceWorker(removeRequest), "sendToServiceWorker");
        });
        const buttonCell = document.createElement("td");
        buttonCell.append(removeButton);
        row.append(buttonCell);
        rows.push(row);
    }
    (document.getElementById("additions-body") as HTMLElement).replaceChildren(...rows);
    (document.getElementById("additions-table") as HTMLElement).hidden = rows.length === 0;
    (document.getElementById("additions-empty") as HTMLElement).hidden = rows.length > 0;
}

(document.getElementById("add-form") as HTMLFormElement).addEventListener("submit", async (event) => {
    event.preventDefault();
    addButton.disabled = true;
    addStatus.className = "";
    addStatus.textContent = "Adding...";
    const addRequest: ExtensionRequest = { type: "dev.addChannel", input: channelInput.value, confidence: Number(confidenceInput.value) };
    const addResult = await runtime.sendToServiceWorker(addRequest).catch(() => null) as DevChannelAddResult | null;
    if (addResult === null || addResult.error !== null) {
        addStatus.className = "error";
        addStatus.textContent = addResult?.error ?? "the service worker did not answer";
    } else if (addResult.alreadyListed && addResult.linkedChannelId === null) {
        addStatus.textContent = `${addResult.username === null ? addResult.channelId : `${addResult.username} (${addResult.channelId})`} ${DevToolConstants.ALREADY_LISTED_TEXT}.`;
        channelInput.value = "";
    } else {
        addStatus.textContent = `Added ${addResult.username === null ? addResult.channelId : `${addResult.username} (${addResult.channelId})`} with confidence ${confidenceInput.value}${addResult.lookedUpOnYT ? ", looked up on YouTube" : ", no lookup needed"}${addResult.linkedChannelId === null ? "" : `. Also added its main channel ${addResult.linkedChannelId}, which YouTube Music links to this artist`}.`;
        channelInput.value = "";
    }
    addButton.disabled = false;
});

(document.getElementById("batch-form") as HTMLFormElement).addEventListener("submit", async (event) => {
    event.preventDefault();
    const batchButton = document.getElementById("batch-button") as HTMLButtonElement;
    const batchReport = document.getElementById("batch-report") as HTMLElement;
    const inputLines = ChannelReferenceParser.readInputLines((document.getElementById("batch-input") as HTMLTextAreaElement).value);
    const confidence = Number((document.getElementById("batch-confidence") as HTMLInputElement).value);
    batchButton.disabled = true;
    batchReport.replaceChildren();
    let addedCount = 0;
    let listedCount = 0;
    let failedCount = 0;
    for (const [lineIndex, inputLine] of inputLines.entries()) {
        batchButton.textContent = `Adding ${lineIndex + 1} of ${inputLines.length}...`;
        const addRequest: ExtensionRequest = { type: "dev.addChannel", input: inputLine, confidence };
        const addResult = await runtime.sendToServiceWorker(addRequest).catch(() => null) as DevChannelAddResult | null;
        const reportItem = document.createElement("li");

        if (addResult === null || addResult.error !== null) {
            failedCount++;
            reportItem.className = "error";
            reportItem.textContent = `${inputLine}: ${addResult?.error ?? "the service worker did not answer"}`;
        } else if (addResult.alreadyListed && addResult.linkedChannelId === null) {
            listedCount++;
            reportItem.textContent = `${inputLine === addResult.channelId ? inputLine : `${inputLine} (${addResult.channelId})`} ${DevToolConstants.ALREADY_LISTED_TEXT}`;
        } else {
            addedCount++;
            reportItem.textContent = `${inputLine}: added ${addResult.channelId}${addResult.linkedChannelId === null ? "" : ` and its main channel ${addResult.linkedChannelId}`}`;
        }
        batchReport.append(reportItem);

        if (addResult?.lookedUpOnYT === true && lineIndex < inputLines.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, DevToolConstants.BATCH_LOOKUP_DELAY_MILLISEC));
        }
    }
    batchButton.textContent = "Add all";
    batchButton.disabled = false;
    (document.getElementById("batch-status") as HTMLElement).textContent = `${addedCount} added, ${listedCount} already in the blocklist, ${failedCount} failed.`;
});

(document.getElementById("export-button") as HTMLButtonElement).addEventListener("click", async () => {
    let exportText: string;
    try {
        const response = await fetch(__FEEDSCR_LIST_URL__ === "" ? runtime.packagedFileUrl(ListFormatConstants.PACKAGED_LIST_FILE_NAME) : __FEEDSCR_LIST_URL__, { cache: "no-store" });
        if (!response.ok) {
            throw new Error(`list download failed with status ${response.status}`);
        }
        exportText = BlocklistFileFormatter.formatBlocklistFile(BlocklistFileParser.readBlocklistFile(await response.text()), await loadDevAdditions(), new Date().toISOString().replace(/\.\d+Z$/, "Z"));
    } catch (error) {
        exportStatus.className = "error";
        exportStatus.textContent = error instanceof Error ? error.message : String(error);
        return;
    }
    const downloadLink = document.createElement("a");
    downloadLink.href = URL.createObjectURL(new Blob([exportText], { type: "application/json" }));
    downloadLink.download = "blocklist.json";
    downloadLink.click();
    URL.revokeObjectURL(downloadLink.href);
    exportStatus.className = "";
    exportStatus.textContent = `Exported ${exportText.split('{"id":').length - 1} channels.`;
});

async function renderFeedbackInfo(): Promise<void> {
    const storedValues = await storage.getValues([FeedbackConstants.QUEUE, FeedbackConstants.PAUSER]);
    const queue = (storedValues[FeedbackConstants.QUEUE] as FeedbackAction[] | undefined) ?? [];
    const pauserState = storedValues[FeedbackConstants.PAUSER] as FeedbackPauserState | undefined;
    const nextSendAt = await new AlarmsAccessor().scheduledTime(FeedbackConstants.SEND_ALARM_NAME);
    let channelActions = 0;
    for (const action of queue) {
        if (action.type === FeedbackType.DONT_RECOMMEND_CHANNEL) channelActions++;
    }
    (document.getElementById("feedback-info") as HTMLElement).textContent = `${__FEEDSCR_LIVE_FEEDBACK__ ? "LIVE" : "Dry run"}, feedback ${(await new SettingsSaving(storage).loadSettings()).feedbackEnabled ? "on" : "off (turn it on in the popup)"}. Queue: ${queue.length} (${channelActions} "Don't recommend channel", ${queue.length - channelActions} "Not interested"). Next send: ${nextSendAt === null ? "none scheduled" : new Date(nextSendAt).toLocaleTimeString()}. Pauser: ${pauserState !== undefined && pauserState.pausedUntil > Date.now() ? `paused until ${new Date(pauserState.pausedUntil).toLocaleString()} (${pauserState.reason})` : `closed, ${pauserState?.consecutiveFailures ?? 0} failures in a row`}.`;
}

(document.getElementById("send-next-button") as HTMLButtonElement).addEventListener("click", async () => {
    const sendNextRequest: ExtensionRequest = { type: "dev.sendNextFeedback" };
    (document.getElementById("send-next-status") as HTMLElement).textContent = String(await runtime.sendToServiceWorker(sendNextRequest).catch(() => "the service worker did not answer"));
    await renderFeedbackInfo();
});

storage.addChangeListener((changedKeys) => {
    if (changedKeys.includes(DevToolConstants.DEV_ADDITIONS_KEY)) AsyncFailureHelper.runSafely(renderDevAdditions(), "renderDevAdditions");

    if (changedKeys.includes(FeedbackConstants.QUEUE) || changedKeys.includes(FeedbackConstants.PAUSER)) {
        AsyncFailureHelper.runSafely(renderFeedbackInfo(), "renderFeedbackInfo");
    }
});
confidenceInput.value = String(DevToolConstants.DEFAULT_MANUAL_CONFIDENCE);
(document.getElementById("batch-confidence") as HTMLInputElement).value = String(DevToolConstants.DEFAULT_MANUAL_CONFIDENCE);
AsyncFailureHelper.runSafely(renderDevAdditions(), "renderDevAdditions");
AsyncFailureHelper.runSafely(renderFeedbackInfo(), "renderFeedbackInfo");

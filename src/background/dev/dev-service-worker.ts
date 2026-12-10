import { BackgroundServices } from "../BackgroundServices";
import { StorageAccessor } from "../../platform/StorageAccessor";

import { ChannelUsernameResolver } from "./ChannelUsernameResolver";
import { DevChannelSaving } from "./DevChannelSaving";

const backgroundServices = new BackgroundServices(() => DevChannelSaving.readDevAdditions(new StorageAccessor()), (parsedBlocklist) => DevChannelSaving.listUsernameValues(parsedBlocklist));
backgroundServices.start();
const devChannelSaving = new DevChannelSaving(backgroundServices.storage, new ChannelUsernameResolver(), backgroundServices.activeListBuilder, backgroundServices.settingsSaving);
backgroundServices.runtime.addMessageListener((message) => {
    const requestFields = typeof message === "object" && message !== null ? message as Record<string, unknown> : {};
    if (requestFields.type === "dev.sendNextFeedback") return backgroundServices.feedbackScheduler.sendNextNow();
    if (requestFields.type === "dev.shareManualAdditions") return backgroundServices.manualAdditionSharer.shareWaitingAdditions(true);

    if (requestFields.type === "dev.addChannel" && typeof requestFields.input === "string" && typeof requestFields.confidence === "number") {
        return devChannelSaving.addChannel(requestFields.input, requestFields.confidence);
    }

    if (requestFields.type === "dev.removeChannel" && typeof requestFields.channelId === "string") {
        return devChannelSaving.removeChannel(requestFields.channelId);
    }
    return undefined;
});

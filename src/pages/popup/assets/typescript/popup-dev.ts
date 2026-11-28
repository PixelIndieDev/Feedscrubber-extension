import { RuntimeAccessor } from "../../../../platform/RuntimeAccessor";
import { StorageAccessor } from "../../../../platform/StorageAccessor";
import { TabsAccessor } from "../../../../platform/TabsAccessor";
import { ListFormatConstants } from "../../../../shared/constants/ListFormatConstants";
import { AsyncFailureHelper } from "../../../../shared/helpers/AsyncFailureHelper";

import { DevToolConstants } from "../../../../shared/constants/DevToolConstants";

const devArea = document.createElement("div");
devArea.id = "dev-area";
const devSource = document.createElement("p");
devSource.className = "dev";
devSource.textContent = `List source: ${__FEEDSCR_LIST_URL__ === "" ? `packaged ${ListFormatConstants.PACKAGED_LIST_FILE_NAME}` : __FEEDSCR_LIST_URL__}`;
const devToolsButton = document.createElement("button");
devToolsButton.textContent = "Dev tools";
devToolsButton.addEventListener("click", () => AsyncFailureHelper.runSafely(new TabsAccessor().openTab(new RuntimeAccessor().packagedFileUrl("dev.html")), "openTab"));
devArea.append(devSource, devToolsButton);
document.body.append(devArea);
AsyncFailureHelper.runSafely(new StorageAccessor().getValues([DevToolConstants.DEV_ADDITIONS_KEY]).then((storedValues) => {
    devSource.textContent += `, ${Object.keys(storedValues[DevToolConstants.DEV_ADDITIONS_KEY] ?? {}).length} dev additions`;
}), "getValues");

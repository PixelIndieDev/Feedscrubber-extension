import { JsonPathHelper } from "./helpers/JsonPathHelper";
import { ManualAdditionConstants } from "../../shared/constants/ManualAdditionConstants";

export class MenuRowIconLabeler {
    listen(): void {
        document.addEventListener(ManualAdditionConstants.MENU_ROW_LABEL_EVENT, (event) => {
            if (!(event.target instanceof Element)) return;
            for (const menuRow of event.target.children) {
                const rowData = (menuRow as { data?: unknown }).data;
                const iconType = JsonPathHelper.readPath(rowData, ["icon", "iconType"]) ?? JsonPathHelper.readPath(rowData, ["defaultIcon", "iconType"]);
                if (typeof iconType === "string" && ManualAdditionConstants.MENU_ROW_ICON_PATTERN.test(iconType) && menuRow.getAttribute(ManualAdditionConstants.MENU_ROW_ICON_ATTRIBUTE) !== iconType) {
                    menuRow.setAttribute(ManualAdditionConstants.MENU_ROW_ICON_ATTRIBUTE, iconType);
                }
            }
        }, { capture: true });
    }
}

import { ManualAdditionConstants } from "../../shared/constants/ManualAdditionConstants";

export class MenuDropdownRefitter {
    listen(): void {
        document.addEventListener(ManualAdditionConstants.MENU_REFIT_EVENT, (event) => {
            const menuDropdown = event.target instanceof Element ? event.target.closest(ManualAdditionConstants.MENU_DROPDOWN_SELECTOR) as { refit?: unknown } | null : null;
            if (typeof menuDropdown?.refit === "function") {
                menuDropdown.refit();
            }
        }, { capture: true });
    }
}

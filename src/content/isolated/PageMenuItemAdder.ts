import type { MenuTargetReader } from "./MenuTargetReader";
import { SurfaceSelectors } from "./SurfaceSelectors";
import { ManualAdditionConstants } from "../../shared/constants/ManualAdditionConstants";
import { ManualAdditionOutcome } from "../../shared/enums/ManualAdditionOutcomeEnum";
import { AsyncFailureHelper } from "../../shared/helpers/AsyncFailureHelper";
import { PageTextHelper } from "../../shared/helpers/PageTextHelper";
import type { MenuChannelTarget } from "../../shared/structs/MenuChannelTargetStruct";

export class PageMenuItemAdder {
    constructor(private readonly menuTargetReader: MenuTargetReader, private readonly requestBlock: (target: MenuChannelTarget) => Promise<unknown>, private readonly onBlockedMenuClosed: () => void) {
        
    }

    listen(): void {
        const itemStyle = document.createElement("style");
        itemStyle.textContent = `[${ManualAdditionConstants.PAGE_MENU_ITEM_ATTRIBUTE}]{cursor:pointer}`;
        document.documentElement.append(itemStyle);
    }

    createItem(menuList: Element, openerTarget: MenuChannelTarget | null): HTMLElement | null {
        if (openerTarget === null && this.menuTargetReader.readMenuTarget(menuList) === null) return null;

        if (menuList.matches(SurfaceSelectors.MUSIC_MENU_LIST_SELECTOR)) {
            return this.createPopupItem(menuList, menuList.querySelector(SurfaceSelectors.MUSIC_MENU_ITEM_SELECTOR), SurfaceSelectors.MUSIC_MENU_ICON_SELECTOR, SurfaceSelectors.MUSIC_MENU_TEXT_SELECTOR, ManualAdditionConstants.MUSIC_ICON_SIZE_PX, "div", openerTarget);
        }

        if (menuList.matches(SurfaceSelectors.DESKTOP_POPUP_LIST_SELECTOR)) {
            return this.createPopupItem(menuList, menuList.querySelector(SurfaceSelectors.DESKTOP_POPUP_ITEM_SELECTOR), SurfaceSelectors.DESKTOP_POPUP_ICON_SELECTOR, SurfaceSelectors.DESKTOP_POPUP_TEXT_SELECTOR, ManualAdditionConstants.POPUP_ICON_SIZE_PX, "tp-yt-paper-item", openerTarget);
        }
        return menuList.matches(SurfaceSelectors.SHEET_LIST_MENU_SELECTOR) && menuList.querySelector(SurfaceSelectors.SHEET_LIST_ITEM_SELECTOR) !== null ? this.createSheetItem(menuList, openerTarget) : this.createButtonItem(menuList, openerTarget);
    }

    private createPopupItem(menuList: Element, sampleItem: Element | null, iconSelector: string, textSelector: string, iconSize: number, itemTagName: string, openerTarget: MenuChannelTarget | null): HTMLElement {
        const menuItem = PageMenuItemAdder.createElement(itemTagName, sampleItem?.getAttribute("class") ?? "", []);
        menuItem.classList.remove(ManualAdditionConstants.POPUP_SELECTED_CLASS);
        menuItem.setAttribute("role", "menuitem");
        menuItem.tabIndex = -1;
        const icon = PageMenuItemAdder.createIcon("", iconSize);
        const label = PageMenuItemAdder.createElement("span", "", []);
        PageMenuItemAdder.copyStyles(sampleItem, menuItem, ManualAdditionConstants.MENU_HOST_STYLES);
        PageMenuItemAdder.copyStyles(sampleItem?.querySelector(iconSelector) ?? null, icon, ManualAdditionConstants.MENU_ICON_STYLES);
        PageMenuItemAdder.copyStyles(sampleItem?.querySelector(textSelector) ?? null, label, ManualAdditionConstants.MENU_TEXT_STYLES);
        menuItem.style.display = "flex";
        menuItem.style.alignItems = "center";
        label.style.flex = "1 1 auto";
        label.style.minWidth = "0";
        menuItem.append(icon, label);
        this.prepareItem(menuList, menuItem, label, openerTarget);
        return menuItem;
    }

    private createSheetItem(sheetList: Element, openerTarget: MenuChannelTarget | null): HTMLElement {
        const sampleItem = sheetList.querySelector(SurfaceSelectors.SHEET_LIST_ITEM_SELECTOR);
        const sampleClass = (partSelector: string, defaultClass: string): string => sampleItem?.querySelector(partSelector)?.getAttribute("class") ?? defaultClass;
        const label = PageMenuItemAdder.createElement("span", sampleClass(".ytListItemViewModelTitle", "ytAttributedStringHost ytListItemViewModelTitle ytAttributedStringWhiteSpacePreWrap"), []);
        const textButton = PageMenuItemAdder.createElement("button", sampleClass(".ytListItemViewModelTextWrapper", "ytButtonOrAnchorHost ytButtonOrAnchorButton ytListItemViewModelButtonOrAnchor ytListItemViewModelTextWrapper"), [PageMenuItemAdder.createElement("div", "", [PageMenuItemAdder.createElement("div", sampleClass(".ytListItemViewModelTitleWrapper", "ytListItemViewModelTitleWrapper"), [label])])]);
        textButton.setAttribute("role", "menuitem");
        const iconContainer = PageMenuItemAdder.createElement("div", sampleClass(".ytListItemViewModelImageContainer", "ytListItemViewModelImageContainer ytListItemViewModelLeading"), [PageMenuItemAdder.createIcon(sampleClass(".ytListItemViewModelImage", "ytListItemViewModelAccessory ytListItemViewModelImage"), ManualAdditionConstants.SHEET_ICON_SIZE_PX)]);
        const mainContainer = PageMenuItemAdder.createElement("div", sampleClass(".ytListItemViewModelMainContainer", "ytListItemViewModelMainContainer"), [iconContainer, textButton]);
        const layoutWrapper = PageMenuItemAdder.createElement("div", sampleClass(".ytListItemViewModelLayoutWrapper", ManualAdditionConstants.SHEET_LAYOUT_DEFAULT_CLASS), [mainContainer]);
        layoutWrapper.classList.remove(ManualAdditionConstants.SHEET_HOVERED_CLASS);
        const menuItem = PageMenuItemAdder.createElement("div", sampleItem?.getAttribute("class") ?? "ytListItemViewModelHost", [layoutWrapper]);
        menuItem.addEventListener("pointerenter", () => layoutWrapper.classList.add(ManualAdditionConstants.SHEET_HOVERED_CLASS));
        menuItem.addEventListener("pointerleave", () => layoutWrapper.classList.remove(ManualAdditionConstants.SHEET_HOVERED_CLASS));
        this.prepareItem(sheetList, menuItem, label, openerTarget);
        return menuItem;
    }

    private createButtonItem(buttonList: Element, openerTarget: MenuChannelTarget | null): HTMLElement {
        const label = PageMenuItemAdder.createElement("span", "ytAttributedStringHost", []);
        label.setAttribute("role", "text");
        const menuButton = PageMenuItemAdder.createElement("button", "menu-item-button", [PageMenuItemAdder.createElement("c3-icon", "", [PageMenuItemAdder.createIcon("yt-icon-shape ytSpecIconShapeHost", ManualAdditionConstants.SHEET_ICON_SIZE_PX)]), label]);
        const menuItem = PageMenuItemAdder.createElement("ytm-menu-item", "", [menuButton]);
        this.prepareItem(buttonList, menuItem, label, openerTarget);
        return menuItem;
    }

    private static closeMenu(menuList: Element): void {
        const mobileSheet = menuList.closest(SurfaceSelectors.MOBILE_SHEET_SELECTOR);
        const closeButton = menuList.parentElement?.querySelector<HTMLElement>(SurfaceSelectors.MUSIC_MENU_CLOSE_SELECTOR) ?? mobileSheet?.querySelector<HTMLElement>(SurfaceSelectors.MOBILE_SHEET_CLOSE_SELECTOR) ?? mobileSheet?.querySelector<HTMLElement>(SurfaceSelectors.MOBILE_SCRIM_CLOSE_SELECTOR) ?? null;
        if (closeButton !== null) {
            closeButton.click();
            return;
        }
        menuList.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", keyCode: ManualAdditionConstants.ESCAPE_KEY_CODE, bubbles: true, cancelable: true, composed: true }));
        requestAnimationFrame(() => {
            if (__FEEDSCR_DEV__ && menuList.getClientRects().length > 0) {
                console.debug("[feedscr] the menu did not close after Escape");
            }
        });
    }

    private static whenMenuGone(menuList: Element, onGone: () => void, framesLeft: number): void {
        if (framesLeft > 0 && menuList.isConnected && menuList.getClientRects().length > 0) {
            requestAnimationFrame(() => PageMenuItemAdder.whenMenuGone(menuList, onGone, framesLeft - 1));
            return;
        }
        setTimeout(onGone, ManualAdditionConstants.AFTER_MENU_CLOSE_DELAY_MILLISEC);
    }

    private prepareItem(menuList: Element, menuItem: HTMLElement, label: HTMLElement, openerTarget: MenuChannelTarget | null): void {
        menuItem.setAttribute(ManualAdditionConstants.PAGE_MENU_ITEM_ATTRIBUTE, "");
        const pageTexts = PageTextHelper.pickTexts([document.documentElement.lang]);
        label.textContent = pageTexts.PAGE_MENU_BLOCK_CHANNEL;
        let blockSent = false;
        const sendBlock = (): void => {
            const target = openerTarget ?? this.menuTargetReader.readMenuTarget(menuList);
            if (target === null || blockSent) {
                return;
            }
            blockSent = true;
            AsyncFailureHelper.runSafely(this.requestBlock(target).then((outcome) => {
                if (__FEEDSCR_DEV__) console.debug(`[feedscr] menu block of ${target.channelId}: ${String(outcome)}`);
                if (outcome === ManualAdditionOutcome.ADDED) {
                    label.textContent = pageTexts.PAGE_MENU_BLOCKED;
                    PageMenuItemAdder.closeMenu(menuList);
                    PageMenuItemAdder.whenMenuGone(menuList, this.onBlockedMenuClosed, ManualAdditionConstants.MENU_CLOSE_WATCH_FRAMES);
                } else if (outcome === ManualAdditionOutcome.ALREADY_ADDED) {
                    label.textContent = pageTexts.PAGE_MENU_ALREADY_ADDED;
                } else if (outcome === ManualAdditionOutcome.ADDITIONS_FULL) {
                    label.textContent = pageTexts.PAGE_MENU_ADDITIONS_FULL;
                } else {
                    blockSent = false;
                }
            }), "requestBlock");
        };
        let pressX = Number.NaN;
        let pressY = Number.NaN;
        menuItem.addEventListener("pointerdown", (event) => {
            pressX = event.clientX;
            pressY = event.clientY;
        });
        menuItem.addEventListener("pointerup", (event) => {
            if (Math.hypot(event.clientX - pressX, event.clientY - pressY) <= ManualAdditionConstants.PAGE_MENU_TAP_SLOP_PX) sendBlock();
        });
        menuItem.addEventListener("click", (event) => {
            event.stopPropagation();
            sendBlock();
        });

    }

    private static copyStyles(sampleElement: Element | null, targetElement: HTMLElement, styleNames: readonly string[]): void {
        if (sampleElement === null) return;
        const sampleStyle = getComputedStyle(sampleElement);
        for (const styleName of styleNames) targetElement.style.setProperty(styleName, sampleStyle.getPropertyValue(styleName));
    }

    private static createElement(tagName: string, className: string, children: readonly Element[]): HTMLElement {
        const element = document.createElement(tagName);
        if (className !== "") element.className = className;
        element.append(...children);
        return element;
    }

    private static createIcon(className: string, size: number): HTMLElement {
        const svg = document.createElementNS(ManualAdditionConstants.SVG_NAMESPACE, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", String(size));
        svg.setAttribute("height", String(size));
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "2");
        svg.setAttribute("aria-hidden", "true");
        const circle = document.createElementNS(ManualAdditionConstants.SVG_NAMESPACE, "circle");
        circle.setAttribute("cx", "12");
        circle.setAttribute("cy", "12");
        circle.setAttribute("r", "9");
        const line = document.createElementNS(ManualAdditionConstants.SVG_NAMESPACE, "line");
        line.setAttribute("x1", "5.6");
        line.setAttribute("y1", "5.6");
        line.setAttribute("x2", "18.4");
        line.setAttribute("y2", "18.4");
        svg.append(circle, line);
        const icon = PageMenuItemAdder.createElement("span", className, [svg]);
        icon.style.width = `${size}px`;
        icon.style.height = `${size}px`;
        icon.style.display = "inline-flex";
        return icon;
    }
}

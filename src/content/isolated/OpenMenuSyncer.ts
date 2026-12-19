import type { MenuTargetReader } from "./MenuTargetReader";
import type { PageMenuItemAdder } from "./PageMenuItemAdder";
import { SurfaceSelectors } from "./SurfaceSelectors";
import type { MenuListState } from "./structs/MenuListStateStruct";
import { ManualAdditionConstants } from "../../shared/constants/ManualAdditionConstants";
import type { MenuChannelTarget } from "../../shared/structs/MenuChannelTargetStruct";

export class OpenMenuSyncer {
    private readonly listStates = new Map<Element, MenuListState>();
    private readonly observedContainers = new WeakSet<Element>();
    private watchFramesLeft = 0;
    private clickNumber = 0;
    private openerTargetClickNumber = -1;
    private openerTarget: MenuChannelTarget | null = null;

    constructor(private readonly menuTargetReader: MenuTargetReader, private readonly pageMenuItemAdder: PageMenuItemAdder) {
        
    }

    listen(): void {
        for (const eventName of ManualAdditionConstants.MENU_OPENER_EVENTS) {
            document.addEventListener(eventName, (event) => {
                if (!(event.target instanceof Element) || event.target.closest(SurfaceSelectors.PAGE_MENU_CONTAINER_SELECTOR) !== null) return;
                this.clickNumber++;
                const watching = this.watchFramesLeft > 0;
                this.watchFramesLeft = ManualAdditionConstants.PAGE_MENU_WATCH_FRAMES;
                if (!watching) {
                    requestAnimationFrame(() => this.watchOpenMenus());
                }
            }, { capture: true, passive: true });
        }
    }

    private watchOpenMenus(): void {
        for (const menuList of this.listStates.keys()) {
            if (!menuList.isConnected) this.listStates.delete(menuList);
        }

        for (const menuContainer of document.querySelectorAll(SurfaceSelectors.PAGE_MENU_CONTAINER_SELECTOR)) {
            if (this.observedContainers.has(menuContainer)) continue;
            this.observedContainers.add(menuContainer);
            new MutationObserver(() => {
                for (const menuList of menuContainer.querySelectorAll(SurfaceSelectors.OPEN_MENU_LIST_SELECTOR)) {
                    this.syncMenuList(menuList);
                }
            }).observe(menuContainer, { childList: true, subtree: true, attributes: true });
        }
        for (const menuList of document.querySelectorAll(SurfaceSelectors.OPEN_MENU_LIST_SELECTOR)) this.syncMenuList(menuList);
        this.watchFramesLeft--;
        if (this.watchFramesLeft > 0) {
            requestAnimationFrame(() => this.watchOpenMenus());
        }
    }

    private readOpenerTarget(): MenuChannelTarget | null {
        if (this.openerTargetClickNumber !== this.clickNumber) {
            this.openerTarget = this.menuTargetReader.readTarget();
            this.openerTargetClickNumber = this.clickNumber;
        }
        return this.openerTarget;
    }

    private syncMenuList(menuList: Element): void {
        let listState = this.listStates.get(menuList);
        if (listState === undefined && this.watchFramesLeft === 0) return;

        if (menuList.getClientRects().length === 0 || menuList.querySelector(SurfaceSelectors.OPEN_MENU_ROW_SELECTOR) === null) {
            if (listState !== undefined && listState.menuItem !== null) {
                listState.menuItem.remove();
                listState.menuItem = null;
            }
            return;
        }

        if (listState === undefined) {
            listState = { menuItem: null, clickNumber: -1, anchorWaitOver: false };
            this.listStates.set(menuList, listState);
        }
        const listClickNumber = this.watchFramesLeft > 0 ? this.clickNumber : listState.clickNumber;
        if (listState.menuItem !== null && listState.clickNumber !== listClickNumber) {
            listState.menuItem.remove();
            listState.menuItem = null;
        }
        if (listState.menuItem === null) {
            listState.clickNumber = listClickNumber;
            listState.anchorWaitOver = false;
            const createdItem = this.pageMenuItemAdder.createItem(menuList, listClickNumber === this.clickNumber ? this.readOpenerTarget() : null);
            listState.menuItem = createdItem;
            if (createdItem === null) return;
            
            const waitingState = listState;
            setTimeout(() => {
                if (waitingState.menuItem !== createdItem) return;
                waitingState.anchorWaitOver = true;
                this.syncMenuList(menuList);
            }, ManualAdditionConstants.MENU_ANCHOR_WAIT_MILLISEC);
        }

        const menuItem = listState.menuItem;
        if (menuItem === null) return;

        menuList.dispatchEvent(new Event(ManualAdditionConstants.MENU_ROW_LABEL_EVENT));
        let feedbackRow: Element | null = null;
        let removeFromQueueRow: Element | null = null;
        for (const menuRow of menuList.children) {
            if (menuRow.matches(SurfaceSelectors.MENU_FEEDBACK_ROW_SELECTOR) || menuRow.querySelector(SurfaceSelectors.MENU_FEEDBACK_ICON_SELECTOR) !== null) {
                feedbackRow = menuRow;
            } else if (menuRow.matches(SurfaceSelectors.MUSIC_REMOVE_FROM_QUEUE_ROW_SELECTOR)) {
                removeFromQueueRow = menuRow;
            }
        }
        const anchorRow = feedbackRow ?? removeFromQueueRow;
        if (anchorRow === null ? menuList.firstElementChild === menuItem : anchorRow.nextElementSibling === menuItem) {
            return;
        }

        if (anchorRow === null && menuItem.parentElement !== menuList && !listState.anchorWaitOver) {
            let rowIconsDrawn = true;
            for (const menuRow of menuList.children) {
                if (!menuRow.hasAttribute(ManualAdditionConstants.MENU_ROW_ICON_ATTRIBUTE) && menuRow.querySelector("svg path") === null) {
                    rowIconsDrawn = false;
                    break;
                }
            }
            if (!rowIconsDrawn) return;
        }

        if (anchorRow === null) {
            menuList.prepend(menuItem);
        } else {
            anchorRow.after(menuItem);
        }
        menuList.dispatchEvent(new Event(ManualAdditionConstants.MENU_REFIT_EVENT));
        window.dispatchEvent(new Event("resize"));
    }
}

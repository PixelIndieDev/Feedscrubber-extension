import type { DomItemIdResolver } from "./DomItemIdResolver";
import { SurfaceSelectors } from "./SurfaceSelectors";
import type { FindingsService } from "./FindingsService";

export class DomBlocker {
    private readonly evaluatedSignatures = new WeakMap<Element, string>();
    private readonly pendingRoots = new Set<Element>();
    private fullPassPending = false;
    private frameScheduled = false;
    private lastLocation = "";

    constructor(private readonly findingsService: FindingsService, private readonly itemIdResolver: DomItemIdResolver) {
        
    }

    start(): void {
        const style = document.createElement("style");
        style.textContent = `[${SurfaceSelectors.HIDDEN_ATTRIBUTE}]{display:none!important}`;
        document.documentElement.append(style);
        new MutationObserver((mutations) => this.collectChangedRoots(mutations)).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
    }

    scheduleFullPass(): void {
        this.fullPassPending = true;
        this.scheduleFrame();
    }

    private collectChangedRoots(mutations: MutationRecord[]): void {
        for (const mutation of mutations) {
            if (mutation.type === "attributes") {
                const changedRoot = mutation.target instanceof Element ? mutation.target.closest(SurfaceSelectors.BLOCKABLE_ROOT_SELECTOR) : null;
                if (changedRoot !== null) this.pendingRoots.add(changedRoot);
                continue;
            }

            for (const addedNode of mutation.addedNodes) {
                if (!(addedNode instanceof Element)) continue;

                const enclosingRoot = addedNode.closest(SurfaceSelectors.BLOCKABLE_ROOT_SELECTOR);
                if (enclosingRoot !== null) this.pendingRoots.add(enclosingRoot);
                for (const innerRoot of addedNode.querySelectorAll(SurfaceSelectors.BLOCKABLE_ROOT_SELECTOR)) {
                    this.pendingRoots.add(innerRoot);
                }
            }
        }
        if (this.pendingRoots.size > 0) this.scheduleFrame();
    }

    private scheduleFrame(): void {
        if (this.frameScheduled) return;
        this.frameScheduled = true;
        requestAnimationFrame(() => this.processPendingRoots());
    }

    private processPendingRoots(): void {
        this.frameScheduled = false;
        if (location.href !== this.lastLocation) {
            this.lastLocation = location.href;
            this.fullPassPending = true;
        }

        const pageExcluded = SurfaceSelectors.isPageExcluded(location.pathname);
        const evaluatedRoots = new Set<Element>();
        const touchedShelves = new Set<Element>();
        const force = this.fullPassPending;
        this.fullPassPending = false;
        for (const root of force ? document.querySelectorAll(SurfaceSelectors.BLOCKABLE_ROOT_SELECTOR) : this.pendingRoots) {
            let outermostRoot = root;
            for (let enclosing = root.parentElement?.closest(SurfaceSelectors.ITEM_ROOT_SELECTOR); enclosing; enclosing = enclosing.parentElement?.closest(SurfaceSelectors.ITEM_ROOT_SELECTOR)) {
                outermostRoot = enclosing;
            }

            if (evaluatedRoots.has(outermostRoot) || !outermostRoot.isConnected) {
                continue;
            }

            evaluatedRoots.add(outermostRoot);
            const itemIds = pageExcluded ? null : this.itemIdResolver.resolveItemIds(outermostRoot);
            const signature = itemIds === null ? "excluded" : `${itemIds.videoId}|${itemIds.channelIds.join(",")}`;
            if (!force && this.evaluatedSignatures.get(outermostRoot) === signature) {
                continue;
            }

            this.evaluatedSignatures.set(outermostRoot, signature);
            outermostRoot.toggleAttribute(SurfaceSelectors.HIDDEN_ATTRIBUTE, itemIds !== null && this.findingsService.isItemBlocked(itemIds));
            const shelf = outermostRoot.closest("ytd-rich-section-renderer, grid-shelf-view-model, ytmusic-carousel-shelf-renderer");
            if (shelf !== null) touchedShelves.add(shelf);
        }
        this.pendingRoots.clear();

        for (const shelf of touchedShelves) {
            let hasVisibleItem = false;
            let hasItem = false;
            for (const shelfRoot of shelf.querySelectorAll(SurfaceSelectors.ITEM_ROOT_SELECTOR)) {
                if (shelfRoot.parentElement?.closest(SurfaceSelectors.ITEM_ROOT_SELECTOR)) continue;

                hasItem = true;
                if (!shelfRoot.hasAttribute(SurfaceSelectors.HIDDEN_ATTRIBUTE)) {
                    hasVisibleItem = true;
                    break;
                }
            }
            shelf.toggleAttribute(SurfaceSelectors.HIDDEN_ATTRIBUTE, hasItem && !hasVisibleItem);
        }

        if (__FEEDSCR_DEV__ && force) {
            console.debug(`[feedscr] full pass: ${document.querySelectorAll(`[${SurfaceSelectors.HIDDEN_ATTRIBUTE}]`).length} hidden of ${evaluatedRoots.size} items`);
        }
    }
}

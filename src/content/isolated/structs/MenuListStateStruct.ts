export interface MenuListState {
    menuItem: HTMLElement | null;
    clickNumber: number;
    readonly rowObserver: MutationObserver;
}

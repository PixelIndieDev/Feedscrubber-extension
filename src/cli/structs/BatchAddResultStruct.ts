export interface BatchAddResult {
    readonly reportLines: readonly string[];
    readonly addedCount: number;
    readonly alreadyListedCount: number;
    readonly failedCount: number;
}

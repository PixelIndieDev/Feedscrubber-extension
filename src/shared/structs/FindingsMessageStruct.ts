export interface FindingsMessage {
    readonly source: string;
    readonly type: "findings";
    readonly requestId: number;
    readonly blockedItemIndexes: readonly number[];
}

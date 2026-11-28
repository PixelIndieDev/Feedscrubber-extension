export interface PageContextMessage {
    readonly source: string;
    readonly type: "page-context";
    readonly identityKey: string | null;
}

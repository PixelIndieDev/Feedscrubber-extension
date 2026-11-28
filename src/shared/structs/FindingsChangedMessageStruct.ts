export interface FindingsChangedMessage {
    readonly source: string;
    readonly type: "findings-changed";
}

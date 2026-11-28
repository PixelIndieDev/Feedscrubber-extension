import type { SubsChange } from "./SubsChangeStruct";

export interface SubsChangeMessage extends SubsChange {
    readonly source: string;
    readonly type: "subscription-change";
}

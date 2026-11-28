import type { SubsScope } from "../enums/SubsScopeEnum";

export interface SubsRequestMessage {
    readonly source: string;
    readonly type: "subscriptions-request";
    readonly scope: SubsScope;
}

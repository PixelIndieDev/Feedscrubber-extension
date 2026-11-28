import type { SubsFetchResult } from "./SubsFetchResultStruct";
import type { SubsScope } from "../enums/SubsScopeEnum";

export interface SubsResultMessage extends SubsFetchResult {
    readonly source: string;
    readonly type: "subscriptions-result";
    readonly scope: SubsScope;
    readonly identityKey: string;
}

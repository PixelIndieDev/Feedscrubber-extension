import { IdentityKeyHelper } from "../../shared/helpers/IdentityKeyHelper";

export class PageContextReader {
    readConfigValue(key: string): unknown {
        const ytcfg = (globalThis as unknown as Record<string, unknown>).ytcfg as { get?: unknown } | undefined;
        return typeof ytcfg?.get === "function" ? (ytcfg.get as (configKey: string) => unknown).call(ytcfg, key) : undefined;
    }

    readInnerTubeContext(requestHeaders: Headers): Record<string, unknown> | null {
        const innerTubeContext = this.readConfigValue("INNERTUBE_CONTEXT");
        if (typeof innerTubeContext !== "object" || innerTubeContext === null) {
            return null;
        }

        const contextFields = innerTubeContext as Record<string, unknown>;
        const delegatedSessionId = this.readConfigValue("DELEGATED_SESSION_ID");
        if (typeof delegatedSessionId !== "string" || delegatedSessionId === "" || requestHeaders.has("x-goog-pageid")) {
            return contextFields;
        }
        return { ...contextFields, user: { ...(typeof contextFields.user === "object" && contextFields.user !== null ? contextFields.user as Record<string, unknown> : {}), onBehalfOfUser: delegatedSessionId } };
    }

    async readIdentityKey(): Promise<string | null> {
        const datasyncId = this.readConfigValue("DATASYNC_ID");
        if (this.readConfigValue("LOGGED_IN") !== true || typeof datasyncId !== "string" || datasyncId === "") {
            return null;
        }
        return IdentityKeyHelper.hashDatasyncId(datasyncId);
    }
}

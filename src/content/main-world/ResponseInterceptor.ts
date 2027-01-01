import { InnerTubeFormatConstants } from "./constants/InnerTubeFormatConstants";

export class ResponseInterceptor {
    private latestHeaders: Headers | null = null;
    private resolveFirstHeaders: ((headers: Headers) => void) | null = null;
    private readonly firstHeaders = new Promise<Headers>((resolve) => {
        this.resolveFirstHeaders = resolve;
    });

    constructor(private readonly onInnerTubeResponse: (endpoint: string, responseData: unknown) => Promise<unknown>) {
        
    }

    install(): void {
        const originalFetch = globalThis.fetch;
        const onInnerTubeResponse = this.onInnerTubeResponse;
        globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
            const response = await originalFetch.call(globalThis, input, init);
            let endpoint: string | undefined;
            try {
                endpoint = (typeof input === "string" ? input : input instanceof URL ? input.href : input.url).split(InnerTubeFormatConstants.API_PATH)[1]?.split("?")[0];
                if (endpoint !== undefined) {
                    const requestHeaders = new Headers(input instanceof Request ? input.headers : undefined);
                    new Headers(init?.headers).forEach((value, name) => requestHeaders.set(name, value));
                    requestHeaders.delete("content-length");
                    requestHeaders.delete("content-encoding");
                    if (requestHeaders.has("authorization") || this.latestHeaders?.has("authorization") !== true) this.latestHeaders = requestHeaders;
                    this.resolveFirstHeaders?.(requestHeaders);
                }
            } catch {
                return response;
            }

            if (!response.ok || endpoint === undefined || !InnerTubeFormatConstants.WATCHED_ENDPOINTS.has(endpoint)) {
                return response;
            }

            const watchedEndpoint = endpoint;
            if (!InnerTubeFormatConstants.REMOVAL_ENDPOINTS.has(watchedEndpoint)) {
                response.clone().json().then((responseData: unknown) => onInnerTubeResponse(watchedEndpoint, responseData)).catch(() => undefined);
                return response;
            }

            try {
                const replacementData = await onInnerTubeResponse(watchedEndpoint, await response.clone().json());
                if (replacementData === null) return response;

                const headers = new Headers(response.headers);
                headers.delete("content-length");
                headers.delete("content-encoding");
                const replacementResponse = new Response(JSON.stringify(replacementData), { status: response.status, statusText: response.statusText, headers });
                Object.defineProperty(replacementResponse, "url", { value: response.url });
                return replacementResponse;
            } catch {
                return response;
            }
        };
    }

    latestRequestHeaders(): Promise<Headers> {
        return this.latestHeaders === null ? this.firstHeaders : Promise.resolve(this.latestHeaders);
    }
}

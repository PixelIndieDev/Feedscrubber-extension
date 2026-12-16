import type { PageContextReader } from "./PageContextReader";

export class InitialDataReader {
    constructor(private readonly pageContextReader: PageContextReader, private readonly onInitialData: (initialData: unknown) => void) {
        
    }

    readWhenReady(): void {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", () => this.readInitialData(), { once: true });
        } else {
            this.readInitialData();
        }
    }

    private readInitialData(): void {
        const pageGlobals = globalThis as unknown as Record<string, unknown>;
        if (typeof pageGlobals.ytInitialData === "object" && pageGlobals.ytInitialData !== null) {
            this.onInitialData(pageGlobals.ytInitialData);
        }

        const musicInitialData = this.pageContextReader.readConfigValue("YTMUSIC_INITIAL_DATA");
        if (!Array.isArray(musicInitialData)) return;
        for (const entry of musicInitialData as unknown[]) {
            const entryData = typeof entry === "object" && entry !== null ? (entry as Record<string, unknown>).data : undefined;
            if (typeof entryData === "object" && entryData !== null) {
                this.onInitialData(entryData);
                continue;
            }

            if (typeof entryData !== "string") continue;

            try {
                this.onInitialData(JSON.parse(entryData));
            } catch {
                continue;
            }
        }
    }
}

import type { SubsPage } from "../structs/SubsPageStruct";

export class SubsPageParser {
    static parsePage(pageText: string): SubsPage | null {
        const datasyncId = /"DATASYNC_ID":"([^"]+)"/.exec(pageText)?.[1];
        if (!/"LOGGED_IN":true/.test(pageText) || datasyncId === undefined) {
            return null;
        }

        const dataStart = pageText.indexOf("var ytInitialData = ");
        const dataEnd = dataStart < 0 ? -1 : pageText.indexOf(";</script>", dataStart);
        if (dataEnd < 0) return null;
        try {
            const subscriptionPage: SubsPage = { datasyncId, initialData: JSON.parse(pageText.slice(dataStart + "var ytInitialData = ".length, dataEnd)) };
            return subscriptionPage;
        } catch {
            return null;
        }
    }
}

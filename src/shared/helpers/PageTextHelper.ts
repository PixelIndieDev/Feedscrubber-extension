import { PageTextConstants } from "../constants/PageTextConstants";
import { PageTextDutchConstants } from "../constants/translations/PageTextDutchConstants";
import { PageTextGermanConstants } from "../constants/translations/PageTextGermanConstants";

export class PageTextHelper {
    private static readonly TEXTS_BY_LANGUAGE: ReadonlyMap<string, typeof PageTextConstants> = new Map<string, typeof PageTextConstants>([[PageTextConstants.LANGUAGE, PageTextConstants], [PageTextDutchConstants.LANGUAGE, PageTextDutchConstants], [PageTextGermanConstants.LANGUAGE, PageTextGermanConstants]]);

    static pickTexts(languageTags: readonly string[]): typeof PageTextConstants {
        for (const languageTag of languageTags) {
            const pageTexts = PageTextHelper.TEXTS_BY_LANGUAGE.get(languageTag.split("-")[0]?.toLowerCase() ?? "");
            if (pageTexts !== undefined) return pageTexts;
        }
        return PageTextConstants;
    }

    static fillPageTexts(pageTexts: typeof PageTextConstants): void {
        document.documentElement.lang = pageTexts.LANGUAGE;
        const pageTextFields = pageTexts as unknown as Record<string, unknown>;
        for (const textElement of document.querySelectorAll<HTMLElement>("[data-text]")) {
            const pageText = pageTextFields[textElement.dataset.text ?? ""];
            if (typeof pageText === "string") textElement.textContent = pageText;
        }
    }
}

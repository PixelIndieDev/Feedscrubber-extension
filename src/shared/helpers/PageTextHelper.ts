import { PageTextConstants } from "../constants/PageTextConstants";
import { PageTextChineseConstants } from "../constants/translations/PageTextChineseConstants";
import { PageTextDutchConstants } from "../constants/translations/PageTextDutchConstants";
import { PageTextFrenchConstants } from "../constants/translations/PageTextFrenchConstants";
import { PageTextGermanConstants } from "../constants/translations/PageTextGermanConstants";
import { PageTextJapaneseConstants } from "../constants/translations/PageTextJapaneseConstants";
import { PageTextKoreanConstants } from "../constants/translations/PageTextKoreanConstants";
import { PageTextPortugueseConstants } from "../constants/translations/PageTextPortugueseConstants";
import { PageTextRussianConstants } from "../constants/translations/PageTextRussianConstants";
import { PageTextSpanishConstants } from "../constants/translations/PageTextSpanishConstants";

export class PageTextHelper {
    private static readonly TEXTS_BY_LANGUAGE: ReadonlyMap<string, typeof PageTextConstants> = new Map<string, typeof PageTextConstants>([[PageTextConstants.LANGUAGE, PageTextConstants], [PageTextDutchConstants.LANGUAGE, PageTextDutchConstants], [PageTextGermanConstants.LANGUAGE, PageTextGermanConstants], [PageTextFrenchConstants.LANGUAGE, PageTextFrenchConstants], [PageTextSpanishConstants.LANGUAGE, PageTextSpanishConstants], [PageTextPortugueseConstants.LANGUAGE, PageTextPortugueseConstants], [PageTextRussianConstants.LANGUAGE, PageTextRussianConstants], [PageTextJapaneseConstants.LANGUAGE, PageTextJapaneseConstants], [PageTextKoreanConstants.LANGUAGE, PageTextKoreanConstants], [PageTextChineseConstants.LANGUAGE, PageTextChineseConstants]]);

    static pickTexts(languageTags: readonly string[]): typeof PageTextConstants {
        for (const languageTag of languageTags) {
            const tagParts = languageTag.toLowerCase().split("-");
            if (tagParts[0] === "zh" && (tagParts.includes("hant") || tagParts.includes("tw") || tagParts.includes("hk") || tagParts.includes("mo"))) continue;
            const pageTexts = PageTextHelper.TEXTS_BY_LANGUAGE.get(tagParts[0] ?? "");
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

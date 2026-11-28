import { PageTextConstants } from "../constants/PageTextConstants";

export class PageTextHelper {
    static fillPageTexts(): void {
        const pageTexts = PageTextConstants as unknown as Record<string, unknown>;
        for (const textElement of document.querySelectorAll<HTMLElement>("[data-text]")) {
            const pageText = pageTexts[textElement.dataset.text ?? ""];
            if (typeof pageText === "string") textElement.textContent = pageText;
        }
    }
}

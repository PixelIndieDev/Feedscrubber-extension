import { AiDetectionConstants } from "../../../shared/constants/AiDetectionConstants";

export class AiClueChecker {
    static isObviousAiItem(title: string, channelName: string): boolean {
        const titleText = AiClueChecker.normalizeText(title);
        if (titleText.trim() === "" || AiDetectionConstants.TITLE_SUBJECT_PATTERN.test(titleText) || AiDetectionConstants.TITLE_DISCUSSION_PATTERN.test(titleText)) {
            return false;
        }

        if (AiDetectionConstants.STRONG_HASHTAG_PATTERN.test(titleText)) return true;

        if (AiDetectionConstants.TITLE_QUESTION_PATTERN.test(titleText)) return false;

        if (AiDetectionConstants.STRONG_PHRASE_PATTERN.test(titleText)) return true;

        const channelText = AiClueChecker.normalizeText(channelName);
        let selfLabelCount = AiDetectionConstants.CHANNEL_AI_PATTERN.test(channelName) && !AiDetectionConstants.CHANNEL_TOPIC_PATTERN.test(channelText) ? 1 : 0;
        if (AiDetectionConstants.BARE_AI_HASHTAG_PATTERN.test(titleText)) selfLabelCount++;

        if (selfLabelCount === 0) return false;
        
        let clueCount = selfLabelCount;
        if (AiDetectionConstants.AI_MEDIUM_PATTERN.test(titleText)) clueCount++;

        if (AiDetectionConstants.TOOL_NAME_PATTERN.test(titleText) || AiDetectionConstants.TOOL_HASHTAG_PATTERN.test(titleText) || AiDetectionConstants.TOOL_NAME_PATTERN.test(channelText)) {
            clueCount++;
        }
        return clueCount >= AiDetectionConstants.MIN_CLUE_COUNT;
    }

    private static normalizeText(text: string): string {
        return ` ${text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}#?¿$]+/gu, " ")} `;
    }
}

import { AiDetectionConstants } from "../constants/AiDetectionConstants";
import { AiTopicType } from "../enums/AiTopicTypeEnum";
import { StrictnessMode } from "../enums/StrictnessModeEnum";

export class AiClueChecker {
    static findLowestDetectingMode(title: string, channelName: string): StrictnessMode | null {
        if (!AiDetectionConstants.AI_HINT_PATTERN.test(title.toLowerCase()) && !AiDetectionConstants.AI_HINT_PATTERN.test(channelName.toLowerCase())) return null;
        const titleText = AiClueChecker.normalizeText(title);
        const channelText = AiClueChecker.normalizeText(channelName);
        if (titleText.trim() === "" || AiClueChecker.isAboutAi(titleText, channelText)) return null;

        const isQuestion = AiDetectionConstants.TITLE_QUESTION_PATTERN.test(titleText);
        if (AiDetectionConstants.STRONG_HASHTAG_PATTERN.test(titleText)) return isQuestion ? StrictnessMode.BALANCED : StrictnessMode.RELAXED;

        const strongPhrase = isQuestion ? null : AiDetectionConstants.STRONG_PHRASE_PATTERN.exec(titleText);
        if (strongPhrase !== null) return AiClueChecker.isPlacedAsLabel(titleText, strongPhrase.index, strongPhrase[0].length) ? StrictnessMode.RELAXED : StrictnessMode.BALANCED;

        if (isQuestion) return null;
        const channelSelfLabel = AiDetectionConstants.CHANNEL_AI_PATTERN.test(channelName) && !AiDetectionConstants.CHANNEL_TOPIC_PATTERN.test(channelText);
        const bareAiHashtag = AiDetectionConstants.BARE_AI_HASHTAG_PATTERN.test(titleText);
        const mediumPhrase = AiDetectionConstants.AI_MEDIUM_PATTERN.exec(titleText);
        const toolHashtag = AiDetectionConstants.TOOL_HASHTAG_PATTERN.test(titleText);
        let clueCount = (channelSelfLabel ? 1 : 0) + (bareAiHashtag ? 1 : 0) + (mediumPhrase === null ? 0 : 1) + (toolHashtag ? 1 : 0);
        if ((channelSelfLabel || bareAiHashtag) && clueCount >= AiDetectionConstants.MIN_CLUE_COUNT) return StrictnessMode.BALANCED;

        if (mediumPhrase !== null && AiClueChecker.isPlacedAsLabel(titleText, mediumPhrase.index, mediumPhrase[0].length)) return StrictnessMode.BALANCED;
        if (AiDetectionConstants.TOOL_NAME_PATTERN.test(titleText) || AiDetectionConstants.TOOL_NAME_PATTERN.test(channelText)) clueCount++;

        if (!channelSelfLabel && AiDetectionConstants.CHANNEL_TOPIC_PATTERN.test(channelText)) return null;

        return bareAiHashtag || toolHashtag || clueCount >= AiDetectionConstants.MIN_CLUE_COUNT ? StrictnessMode.STRICT : null;
    }

    static findAiTopicType(title: string, channelName: string): AiTopicType {
        if (!AiDetectionConstants.AI_HINT_PATTERN.test(title.toLowerCase())) return AiTopicType.NOT_ABOUT_AI;
        const titleText = AiClueChecker.normalizeText(title);
        if (!AiDetectionConstants.AI_MENTION_PATTERN.test(titleText) && !AiDetectionConstants.TOOL_NAME_PATTERN.test(titleText)) return AiTopicType.NOT_ABOUT_AI;
        const channelText = AiClueChecker.normalizeText(channelName);
        if (AiDetectionConstants.AI_INDUSTRY_PATTERN.test(titleText) || AiDetectionConstants.NEWS_CHANNEL_PATTERN.test(channelText)) return AiTopicType.ABOUT_AI_INDUSTRY;

        if (AiDetectionConstants.AI_CONTENT_BUSINESS_PATTERN.test(titleText) || AiDetectionConstants.AI_CONTENT_TUTORIAL_PATTERN.test(titleText)) return AiTopicType.ABOUT_MAKING_AI_CONTENT;
        return AiClueChecker.isAboutAi(titleText, channelText) ? AiTopicType.ABOUT_AI : AiTopicType.NOT_ABOUT_AI;
    }

    private static isAboutAi(titleText: string, channelText: string): boolean {
        const possessiveAi = AiDetectionConstants.POSSESSIVE_AI_PATTERN.exec(titleText);
        if (possessiveAi !== null && !channelText.startsWith(` ${possessiveAi[1] ?? ""}`)) return true;
        return AiDetectionConstants.TITLE_SUBJECT_PATTERN.test(titleText) || AiDetectionConstants.TITLE_DISCUSSION_PATTERN.test(titleText) || AiDetectionConstants.TITLE_COMMENTARY_PATTERN.test(titleText) || AiDetectionConstants.TOOL_VERSION_PATTERN.test(titleText) || AiDetectionConstants.NEWS_CHANNEL_PATTERN.test(channelText);
    }

    private static isPlacedAsLabel(titleText: string, phraseStart: number, phraseLength: number): boolean {
        const textBefore = titleText.slice(0, phraseStart).trim();
        if (textBefore !== "" && !textBefore.endsWith("(") && !textBefore.endsWith("|")) return false;
        const textAfter = titleText.slice(phraseStart + phraseLength);
        const labelTail = (textAfter.split(/[)|#]/u)[0] ?? "").trim();
        if (textBefore === "") return labelTail === "" && /^ ?[)|]/u.test(textAfter);
        return labelTail.length <= AiDetectionConstants.MAX_LABEL_TAIL_LENGTH && labelTail.split(" ").length <= AiDetectionConstants.MAX_LABEL_TAIL_WORDS;
    }

    private static normalizeText(text: string): string {
        return ` ${text.normalize("NFKC").toLowerCase().replace(/[‘’`´]/gu, "'").replace(AiDetectionConstants.DOTTED_AI_PATTERN, "$1$2").replace(/[[【「『［〔{]/gu, "(").replace(/[\]】」』］〕}]/gu, ")").replace(/\s[-–—]\s|[|｜•·:]/gu, " | ").replace(/[^\p{L}\p{M}\p{N}#?¿$'()|]+/gu, " ").replace(/ +/gu, " ")} `;
    }
}

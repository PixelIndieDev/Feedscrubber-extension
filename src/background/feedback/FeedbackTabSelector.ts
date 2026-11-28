import type { TabsAccessor } from "../../platform/TabsAccessor";
import { FeedbackOutcome } from "../../shared/enums/FeedbackOutcomeEnum";
import { FeedbackMessageChecker } from "../../shared/helpers/FeedbackMessageChecker";
import type { FeedbackAction } from "../../shared/structs/FeedbackActionStruct";
import type { FeedbackResult } from "../../shared/structs/FeedbackResultStruct";
import type { TabRequest } from "../../shared/structs/TabRequestStruct";

export class FeedbackTabSelector {
    constructor(private readonly tabs: TabsAccessor) {
        
    }

    async executeInMatchingTab(action: FeedbackAction): Promise<FeedbackResult> {
        const executeRequest: TabRequest = { type: "feedback.execute", action };
        for (const tabId of await this.tabs.findTabIds(`https://${action.host}/*`)) {
            const reply = await this.tabs.sendToTab(tabId, executeRequest).catch(() => undefined);
            if (!FeedbackMessageChecker.isValidFeedbackResult(reply) || reply.outcome === FeedbackOutcome.WRONG_IDENTITY || reply.outcome === FeedbackOutcome.SIGNED_OUT || reply.outcome === FeedbackOutcome.NOT_READY) {
                continue;
            }
            return reply;
        }
        const noTabResult: FeedbackResult = { outcome: FeedbackOutcome.NO_TAB, detail: `no open ${action.host} tab of this account` };
        return noTabResult;
    }
}

import type { FeedbackPauserState } from "./structs/FeedbackPauserStateStruct";
import type { StorageAccessor } from "../../platform/StorageAccessor";
import { FeedbackConstants } from "../../shared/constants/FeedbackConstants";

export class FeedbackPauser {
    constructor(private readonly storage: StorageAccessor) {
        
    }

    async loadState(): Promise<FeedbackPauserState> {
        const unpausedState: FeedbackPauserState = { pausedUntil: 0, reason: null, consecutiveFailures: 0 };
        return ((await this.storage.getValues([FeedbackConstants.PAUSER]))[FeedbackConstants.PAUSER] as FeedbackPauserState | undefined) ?? unpausedState;
    }

    async recordSuccess(): Promise<void> {
        const state = await this.loadState();
        if (state.consecutiveFailures === 0) return;
        
        const resetState: FeedbackPauserState = { ...state, consecutiveFailures: 0 };
        await this.storage.setValues({ [FeedbackConstants.PAUSER]: resetState });
    }

    async recordFailure(reason: string, pauseImmediately: boolean, now: number): Promise<void> {
        const state = await this.loadState();
        const consecutiveFailures = state.consecutiveFailures + 1;
        const pauses = pauseImmediately || consecutiveFailures >= FeedbackConstants.PAUSER_FAILURE_LIMIT;
        const failedState: FeedbackPauserState = { pausedUntil: pauses ? now + FeedbackConstants.PAUSER_PAUSE_HOURS * 60 * 60 * 1000 : state.pausedUntil, reason: pauses ? reason : state.reason, consecutiveFailures: pauses ? 0 : consecutiveFailures };
        await this.storage.setValues({ [FeedbackConstants.PAUSER]: failedState });
    }
}

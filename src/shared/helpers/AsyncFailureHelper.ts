export class AsyncFailureHelper {
    static runSafely(task: Promise<unknown>, taskName: string): void {
        task.catch((error: unknown) => {
            if (__FEEDSCR_DEV__) console.debug(`[feedscr] ${taskName} failed: ${error instanceof Error ? error.message : String(error)}`);
        });
    }
}

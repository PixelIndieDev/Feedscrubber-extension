export interface ListMeta {
    readonly etag: string | null;
    readonly hash: string | null;
    readonly channelCount: number;
    readonly generatedAt: string | null;
    readonly syncedAt: number | null;
    readonly attemptedAt: number | null;
    readonly lastError: string | null;
    readonly retryCount: number;
}

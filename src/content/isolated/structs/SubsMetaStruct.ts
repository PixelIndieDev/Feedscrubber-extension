export interface SubsMeta {
    readonly syncedAt: number | null;
    readonly attemptedAt: number;
    readonly pageReadAt: number | null;
    readonly stale: boolean;
    readonly changedAt?: number;
}

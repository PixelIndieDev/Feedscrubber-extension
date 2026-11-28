export interface ParsedBlocklist {
    readonly channelIds: string;
    readonly confidences: string;
    readonly channelCount: number;
    readonly generatedAt: string | null;
    readonly channelIdsByUsername: Readonly<Record<string, string>>;
}

export interface WatchPlayer {
    readonly getPlayerState?: () => number;
    readonly getVideoData?: () => { video_id?: unknown };
    readonly getPlayerResponse?: () => unknown;
    readonly addEventListener?: (eventName: string, listener: (state: number) => void) => void;
    readonly pauseVideo?: () => void;
    readonly nextVideo?: () => void;
}

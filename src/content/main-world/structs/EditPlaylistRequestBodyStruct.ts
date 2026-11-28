import type { EditPlaylistAction } from "./EditPlaylistActionStruct";

export interface EditPlaylistRequestBody {
    readonly context: unknown;
    readonly queueContextParams: string;
    readonly actions: readonly EditPlaylistAction[];
    readonly params: string;
    readonly playlistId: string;
}

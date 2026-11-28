export interface BlocklistEntry {
    readonly id: string;
    readonly usrn?: string;
    readonly conf: number;
    readonly src: "man" | "auto";
}

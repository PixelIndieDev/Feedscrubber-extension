export class IdentityKeyHelper {
    static async hashDatasyncId(datasyncId: string): Promise<string> {
        let identityKey = "";
        for (const byte of new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(datasyncId))).subarray(0, 8)) {
            identityKey += byte.toString(16).padStart(2, "0");
        }
        return identityKey;
    }
}

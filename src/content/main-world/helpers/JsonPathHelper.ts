export class JsonPathHelper {
    static readPath(node: unknown, keys: readonly string[]): unknown {
        let current = node;
        for (const key of keys) {
            if (typeof current !== "object" || current === null) {
                return undefined;
            }
            current = (current as Record<string, unknown>)[key];
        }
        return current;
    }
}

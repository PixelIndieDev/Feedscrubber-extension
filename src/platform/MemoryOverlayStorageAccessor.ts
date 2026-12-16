import { StorageAccessor } from "./StorageAccessor";

export class MemoryOverlayStorageAccessor extends StorageAccessor {
    private readonly memoryValues = new Map<string, unknown>();
    private readonly memoryChangeListeners: ((changedKeys: readonly string[]) => void)[] = [];

    constructor(private readonly storedValues: StorageAccessor) {
        super();
    }

    override async getValues(keys: string[]): Promise<Record<string, unknown>> {
        const storedKeys = keys.filter((key) => !this.memoryValues.has(key));
        const values = storedKeys.length === 0 ? {} : await this.storedValues.getValues(storedKeys);
        for (const key of keys) {
            if (this.memoryValues.has(key)) {
                values[key] = this.memoryValues.get(key);
            }
        }
        return values;
    }

    override async setValues(values: Record<string, unknown>): Promise<void> {
        const changedKeys = Object.keys(values);
        for (const key of changedKeys) this.memoryValues.set(key, values[key]);
        await Promise.resolve();
        for (const listener of this.memoryChangeListeners) listener(changedKeys);
    }

    override addChangeListener(listener: (changedKeys: readonly string[]) => void): void {
        this.memoryChangeListeners.push(listener);
    }
}

export class StorageAccessor {
    async getValues(keys: string[]): Promise<Record<string, unknown>> {
        return chrome.storage.local.get(keys);
    }

    async setValues(values: Record<string, unknown>): Promise<void> {
        return chrome.storage.local.set(values);
    }

    addChangeListener(listener: (changedKeys: readonly string[]) => void): void {
        chrome.storage.local.onChanged.addListener((changes) => listener(Object.keys(changes)));
    }
}

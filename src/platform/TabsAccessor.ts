import type { TabRequest } from "../shared/structs/TabRequestStruct";

export class TabsAccessor {
    async openTab(url: string): Promise<void> {
        await chrome.tabs.create({ url });
    }

    async closeCurrentTab(): Promise<void> {
        const currentTab = await chrome.tabs.getCurrent();
        if (currentTab?.id !== undefined) await chrome.tabs.remove(currentTab.id);
    }

    async findTabIds(urlPattern: string): Promise<number[]> {
        const tabIds: number[] = [];
        for (const tab of await chrome.tabs.query({ url: urlPattern })) {
            if (tab.id !== undefined) tabIds.push(tab.id);
        }
        return tabIds;
    }

    sendToTab(tabId: number, request: TabRequest): Promise<unknown> {
        return chrome.tabs.sendMessage(tabId, request);
    }
}

import type { ExtensionRequest } from "../shared/structs/ExtensionRequestStruct";

export class RuntimeAccessor {
    packagedFileUrl(path: string): string {
        return chrome.runtime.getURL(path);
    }

    addInstalledListener(listener: (reason: string) => void): void {
        chrome.runtime.onInstalled.addListener((details) => listener(details.reason));
    }

    addStartupListener(listener: () => void): void {
        chrome.runtime.onStartup.addListener(listener);
    }

    isInPrivateWindow(): boolean {
        return chrome.extension.inIncognitoContext;
    }

    async sendToServiceWorker(request: ExtensionRequest): Promise<unknown> {
        return chrome.runtime.sendMessage(request);
    }

    addMessageListener(handleMessage: (message: unknown) => Promise<unknown> | undefined): void {
        chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
            const reply = handleMessage(message);
            if (reply === undefined) return false;
            reply.then(sendResponse, () => sendResponse(undefined));
            return true;
        });
    }
}

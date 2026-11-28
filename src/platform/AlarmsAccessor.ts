export class AlarmsAccessor {
    async ensurePeriodicAlarm(name: string, periodInMinutes: number): Promise<void> {
        if (await chrome.alarms.get(name) === undefined) {
            await chrome.alarms.create(name, { periodInMinutes });
        }
    }

    createOneShotAlarm(name: string, delayInMinutes: number): Promise<void> {
        return chrome.alarms.create(name, { delayInMinutes });
    }

    createAlarmAt(name: string, when: number): Promise<void> {
        return chrome.alarms.create(name, { when });
    }

    async clearAlarm(name: string): Promise<void> {
        await chrome.alarms.clear(name);
    }

    async scheduledTime(name: string): Promise<number | null> {
        return (await chrome.alarms.get(name))?.scheduledTime ?? null;
    }

    addAlarmListener(listener: (alarmName: string) => void): void {
        chrome.alarms.onAlarm.addListener((alarm) => listener(alarm.name));
    }
}

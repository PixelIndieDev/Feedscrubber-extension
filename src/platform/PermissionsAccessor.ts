export class PermissionsAccessor {
    async usesDataCollectionConsent(): Promise<boolean> {
        const grantedPermissions = await chrome.permissions.getAll() as { data_collection?: string[] };
        return grantedPermissions.data_collection !== undefined;
    }

    async mayCollectData(dataType: string): Promise<boolean> {
        const grantedPermissions = await chrome.permissions.getAll() as { data_collection?: string[] };
        return grantedPermissions.data_collection === undefined || grantedPermissions.data_collection.includes(dataType);
    }

    requestDataCollection(dataType: string): Promise<boolean> {
        return chrome.permissions.request({ data_collection: [dataType] } as chrome.permissions.Permissions);
    }

    removeDataCollection(dataType: string): Promise<boolean> {
        return chrome.permissions.remove({ data_collection: [dataType] } as chrome.permissions.Permissions);
    }
}

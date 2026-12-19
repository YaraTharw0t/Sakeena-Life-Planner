/** توكن جهاز مسجّل للـ push — يتحفظ في users/{uid}/devices/{token} */
export type DevicePlatform = 'android' | 'ios';

export interface DeviceToken {
    token: string;
    platform: DevicePlatform;
    updatedAt: string;
}
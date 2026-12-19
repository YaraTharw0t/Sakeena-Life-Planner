import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sakeena.planner',
  appName: 'Sakeena',
  webDir: 'dist/Sakeena-Life-Planner/browser',
  plugins: {
    FirebaseAuthentication: {
      skipNativeAuth: true,
      providers: ['google.com']
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_sakeena',
      iconColor: '#2C4D35'
    }
  }
};

export default config;
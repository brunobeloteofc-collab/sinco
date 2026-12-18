import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.sinco.concurseiro',
  appName: 'SinCo',
  webDir: 'dist',
  plugins: {
    SplashScreen: {
      launchShowDuration: 1400,
      androidSplashResourceName: 'alex_splash',
      androidScaleType: 'CENTER_INSIDE',
      backgroundColor: '#101d38',
      showSpinner: false,
    },
    StatusBar: {
      overlaysWebView: false,
      backgroundColor: '#101d38',
      style: 'LIGHT',
    },
    Keyboard: {
      resize: 'body',
      style: 'DARK',
      resizeOnFullScreen: true,
    },
  },
}

export default config

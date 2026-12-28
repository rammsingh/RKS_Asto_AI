// Capacitor 9 configuration (Node 24+, Xcode 27+, iOS 16+, Android minSdk 26 / compileSdk 37)
// Install @capacitor/cli, @capacitor/core, @capacitor/android, @capacitor/ios on native SDK host to sync.
const config = {
  appId: 'in.co.rksglobal.astro',
  appName: 'RKS Astro',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
  },
  ios: {
    contentInset: 'always',
  },
  android: {
    minWebViewVersion: 110,
  },
};

export default config;

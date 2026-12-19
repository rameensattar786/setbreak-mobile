export default {
  name: "Setbreak",
  slug: "setbreak-mobile",
  scheme: "setbreak",
  version: "1.0.0",
  orientation: "portrait",
  userInterfaceStyle: "dark",
  plugins: ["expo-router", "expo-sqlite", "expo-notifications"],
  ios: { bundleIdentifier: "app.setbreak.mobile", supportsTablet: false },
  android: {
    package: "app.setbreak.mobile",
    allowBackup: false,
    blockedPermissions: [
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
    ],
  },
  web: { bundler: "metro" },
};

<p align="center"><img src="store/icon.png" width="112" alt="Ringpad directional pad"></p>

# Ringpad

**Install, Pair, Use. No BS, no ads, no nothing.**

Turn an Android phone into a Wi-Fi remote for Android TV or Google TV. Ringpad opens straight to the controls after pairing. It works over your local network without a Ringpad account or a cloud service.

<p align="center">
  <img width="30%" alt="Directional pad and playback controls" src="store/screenshots/en/1-main.png">
  <img width="30%" alt="Connect a TV over Wi-Fi" src="store/screenshots/en/2-connect.png">
  <img width="30%" alt="Three-step pairing guide" src="store/screenshots/en/3-guide.png">
</p>

## Get started

1. Install the test APK on your Android phone. The current preview targets ARM64 phones running Android 7.0 or later. Google Play publication is pending.
2. Turn on the TV or streaming box. Connect your phone to the same local network. The TV needs Android TV Remote Service v2.
3. Open Ringpad and select your TV. If it doesn't appear, enter the TV's IP address from its network settings and tap **Connect**.
4. Enter the six characters shown on the TV and tap **Confirm**. Ringpad remembers this TV for next time.

Tap the name at the top to switch TVs. Hold a direction or volume button to repeat it. Wake from standby depends on the TV keeping its network connection alive. Streaming shortcuts depend on the installed apps and link handling. Ringpad does not provide infrared control or voice input.

If pairing fails, check that your Wi-Fi network allows devices to reach each other, then choose **Pair again**. If a TV gets a new IP address, select it again. No USB debugging is required to use the app.

## Development

Ringpad uses Expo SDK 55, React Native, NativeWind and [React Native Reusables](https://github.com/founded-labs/react-native-reusables). The local Android module handles discovery, pairing and commands. Expo Go can preview the controls but lacks the native module.

Use Node 22 or 24, JDK 17 or 21 and Android SDK 36. Set ANDROID_HOME and JAVA_HOME before building.

```sh
npm ci
npm run check
npx expo prebuild --platform android --no-install
cd android
NODE_ENV=production ./gradlew -I ../limits.gradle --max-workers=1 -PreactNativeArchitectures=arm64-v8a :app:assembleRelease
```

The preview APK is at `android/app/build/outputs/apk/release/app-release.apk`. This Expo configuration uses the Android debug certificate for local APKs. See the [release checklist](store/README.md) for the independently signed Play bundle and store copy.

## Privacy and credits

The app discovers TVs via mDNS and uses TLS on ports 6467 and 6466. The phone's private key stays in Android Keystore. See the [privacy policy](PRIVACY.md).

Protocol reference: [androidtvremote2](https://github.com/tronikos/androidtvremote2/tree/main/src/androidtvremote2). The imported UI components retain their [MIT license](components/LICENSE). Ringpad is an independent project and is not affiliated with Google, Xiaomi or any streaming provider.

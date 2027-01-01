# Google Play preparation

Publication is on hold until the owner approves the app. No command in these instructions creates a Play release or submits anything for review.

## Store listing

- Title — Ringpad
- Default language — English (United States)
- Category — Tools
- Short description — Wi-Fi remote for Android TV
- Full description

> Install, Pair, Use. No BS, no ads, no nothing.
>
> GitHub
> https://github.com/machour/ringpad

The source in [listings.txt](listings.txt) covers the [86 supported listing locales](https://support.google.com/googleplay/android-developer/answer/9844778?hl=en). Run `node scripts/listings.mjs` from the repository root to export per-locale text files, default images and a JSON catalog to dist. These are draft translations, not independently reviewed by native speakers. The app itself uses French for French devices and English elsewhere.

[Icon](icon.png) • [Feature graphic](feature.png) • [Phone screenshots](screenshots/) • [Privacy policy](https://github.com/machour/ringpad/blob/main/PRIVACY.md)

## Build and verify

Use the setup in the root README. Keep the upload certificate separate from the app signing certificate managed by Google Play. The local signing script expects an upload key under `~/.android/ringpad-upload/` in a PKCS12 file named `upload.p12` with alias `ringpad`, and a protected local password file named `password`. Keep both out of version control and back them up securely.

```sh
cd android
NODE_ENV=production ./gradlew -I ../limits.gradle -I ../scripts/upload.gradle --max-workers=1 -PreactNativeArchitectures=arm64-v8a :app:bundleRelease
jarsigner -verify app/build/outputs/bundle/release/app-release.aab
keytool -printcert -jarfile app/build/outputs/bundle/release/app-release.aab
```

Verify the certificate is Ringpad Upload. Never upload the test APK. The preview and Play signatures differ. Moving from the preview to Google Play may require uninstalling the preview and pairing again.

## Console checklist for the owner

- Confirm the developer account, public support email, markets, pricing, audience and testing eligibility. Confirm that the package name tn.machour.pockettv is available. The bundle targets API 36, ARM64 only, version 1.0.0 (2).
- Review the privacy policy URL, app access, content rating, target audience and Data safety declarations in [Play Console](https://support.google.com/googleplay/android-developer/answer/9859455). Draft answers: no ads, no account, no analytics, no data sent to the developer. Local pairing and commands go to the TV chosen by the user. Verify current SDK behavior and applicable exceptions before declaring data collection or sharing.
- Access instructions for reviewers: use an Android TV or Google TV device running Android TV Remote Service v2 on the same local network. Select the TV, enter the six characters it displays, confirm, then navigate using the directional pad. No login or subscription is needed for remote control.
- Check shortcuts, reconnection and network failures on hardware. Confirm rights to all branding in the screenshots. Review translations, store preview, pre-launch results and supported devices.
- Wait for explicit owner approval before sending for review.

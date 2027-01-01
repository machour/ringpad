# Pocket TV

Télécommande Android locale pour Android TV Remote Service v2. Interface Expo SDK 55, React Native, NativeWind et composants [React Native Reusables](https://github.com/founded-labs/react-native-reusables) sous licence MIT (voir components/LICENSE).

## Premier lancement

1. Allumer la box et connecter le téléphone au même réseau Wi-Fi.
2. Choisir la box dans la liste. Si la découverte réseau échoue, saisir son IPv4 depuis les paramètres réseau de la box.
3. Saisir le code à six caractères affiché sur le téléviseur.
4. Aux lancements suivants, l'application tente de se reconnecter à la dernière adresse. Toucher le nom en haut pour changer de TV ou relancer l'appairage.

Les flèches et le volume se répètent en maintenant la touche. Les raccourcis ouvrent des liens dont la prise en charge dépend des applications installées. Le réveil dépend du maintien du réseau en veille. La commande vocale et les fonctions infrarouges ne sont pas implémentées.

## Développement

Avec Node 22 ou 24, le SDK Android 36 et le JDK d'Android Studio, lancer depuis la racine du projet

```sh
npm ci
npm run check
npx expo prebuild --platform android --no-install
cd android
NODE_ENV=production ./gradlew -I ../limits.gradle --max-workers=1 -PreactNativeArchitectures=arm64-v8a :app:assembleRelease
```

Le projet Android généré par Expo utilise par défaut une signature de développement. Réserver l'APK à des essais personnels. Expo Go permet seulement de voir l'interface. Le module natif local modules/remote est intégré par Expo Autolinking lors de la compilation.

## Connexion

Découverte mDNS via Android NSD. Appairage sur le port 6467 et commandes sur le port 6466 en TLS avec clé privée dans Android Keystore. La clé publique de la box est mémorisée par adresse après validation du code.

Référence pour les messages et la négociation du protocole [androidtvremote2](https://github.com/tronikos/androidtvremote2/tree/main/src/androidtvremote2). Inspiration visuelle [Xiaomi TV Box S (3rd Gen)](https://www.mi.com/global/product/xiaomi-tv-box-s-3rd-gen/).

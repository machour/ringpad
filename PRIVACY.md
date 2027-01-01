# Ringpad privacy policy

Ringpad is an Android TV remote maintained by machour. This policy applies to the Android application `tn.machour.pockettv`.

## Local network and pairing

Ringpad discovers compatible TVs using local network discovery. The device name and address are used to display available TVs. The phone sends pairing information and remote control commands directly to the selected device over TLS. The pairing code is used in memory to verify the connection. It is not saved to disk.

The app stores TV addresses and public key fingerprints in its private storage and uses Android Keystore for its private key. These records allow reconnection. They remain on the device until you clear the app’s storage or uninstall Ringpad. To revoke a paired remote on the TV, use the TV’s paired device settings where available.

## Third parties

Ringpad has no advertising or analytics SDK, user account or developer-operated backend. We do not receive, sell or share your pairing information. TV shortcuts send a link to the TV. If you open a service such as Netflix or YouTube, its own terms and privacy policy apply. Opening this policy in your browser connects you to GitHub.

## Contact

For privacy questions, contact the maintainer through [GitHub](https://github.com/machour/ringpad/issues/new). Issues are public. Never include pairing codes, IP addresses, logs or other private information.

---

# Confidentialité de Ringpad

Ringpad est une télécommande pour Android TV maintenue par machour. Cette politique concerne l’application Android `tn.machour.pockettv`.

Ringpad détecte les téléviseurs sur le réseau local et affiche leur nom. Les données d’appairage et les commandes sont transmises directement à l’appareil choisi via TLS. Le code d’appairage est utilisé en mémoire et n’est pas enregistré sur le disque.

Pour se reconnecter, Ringpad garde les adresses des appareils et les empreintes des clés publiques dans son espace privé. La clé privée du téléphone reste dans Android Keystore. Effacer les données de l’application ou la désinstaller supprime ces informations. La révocation côté téléviseur dépend de ses paramètres d’appairage.

Ringpad ne contient ni publicité ni outil de mesure d’audience. Aucun compte ou serveur de l’éditeur n’est nécessaire. Nous ne recevons, ne vendons et ne partageons aucune donnée d’appairage. Les raccourcis envoient un lien au téléviseur. Les services ouverts, comme Netflix et YouTube, appliquent leurs propres règles. La consultation de cette politique dans le navigateur ouvre GitHub.

Pour toute question, [contacter le mainteneur](https://github.com/machour/ringpad/issues/new). Les demandes sont publiques. Ne publie ni code, ni adresse IP, ni journal, ni donnée personnelle.

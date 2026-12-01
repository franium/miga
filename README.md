# Miga

Android app to remember when you opened something in the fridge and how many days it has left.

## Development

```bash
npm install
npx expo start --android   # works in Expo Go
npm test
npm run typecheck
```

## Release bundle (.aab)

`.github/workflows/android-aab.yml` builds a signed Android App Bundle on GitHub Actions. It runs manually (**Actions → Android release bundle → Run workflow**) or when you push a tag such as `v1.0.0`. The `.aab` is published to **GitHub Releases** (no artifact storage): a regular release for `v*` tags, a pre-release for manual runs. `versionCode` is the workflow run number, so every build can be uploaded to Google Play.

### One-time setup

1. Create the upload keystore (keep the file and passwords somewhere safe, outside the repo):

   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore miga-upload.jks \
     -alias miga-upload -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Add these repository secrets (**Settings → Secrets and variables → Actions**):

   | Secret | Value |
   |---|---|
   | `ANDROID_KEYSTORE_BASE64` | output of `base64 -i miga-upload.jks` |
   | `ANDROID_KEYSTORE_PASSWORD` | keystore password |
   | `ANDROID_KEY_ALIAS` | `miga-upload` |
   | `ANDROID_KEY_PASSWORD` | key password (same as the keystore password for PKCS12) |

Release signing is injected by `plugins/with-release-signing.js` from those environment variables; nothing secret is committed. The workflow fails if a secret is missing or if the bundle ends up debug-signed.

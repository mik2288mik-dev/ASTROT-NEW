# NEBO Google Play: Environment Variables & Deploy Checklist

Branch: `feat/nebo-google-play`
Package: `ru.tvoygoroskop.app`
Play Console App ID: `4975920242651898760` (Developer `6281905324562469775`)
Production API: `https://api.tvoi-goroskop.ru` (Timeweb)

## 1. Local Android Build Machine (`.env.local`)

Add this single variable to `.env.local` before building the final country-conditional AAB (already configured in `wt-nebo-google-play/.env.local`):

```env
GOOGLE_AUTH_WEB_CLIENT_ID=506656244958-420fgit72mc2af5mo644qpqmnqknejb8.apps.googleusercontent.com
```

Google Cloud project `NEBO natal` (`nebo-natal`) credentials configured:
- Web OAuth Client (`NEBO Web Auth`): `506656244958-420fgit72mc2af5mo644qpqmnqknejb8.apps.googleusercontent.com`
- Android OAuth Client (`NEBO Android Upload Key`, package `ru.tvoygoroskop.app`, SHA-1 `2F:2E:CE:AD:87:59:1F:A2:A4:66:21:B2:79:25:D9:A6:75:BB:2C:76`): `506656244958-k4tjf85e50d43755eemtpb273h4qimsv.apps.googleusercontent.com`
- Service Account (`NEBO Play Billing`): `nebo-play-billing@nebo-natal.iam.gserviceaccount.com`
- Enabled APIs: `Google Play Android Developer API`, `Cloud Pub/Sub API`
- Pending before Play Store public install: add a second Android OAuth Client for `ru.tvoygoroskop.app` with the Google Play App Signing classical SHA-1 (from Play Console -> App Integrity -> App signing key certificate).

Local Upload Keystore (`nebo-release`) fingerprints (already configured in `android/signing.properties`):
- SHA-1: `2F:2E:CE:AD:87:59:1F:A2:A4:66:21:B2:79:25:D9:A6:75:BB:2C:76`
- SHA-256: `55:03:7E:5A:70:DA:FE:C0:0B:9A:23:24:42:3A:97:62:6B:D0:F6:78:D3:CC:F5:D4:8F:25:ED:01:DC:59:6F:0B`

Note for Google Cloud OAuth 2.0 Credentials:
- Create/verify 1 **Web application** OAuth Client -> its Client ID is `GOOGLE_AUTH_WEB_CLIENT_ID` (client secret is NOT needed).
- Create/verify **Android** OAuth Client(s) for package `ru.tvoygoroskop.app`:
  1. SHA-1 from Google Play Console -> App Integrity -> **Play App Signing key certificate** (required for Play Store installs).
  2. SHA-1 of local Upload Key above (`2F:2E:CE:AD:87:59:1F:A2:A4:66:21:B2:79:25:D9:A6:75:BB:2C:76`, for local sideload testing).

Build command on Windows (use JDK 21, NOT Android Studio JBR 25):

```powershell
$env:JAVA_HOME = 'C:\Users\user\.jdks\jdk-21.0.12.1+1'
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
npm run android:google-play:country-aware:aab
```

Output AAB:
`android/app/build/outputs/bundle/googlePlayRelease/NEBO-google-play-country-aware-1.0.36-vc41.aab`

## 2. Timeweb Production Server (`api.tvoi-goroskop.ru`)

Set these variables on Timeweb when deploying `feat/nebo-google-play`:

### 2A. Google Play Native Sign-In (required before Play review)

```env
GOOGLE_PLAY_NATIVE_AUTH_ENABLED=1
GOOGLE_AUTH_WEB_CLIENT_ID=506656244958-420fgit72mc2af5mo644qpqmnqknejb8.apps.googleusercontent.com
```

### 2B. Google Play Billing 9.2.1 Verification + RTDN (required before Play review)

```env
GOOGLE_PLAY_PACKAGE_NAME=ru.tvoygoroskop.app
GOOGLE_PLAY_SERVICE_ACCOUNT_JSON=<MINIFIED_ONE_LINE_SERVICE_ACCOUNT_JSON_OR_BASE64>
GOOGLE_PLAY_RTDN_TOKEN=<RANDOM_32+_CHAR_SECRET>
```

Notes:
- Alternative to `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`: set `GOOGLE_PLAY_SERVICE_ACCOUNT_EMAIL` + `GOOGLE_PLAY_SERVICE_ACCOUNT_PRIVATE_KEY`.
- Service Account permissions (`nebo-play-billing@nebo-natal.iam.gserviceaccount.com`):
  1. In Google Cloud Console (`nebo-natal`): **Google Play Android Developer API** is already enabled.
  2. In Google Play Console -> Users and permissions -> owner invites `nebo-play-billing@nebo-natal.iam.gserviceaccount.com` with **View financial data, orders, and cancellation survey responses** and **Manage orders and subscriptions** on `ru.tvoygoroskop.app`.
  3. Generate JSON key for `nebo-play-billing@nebo-natal.iam.gserviceaccount.com` and put it into `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` on Timeweb.
- Real-time Developer Notifications (RTDN):
  1. In Google Cloud Pub/Sub: create a topic (grant `google-play-developer-notifications@system.gserviceaccount.com` role **Pub/Sub Publisher**).
  2. Create a Push subscription pointing to:
     `https://api.tvoi-goroskop.ru/api/payments/google-play/notifications?token=<GOOGLE_PLAY_RTDN_TOKEN>`
  3. Paste the topic path into Play Console -> Monetize with Google Play -> Monetization setup -> Real-time developer notifications.

### 2C. YooKassa for Russian Google Play Users (enable ONLY AFTER initial Google Play review passes)

Keep disabled during initial Google Play review:
```env
GOOGLE_PLAY_RU_YOOKASSA_ENABLED=0
```

Enable after review passes (RU Google Play accounts only, never exposed to international accounts):
```env
GOOGLE_PLAY_RU_YOOKASSA_ENABLED=1
YOOKASSA_SHOP_ID=<YOOKASSA_SHOP_ID>
YOOKASSA_SECRET_KEY=<YOOKASSA_SECRET_KEY>
YOOKASSA_RETURN_URL=https://www.tvoi-goroskop.ru/?yookassa=return
```

Configure YooKassa HTTP webhook in YooKassa dashboard:
- URL: `https://api.tvoi-goroskop.ru/api/payments/yookassa/webhook`
- Events: `payment.succeeded`, `payment.canceled`, `refund.succeeded`

## 3. Post-Deploy Verification Endpoints

1. `GET https://api.tvoi-goroskop.ru/api/auth/account/capabilities?channel=google_play&googleIdentitySplit=1`
   - Must return `"google": true`.
2. `GET https://api.tvoi-goroskop.ru/api/auth/account/capabilities?channel=google_play&googleIdentitySplit=0`
   - Must return `"google": false`, `"yandex": true`, `"vk": true`, `"emailPassword": true`.
3. `GET https://api.tvoi-goroskop.ru/api/payments/capabilities`
   - Must return `"googlePlay": true` and `"yookassa": false` (while `GOOGLE_PLAY_RU_YOOKASSA_ENABLED=0`, or `true` once enabled).
4. `GET https://api.tvoi-goroskop.ru/api/app/feed?lang=en` and `?lang=es`
   - Must return English and Spanish posts with zero Cyrillic.

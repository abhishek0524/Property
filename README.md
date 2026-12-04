# Keystone Property Platform

Architectural real estate marketplace, Admin Moderation Console, Native iOS (SwiftUI) & Native Android (Kotlin/Compose) apps, and unified REST API inspired by 99acres.com workflows and built strictly to [keystone_design_system.md](keystone_design_system.md), [code.html](code.html), and [homes-in-portland-mobile.html](homes-in-portland-mobile.html).

## Architecture
- **Database (`MongoDB`):** `mongodb://127.0.0.1:27017/keystone_property` (`users`, `properties`, `favorites`, `inquiries`, `tours`, `devices`, `auditlogs`)
- **Python Intelligence Service ([api-python/](api-python/)):** FastAPI + PyMongo (`127.0.0.1:8000`) providing locality price-per-sqft valuation, automated listing screening, MongoDB market trend aggregations, EMI & stamp duty calculator, and area unit converter.
- **Node.js API Gateway ([api-node/](api-node/)):** Express + Mongoose + JWT + OpenAPI 3.1 (`127.0.0.1:4000/api/v1`) serving Web, Admin, iOS, and Android clients with a unified JSON envelope, Swagger UI (`/api/v1/docs`), and multipart image uploads.
- **React MVVM Web & Admin App ([web/](web/)):** Vite + React + TypeScript + Tailwind CSS with separated `fonts/`, `theme/`, `languages/`, `strings/`, `models/`, `services/`, `viewmodels/`, `components/`, and `views/`.
- **Native iOS App ([mobile-ios/](mobile-ios/)):** SwiftUI MVVM Swift Package (`iOS 16+`) with separated `Fonts/`, `Theme/`, `Languages/`, `Strings/`, `Models/`, `Services/`, `ViewModels/`, `Components/`, `Views/`, `App/`, and `Tests/` talking to `http://127.0.0.1:4000/api/v1`.
- **Native Android App ([mobile-android/](mobile-android/)):** Kotlin + Jetpack Compose MVVM app (`minSdk 26`, `compileSdk 36`) with separated `fonts/`, `theme/`, `languages/`, `strings/`, `models/`, `services/`, `viewmodels/`, `components/`, `views/`, `MainActivity.kt`, and `src/test/` talking to `http://10.0.2.2:4000/api/v1`.
- **Mobile Integration Guide:** [docs/MOBILE_INTEGRATION.md](docs/MOBILE_INTEGRATION.md).

## Demo Credentials (Password: `Keystone@2026`)
- **Consumer:** `consumer@keystone.app`
- **Owner:** `owner@keystone.app`
- **Agent:** `agent@keystone.app`
- **Builder:** `builder@keystone.app`
- **Admin:** `admin@keystone.app`

## Quick Start (Web + Admin + API)
```bash
/Users/apple/Documents/REA_Products/Property/run-keystone.command
```
- **Web & Admin App:** `http://127.0.0.1:5173`
- **Node.js API Swagger Docs:** `http://127.0.0.1:4000/api/v1/docs`
- **Python FastAPI Docs:** `http://127.0.0.1:8000/docs`

## Mobile Apps (iOS & Android)
### Native iOS (`mobile-ios/`)
- Open [KeystoneProperty.xcodeproj](mobile-ios/KeystoneProperty.xcodeproj) in Xcode (`open Property/mobile-ios/KeystoneProperty.xcodeproj`), select an iPhone Simulator (e.g. `iPhone 18 Pro`), and press `Cmd+R`.
- Or build/test from Terminal:
  ```bash
  swift test --package-path /Users/apple/Documents/REA_Products/Property/mobile-ios
  xcodebuild -project /Users/apple/Documents/REA_Products/Property/mobile-ios/KeystoneProperty.xcodeproj -scheme KeystoneProperty -destination 'generic/platform=iOS Simulator' build
  ```

### Native Android (`mobile-android/`)
- Open `Property/mobile-android/` in Android Studio (`File -> Open`), select `Medium_Phone` or `Small_Phone` emulator, and click **Run**.
- Or build/test from Terminal using the included Gradle Wrapper:
  ```bash
  cd /Users/apple/Documents/REA_Products/Property/mobile-android
  JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home" ./gradlew assembleDebug testDebugUnitTest
  ```
- Debug APK output: `mobile-android/app/build/outputs/apk/debug/app-debug.apk`.

# iOS / Android アプリ

Web 版のビルド `dist/` をそのまま同梱し、[gawa](https://github.com/kt3k/gawa) で WebView に出す。作りは [kt3k/shatranj](https://github.com/kt3k/shatranj) にならった。

| 場所 | 中身 |
| --- | --- |
| `app/ios` | SwiftUI の殻。XcodeGen で Xcode のプロジェクトを作る。iOS 16.4 以上 |
| `app/android` | Kotlin の殻。minSdk 24、targetSdk 36 |
| `src/host.ts` | ページから殻への頼み。`save.put` と `save.get` で、進み具合をアプリ自身の領域に控える。ブラウザでは何もしない |

- 通信はしない。フォントも、使う字だけに絞って `src/fonts/` に同梱している。文を直して字が足りなくなると `npm test` が落ちるので、`npm run fonts` で作り直す
- gawa の版は `package.json`、`app/ios/project.yml`、`app/android/gradle.properties` の3か所でそろえる。ずれると `npm test` が落ちる
- iOS は画面いっぱいに広げ、余白はページが `env(safe-area-inset-*)` で取る。Android は殻が余白を取る

## 公開したら変えられないもの

- アプリの ID `io.github.kt3kstudio.pyro`(iOS は `project.yml`、Android は `build.gradle.kts`)
- ページの出どころ `app://localhost` と `https://appassets.androidplatform.net`。変えると、WebView に保存した言語や音の設定が見えなくなる

## 端末で試す

main への push のたびに、GitHub Actions が作る。Actions の実行結果の Artifacts から取る。

- **Android**: `android app` の `Pyro.apk` を端末で開く。デバッグ署名の鍵は実行ごとに変わるので、上書きできないときは一度消してから入れる
- **iOS**: `ios app` の `Pyro.ipa` は署名がない。[Sideloadly](https://sideloadly.io/) などで、自分の Apple ID で署名して入れる。無料の Apple ID では7日で開けなくなる

手元で作る場合:

```sh
npm ci && npm run build
cd app/android && ./gradlew assembleDebug                      # JDK 17 と Android SDK
cd app/ios && xcodegen generate && open Pyro.xcodeproj         # Mac と Xcode
```

## ストアに出す

どちらも Actions から手で動かす。先にリポジトリの Secrets を入れる。

| ワークフロー | すること | Secrets |
| --- | --- | --- |
| `ios release` | 署名して App Store Connect に上げる。TestFlight に出る | `ASC_KEY_ID`、`ASC_ISSUER_ID`、`ASC_KEY_P8`、`APPLE_TEAM_ID` |
| `android release` | 署名した `Pyro.aab` を成果物に残す。Play Console から手で上げる | `ANDROID_KEYSTORE_BASE64`、`ANDROID_KEYSTORE_PASSWORD`、`ANDROID_KEY_ALIAS`、`ANDROID_KEY_PASSWORD` |

- iOS は、先に Apple Developer の Identifiers に ID を登録し、App Store Connect でアプリを作っておく。API キーの権限は Admin
- Android のアップロード鍵は `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000` で一度だけ作る。リポジトリには入れない
- プライバシーポリシーの URL は https://kt3kstudio.github.io/pyro/privacy.html 。データの収集は「なし」と答える
- ライセンスの表記は `public/licenses.txt`。アプリにも同梱される
- アイコンは `scripts/icon.ts` がゲームの絵から作る。Play Store 用は `store/icon-512.png`

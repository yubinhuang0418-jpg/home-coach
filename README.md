# 居家動作教練（Home Coach）

用鏡頭偵測姿勢的居家運動 App：即時陪練（自動計次、語音提示）與錄影評分（逐下評分、標註影片、PDF 報告）。
網頁版與 Android App 共用 `www/` 裡的程式。

## 資料夾

| 路徑 | 內容 |
|---|---|
| `www/index.html` | 即時陪練 |
| `www/analyze.html` | 錄影評分 |
| `www/privacy.html` | 隱私權政策（也要放到公開網址給 Google Play） |
| `www/native.js` | 手機與瀏覽器共用：語音、存檔分享、螢幕常亮 |
| `www/vendor/`、`www/models/` | 由 `npm run vendor` 產生（MediaPipe、模型等），不進版控 |
| `android/` | Capacitor 產生的 Android 專案 |
| `assets/` | 圖示、啟動畫面、商店圖片原始檔 |
| `keys/` | 上傳金鑰與密碼（**不進版控，務必備份**） |
| `store/上架資料.md` | 商店文案、資料安全性與分級問卷答案、上架流程 |

## 開發

```powershell
npm install
npm run vendor          # 複製程式庫、下載姿勢模型
node serve.js           # 瀏覽器預覽 http://localhost:5188/
```

## 網頁 App（免費發佈到 GitHub Pages）

`www/` 本身就是可安裝的網頁 App（PWA）：有 App 圖示、可「加到主畫面」、第一次開啟後可離線使用。

- `www/manifest.webmanifest`：App 名稱、圖示
- `www/sw.js`：離線快取（頁面先連網取最新版；程式庫與模型先用快取）
- `.github/workflows/pages.yml`：推送到 GitHub 的 main 分支後，自動下載模型並發佈

第一次設定：
1. 在 GitHub 建一個新的公開 repository（例如 `home-coach`），把這個資料夾推上去
2. repository 的 Settings → Pages → Source 選「GitHub Actions」
3. 等 Actions 跑完，網址是 `https://<帳號>.github.io/home-coach/`
4. 隱私權政策網址：`https://<帳號>.github.io/home-coach/privacy.html`

使用者安裝方式：
- Android（Chrome）：開網址 → 按頁首「安裝到主畫面」，或瀏覽器選單「安裝應用程式」
- iPhone（Safari）：開網址 → 分享 → 加入主畫面

## 建置 Android

需要：Android Studio（內附 Java）、Android SDK（`scripts/setup-sdk.ps1`）、Java 21（Temurin）。

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\build-aab.ps1
```

產出在 `release/`：
- `home-coach.aab`：上傳到 Google Play
- `home-coach.apk`：直接裝到自己手機測試

注意：專案路徑含中文，`android/gradle.properties` 已加 `android.overridePathCheck=true`。若日後建置出現奇怪的路徑錯誤，把整個專案搬到純英文路徑即可。

## 更新版本

1. `android/app/build.gradle`：`versionCode` +1、改 `versionName`
2. 重新執行建置腳本，上傳新的 AAB

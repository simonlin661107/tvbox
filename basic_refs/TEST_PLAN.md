# basic.json 全量站點實機測試計畫

- 日期：2026-12-01
- 對象：`site_online/basic.json` 全部 19 站（`lives`／`parses`／`flags`／`rules` 皆為空，不在本次範圍）
- 配套結果文件：`TEST_REPORT.md`

## 動機

2026-12-01（commit `7192d2f`）將六個 JAR 爬蟲站點（咕噜／王子／七猫／河马／围观／好看）移植為 `basic_refs/js/` 下的獨立 ES module 爬蟲。此前 2026-11-26／27 在另一台裝置上只完成部分站點抽測，且 jszy（极速）Cloudflare 問題、ikun 葉分類修正都缺實機復驗。本次在同一台 Android 實機上，對 `basic.json` 全部 19 站做一次完整維度測試，產出逐站通過／未通過報告。

## 測試範圍

| 群組 | 站數 | 站點（basic.json 順序） |
|---|---|---|
| Type-3 獨立 JS 爬蟲 | 7 | ikun资源、咕噜、王子、七猫短剧、河马短剧、围观短剧、好看短剧 |
| Type-1 MacCMS JSON | 10 | lzi_json（量子）、ffzy_json（非凡）、360资源、索尼、jszy_json（极速）、uku_json（U酷）、dytt_json（电影天堂）、bfzy_json（暴风采集）、baidu_json（百度采集）、cjff_json（非凡采集） |
| Type-0 MacCMS XML | 2 | lzi_xml（量子）、ffzy_xml（非凡） |

其中：

- 咕噜／王子／七猫／河马／围观／好看為本次 JAR→JS 移植對象，是測試重點；同裝置 A/B（原始 JAR `base.json` vs JS 移植 `basic.json`）已先行完成，結果併入報告。
- 索尼、好看短劇 `searchable=0`：搜尋維度標記為「設定停用」，另以參考呼叫記錄伺服器端行為。

## 測試環境

- 實機：Samsung SM-N9810（Galaxy Tab S7），Android 13（SDK 33），Wi-Fi 192.168.1.100。
- App：`com.fongmi.android.tv` 5.4.1（versionCode 541，debug 建置，含 `/spider` 除錯端點）。
- 呼叫路徑：`adb forward tcp:9978 tcp:9978`，全部 API 呼叫經 App 內建 NanoHTTPD 的 `http://127.0.0.1:9978/spider`；即走 App 真實的 OkHttp＋QuickJS／JarLoader 請求棧，不用 Node 或主機 mock 代替。
- 配置來源：主機本機 HTTP 服務（`127.0.0.1:8765`）伺服本 repo `site_online/` 目錄；測試前以 `do=load` 載入 `basic.json`，JS 站點以相對於配置的 `./basic_refs/js/*.js` 路徑載入同一份腳本。
- 媒體驗證：解析出的播放網址送主機端 `ffprobe`（檢查影音串流）與 `ffmpeg` 3 秒解碼。

## 測試維度與判定標準

每站依序執行以下維度；影片項目依「首頁第一筆 → 分類 p1 第一筆 → 搜尋第一筆」順序取得。

| # | 維度 | 呼叫 | 通過標準 |
|---|---|---|---|
| 1 | 配置載入 | `do=load`、`do=sites` | 19 站全部載入成功、無錯誤 |
| 2 | 首頁 | `do=home` | 成功，且（分類數＞0 或 首頁影片＞0） |
| 3 | 分類分頁 | `do=category` 第一分類 p1／p2 | p1 影片數＞0；無分類者此維度不適用（N/A） |
| 4 | 搜尋 | `do=search`「重生」＋一組不存在的長關鍵字 | `searchable=1`：「重生」有結果即通過；不存在的關鍵字用於記錄匹配鬆緊（有結果＝寬鬆匹配，僅註記不計失敗）。`searchable=0`：標記「設定停用」，參考呼叫結果另記 |
| 5 | 詳情 | `do=detail`（所取第一筆影片） | 名稱非空、集數＞0 |
| 6 | 播放解析 | `do=play`（第一線路第一集） | 成功回傳 URL（直接媒體或頁面 URL；頁面 URL 標記「待嗅探」） |
| 7 | 媒體有效 | 主機 `ffprobe`＋3 秒解碼 | 有影片串流且解碼 exit 0；失敗記錄錯誤並重試一次 |

結果狀態值：通過／未通過／N/A（不適用）／設定停用。未通過時記錄歸屬：伺服器端、網路環境、App 端或配置。

## 已知問題（本次複驗）

- 咕噜：伺服器版本門檻（JAR／JS 共同硬編碼 2.1.2／212）；A/B 已確認 JS 與原始 JAR 行為一致 → 伺服器端。
- 王子：伺服器回空（JAR／JS 皆然）→ 伺服器端。
- 七猫短剧：沙箱 Node 環境回「验签失败」、實機正常 → 環境差異（QuickJS vs Node TLS），非移植 bug。
- 索尼：`searchable=0`；伺服器回「暂不支持搜索」純文字。
- 极速（jszy_json）：Cloudflare managed challenge 為 UA 基礎；本次已為該站加入瀏覽器 User-Agent 的 `header`（`basic.json` 本輪修改），首頁／詳情／搜尋需重新驗證；其媒體 CDN `vv.jisuzyv.com` 在 2026-11-27 於本網路回 444（IP 聲譽封鎖），媒體維度可能未通過。
- ikun：2026-11-27 葉分類修正（48 類）首次實機複驗。
- 河马：A/B 階段媒體 CDN（`mfvideo.cbread.cn`）自主機連不上（timeout），本次重試。

## 不在本次範圍

- 所有分類、所有影片、完整集數播放、連播。
- 直播（`lives` 空）、解析器（`parses` 空）、`rules`。
- 長時間穩定性；結果為本次執行時點快照，遠端服務狀態可能變動。
- 播放層實機抽驗（MediaSession／解碼日誌／截圖）不進入逐站矩陣，如需另做。

## 原始資料

本次完整結果原始 JSON 存於主機 `/tmp/spiderab/fulltest.json`（未入庫）；`TEST_REPORT.md` 記錄逐站通過／未通過與失敗細節。

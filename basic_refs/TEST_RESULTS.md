# ikun 專屬爬蟲驗證紀錄

測試日期：2026-11-26。爬蟲：`js/ikun.js`；配置：`../basic.json`。

## 實作

`ikun资源` 改為 Type-3，以 `./basic_refs/js/ikun.js` 載入獨立 ES module。使用 App 內建同步 `req`，不 import library、不依賴 JAR。資料來自原站公開的 MacCMS JSON API，並非從既有 JAR 擷取。配置已擴充為 19 站，六個其他 JAR 站點保留 `basic_refs/jar/spider.qist_tvbox.jar`；未使用的 `spider.jar` 移除，沒有全域 `spider`。本文件只記錄 ikun，不將其結果外推至其他站點。

## 測試結果

初版執行 `IKUN_LIVE=1 node --test android_app/tests/ikun.test.mjs`：7 項通過、0 失敗、0 跳過。搜尋修正後重新執行固定回歸：13 通過、0 失敗、1 項影音 live opt-in 略過；另外完成 26 組搜尋與 9 組父分類端點探測、共 51 次即時網路請求，無 HTTP／JSON／API 失敗。完整搜尋比較見 `IKUN_SEARCH_RESULTS.md`。

後續恢復 USB 連線，在 Mi 9T Pro（Android 10／API 29）、App 5.4.1（versionCode 541）的 TV 介面完成抽測。透過 adb reverse 載入本機 HTTP `basic.json`，由相對路徑取得同一份 JS；未以 Node mock 代替 Android QuickJS 驗證，也未重新建置或安裝 APK。

| 功能 | 結果 | 驗證範圍 |
|---|---|---|
| 分類選單 | API／爬蟲與實機通過 | 預設 API 回傳 53 個分類，ID 正規化為字串；實機顯示分類選單 |
| 首頁影片 | API／爬蟲與實機抽測通過 | 清單非空且每筆包含海報欄位；App 可載入影片卡片 |
| 分類影片清單 | 子分類通過；父分類有限制 | API 分類 6、13、20 各取得 20 筆；分類 6 第 1、2 頁資料不同；實機「動作片」有清單。「電影」父分類上游回傳空清單，尚未實作合併子分類 |
| 影片搜尋 | API／爬蟲與實機通過 | 中文「雪王」找到 ID 69957；實機中文搜尋有結果；無匹配關鍵字的空清單由 API 測試驗證 |
| 影片集數 | API／爬蟲通過；實機部分驗證 | API「雪王来了！」32 集、「海豹小子」1 集；實機「海豹小子」詳情顯示 `ikm3u8` 線路與「正片」。未在實機逐集播放 32 集 |
| 播放來源 | API／爬蟲與實機抽測通過 | 兩部作品首集產生 parse=0 HLS URL，ffprobe 取得影音串流；實機成功進入「海豹小子」播放器 |
| 影音播放 | 主機解碼與實機抽測通過 | 上述兩集各以 ffmpeg 解碼影片與音訊 8 秒，exit 0；實機「海豹小子」有正常影片畫面、首幀與影音解碼紀錄，MediaSession 為播放中，進度約 48 秒 |
| Android QuickJS／相對 JS 載入 | 實機通過 | 本機配置成功載入 `ikun.js`，完成分類、詳情、搜尋及播放流程 |

### 實機播放證據

- 播放器：AndroidX Media3 1.10.0。
- 影片：H.264，1920 × 1080；解碼器 `OMX.qcom.video.decoder.avc`。
- 音訊：AAC、雙聲道、44100 Hz；解碼器 `OMX.google.aac.decoder`，有 AudioTrack 初始化及音訊 rendererReady 紀錄。未以日誌宣稱人工聽音確認。
- MediaSession：`state=3`（播放中）、`position=47992` ms、`speed=1.0`、`error=null`；標題「海豹小子」、集數「正片」。
- 本機暫存截圖：`/tmp/ikun-seal-playback.png`、縮圖 `/tmp/ikun-seal-playback-small.png`；已開啟檢查，可見影片內容而非空白畫面。截圖不納入公開來源資源。

### 補測「雪王來了！」第 1／2 集

- 第 1 集已觀察到正常影片畫面與首幀，MediaSession 為播放中。
- 切換第 2 集後，日誌出現 `videoSize w=1920 h=1080` 及 `renderedFirstFrame`；MediaSession 標題「雪王來了！」、集數「第02集」、`state=3`、`position=14945` ms、`speed=1.0`、`error=null`。後續進度為 `252298` ms，持續播放。
- 本機截圖 `/tmp/ikun-snow-episode1.png`、`/tmp/ikun-episode2.png`；第二集截圖已開啟檢查，可見影片內容。未宣稱人工聽音或完整長片／連播通過。

## 發現與修復

1. 初版以 `ac=detail` 取得分類，live 測試失敗「缺少分類選單」。實際原站僅預設端點提供 `class`；已改為獨立取得分類，並加入固定回歸測試。
2. 預設 API 清單沒有 `vod_pic`；首頁影片改用第二次 `ac=detail` 回應補齊海報，live 測試要求所有首頁項目具有海報欄位。
3. 數字／字串分頁與 ID 已正規化；中文查詢編碼；HTTP、JSON、API 錯誤明確報錯。非媒體網址回傳 parse=1，不能保證嗅探成功。
4. 實機「電影」父分類出現空清單，與上游回應一致；「動作片」子分類可使用。這項限制尚未修復，不能宣稱全部分類均正常。
5. App 本機 `/media` 端點讀取 Media3 播放狀態時出現 `verifyApplicationThread` 錯誤，HTTP 回應中斷；改用 Android MediaSession、解碼日誌與截圖交叉驗證。此問題未在本輪修改，不影響已觀察到的實際播放，但 `/media` 端點仍有問題。

## 限制與下一步

- Node 使用同步 mock／curl 模擬 req；Android bridge 的涵蓋範圍以上述實機抽測為準。
- 實機確認「海豹小子」及「雪王來了！」第 1／2 集播放、手動切集；未測完整 32 集或自動連播。
- 未測試全部分類、所有影片、完整長片、跳轉、連播或所有 CDN 分段。遠端內容和可用性會變動。
- 實際 HLS 分段可使用其他 CDN 域名及非標準埠；單一裝置／網路成功不代表其他環境均可達。
- 後續可補上父分類合併子分類策略及回歸測試；另行修復 `/media` 執行緒問題。
- 實機驗證使用本機配置；GitHub Pages 發佈後的快取與遠端載入屬另一個驗證範圍，不以本機成功代替公開網址驗證。

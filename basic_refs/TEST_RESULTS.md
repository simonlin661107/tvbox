# ikun 專屬爬蟲驗證紀錄

測試日期：2026-11-26。爬蟲：`js/ikun.js`；配置：`../basic.json`。

## 實作

`ikun资源` 改為 Type-3，以 `./basic_refs/js/ikun.js` 載入獨立 ES module。使用 App 內建同步 `req`，不 import library、不依賴 JAR。資料來自原站公開的 MacCMS JSON API，並非從既有 JAR 擷取。配置已擴充為 19 站，六個其他站點已由 `spider.qist_tvbox.jar`（MD5：`22f033e29be68cd8aac3280c364903f8`）移植為 `basic_refs/js/` 下的獨立 ES module；未使用的 `spider.jar` 與 `basic_refs/jar/` 的 JAR 副本移除，沒有全域 `spider`。本文件以 ikun 為主，不將其結果外推至其他站點，另附錄 2026-12-01 gulu JS 移植協議驗證。

## 測試結果

初版執行 `IKUN_LIVE=1 node --test android_app/tests/ikun.test.mjs`：7 項通過、0 失敗、0 跳過。搜尋修正後重新執行固定回歸：13 通過、0 失敗、1 項影音 live opt-in 略過；另外完成 26 組搜尋與 9 組父分類端點探測、共 51 次即時網路請求，無 HTTP／JSON／API 失敗。完整搜尋比較見 `IKUN_SEARCH_RESULTS.md`。

後續恢復 USB 連線，在 Mi 9T Pro（Android 10／API 29）、App 5.4.1（versionCode 541）的 TV 介面完成抽測。透過 adb reverse 載入本機 HTTP `basic.json`，由相對路徑取得同一份 JS；未以 Node mock 代替 Android QuickJS 驗證，也未重新建置或安裝 APK。

| 功能 | 結果 | 驗證範圍 |
|---|---|---|
| 分類選單 | 舊版實機通過；葉分類修正通過主機測試 | 預設 API 回傳 53 個分類；2026-11-27 修正後顯示 48 個葉分類，尚未重做實機驗證 |
| 首頁影片 | API／爬蟲與實機抽測通過 | 清單非空且每筆包含海報欄位；App 可載入影片卡片 |
| 分類影片清單 | 子分類抽測通過；父分類不顯示 | 先前 API 分類 6、13、20 各取得 20 筆，分類 6 第 1、2 頁資料不同，實機「動作片」有清單；2026-11-27 另測 6、23、35 各 20 筆，選單隱藏父分類、不合併子分類 |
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
4. 2026-11-26 實機「電影」父分類出現空清單，與上游回應一致。2026-11-27 改為依 `type_pid` 隱藏有子分類的父節點，保留葉分類與獨立分類，不實作父分類合併。修正與本輪驗證範圍見下節；不保證所有葉分類均有影片。
5. App 本機 `/media` 端點讀取 Media3 播放狀態時出現 `verifyApplicationThread` 錯誤，HTTP 回應中斷；改用 Android MediaSession、解碼日誌與截圖交叉驗證。此問題未在本輪修改，不影響已觀察到的實際播放，但 `/media` 端點仍有問題。

## 2026-11-27 父分類選單修正

- 僅修改 `js/ikun.js`、測試及說明，不修改 App 或其他站點。依上游 `type_pid` 建立父節點集合，隱藏有子分類的節點；數字／字串 ID 均可處理，也適用多層分類。維持其餘分類的順序、ID 與名稱，不因 `type_pid=0` 就刪除沒有子分類的獨立分類。
- 不逐類發請求判斷是否為空，不合併子分類影片，首頁維持兩次 API 請求；既有子分類分頁、搜尋與播放邏輯不變。此處「可用子分類」指可直接查詢的葉分類，不代表已驗證每個分類非空。
- 固定回歸：`node --test android_app/tests/ikun.test.mjs`，15 通過、0 失敗、1 項影音 live opt-in 略過。新增混合型別 ID、多層分類、獨立分類、空／缺少分類、順序與請求數測試。
- 有限即時驗證（2026-11-27 01:15 UTC）：上游 53 類，修正後 48 類；隱藏 ID 1「电影」、2「连续剧」、3「综艺」、4「动漫」、40「体育」。首頁 20 筆，仍只請求兩次；子分類 6、23、35 各取得 20 筆影片。
- 本輪未重跑媒體解碼或 Android QuickJS／畫面驗證；目前連線裝置不同於先前實測裝置，未操作其 App。前文實機與影音結果屬 2026-11-26 舊版抽測，不作為本次分類修正的實機證明。未提交或推送本輪修改，亦未驗證公開 Pages 已套用。

## 2026-12-01 gulu JS 移植協議驗證

- `js/gulu.js` 由 `spider.qist_tvbox.jar` 逐字節移植，零外部 JS library 或 JAR 依賴。11 項協議層 mock 測試全部通過（11/11）：ECDH prime256v1 握手、會話密鑰 KDF、AES-GCM、raw deflate、protobuf 封裝與 boot 流程等，均以 JAR 反編譯結果為對照基準。
- 追查最後一項失敗時確認根因是測試 mock 的 typo，不是移植錯誤：JAR 的 KDF 訊息為 11 位元組 `"v2-session\x01"`，mock 誤寫成 10 位元組（漏一個 `s`），導致 spider 與 mock 導出的會話密鑰不一致；把 mock 修正為與 JAR 一致的 11 位元組後套件全綠。spider 端訊息與 JAR 相符，未為迎合 mock 而改動移植。
- 此驗證是與 JAR 演算法比對的 mock 測試，證明移植實作正確，不等於生產伺服器實測。gulu 生產伺服器目前對 JAR 與移植共同的硬編碼版本 2.1.2（212）回傳版本門檻錯誤「当前客户端版本已停用或未登记，请升级后重试」；待裝置重連後以 `/spider` 對原始 JAR 與 JS 移植做 A/B 比對。

## 限制與下一步

- Node 使用同步 mock／curl 模擬 req；Android bridge 的涵蓋範圍以上述實機抽測為準。
- 實機確認「海豹小子」及「雪王來了！」第 1／2 集播放、手動切集；未測完整 32 集或自動連播。
- 未測試全部分類、所有影片、完整長片、跳轉、連播或所有 CDN 分段。遠端內容和可用性會變動。
- 實際 HLS 分段可使用其他 CDN 域名及非標準埠；單一裝置／網路成功不代表其他環境均可達。
- 父分類採隱藏策略，不再計畫合併子分類；後續站台問題優先從爬蟲或設定處理。`/media` 為 App 端問題，本輪不修改，仍保留限制。
- 實機驗證使用本機配置；GitHub Pages 發佈後的快取與遠端載入屬另一個驗證範圍，不以本機成功代替公開網址驗證。

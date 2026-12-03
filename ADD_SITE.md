# 加入站台流程（basic.json）

任何「將站台加入 `basic.json`」的請求都走以下完整流程：
**查登記 → 找來源 → 寫爬蟲 → 登記 basic.json → 實機載入與六項功能驗證 → 多語言搜尋矩陣 → 修復 → 紀錄 → 推送**。
未完成流程前，不要把站台視為已加入。

## 0. 環境準備（新主機／新裝置時先做）

1. 本儲存庫 `git pull` 後，確認 `git config core.hooksPath` 為 `.githooks`；
   未設定則執行 `git config core.hooksPath .githooks`（之後 `git push` 才會自動鏡像 site_online）。
2. 裝置（Android TV 或手機）已安裝 `com.fongmi.android.tv` 除錯版（含 `/spider` debug 端點，
   見 `tools/README.md` 對 `android_app/app/.../server/process/` 的說明）。
3. 在 `site_online/` 目錄啟動本機 HTTP 伺服器：`python3 -m http.server 8765 --bind 127.0.0.1`。
4. ADB：
   ```sh
   adb forward tcp:9978 tcp:9978   # 主機端存取裝置 /spider 端點
   adb reverse tcp:8765 tcp:8765   # 裝置以 http://127.0.0.1:8765/... 取設定與爬蟲檔
   ```
5. debug 端點（GET `http://127.0.0.1:9978/spider`）與參數：
   - `do=load&url=<配置檔 URL>`：載入設定，**必須回 `{"ok":true,...}`** 才算載入成功
   - `do=sites`：列出已載入站台
   - `do=home&key=<站台>`：首頁／分類選單
   - `do=category&key=<站台>&tid=<分類>&pg=<頁>`：分類影片清單
   - `do=search&key=<站台>&wd=<關鍵字>&quick=1`：搜尋
   - `do=detail&key=<站台>&id=<vod_id>`：詳細／集數
   - `do=play&key=<站台>&flag=<播放源>&id=<集數 URL>`：取得爬蟲播放結果（不是 vod_id；flag 取詳情的線路名）
   - `do=parse&key=<站台>&flag=<播放源>&id=<集數 URL>&timeout=30`：依播放器相同邏輯執行 ParseJob／WebView 嗅探，回傳解析後 URL 與 headers；`do=play` 成功不代表媒體可播放
   回應格式 `{"ok":true/false,"result":...,"ms":N}`。

## 1. 查登記簿，避免重複處理

讀 `SITE_ONLINE.md`，按 key、站台名、域名、爬蟲檔搜尋目標站台：
已登記 → 先更新其狀態／紀錄，不重新處理；未登記 → 繼續。

## 2. 找來源

依序檢查：

1. `site_online/` 現有配置與 `site_file/`、`reference_file/`（可能已有同名爬蟲，直接搬移即可）。
2. `site_sources/`（qist_tvbox、OK、liuhtt_gaotvbox、2hacc_TVBox 四個上游鏡像）。
3. `TV_Box_Sources/`（本倉庫匯入的上游來源；2026-12 起已移出儲存庫根目錄，需要時查 git 歷史）。
4. GitHub 上 tvbox 相關資料（`tools/sg.py` 可透過 Sourcegraph 搜原始檔；`tools/fill_missing.py` 有補檔流程）。
5. 原站／原始 APP：使用者提供 JAR 時放入 `reference_file/jar/` 並記錄 MD5。

## 3. 寫／移植爬蟲

依序取捨（三層優先序）——**能做到上層就不回退下層**：
**① 站台專屬獨立 `.js` → ② 站台專屬 `.jar` → ③ 原始爬蟲檔案**：

1. **首選：站台專屬獨立 `.js`** `basic_refs/js/<name>.js`（ES module、盡可能零外部 JS 庫／JAR 依賴；
   對照 `gulu.js`、`hema.js`、`ikun.js`、`bookan.js` 的既有寫法；Type-3 爬蟲契約見 `android_app/docs/SPIDER.md`）。
   能取得該站的 API 契約（直接 JSON／MacCMS／自研介面）就應寫成獨立 .js；哪怕來源只有 JAR，
   也先試移植成獨立 .js（先例：`spider.qist_tvbox.jar` → gulu/appget/qimao/hema/weiguan/haokan，commit 7192d2f）。
2. **次選：站台專屬 `.jar`**（該站有專屬 JAR、又移植不成獨立 .js 時）：把該站的 JAR 複製到
   `basic_refs/jar/` 並以 per-site `jar` 欄位引用（先例：`csp_Ikanbot`→`XYQ.jar`、`灵虎`→`linghu.jar`、
   `厂长影视`／`星芽短剧`／2026-12-03 第六批 26 站→`spider.qist_tvbox.jar`（basic 計 28 站）、
   `光影`／`视界`／`剧圈`（第五批）／Dm84／糯米／立播／比特／奥特／Aid／MTV1／奶酪／有声小说（第六批）→`fan.txt`（計 12 站，皆 csp_*Guard）、
   `酷云`→`h.jar`＋`basic_refs/ext/酷云.json`（csp_XBiubiu，第六批；`ext/` 為非 JS／Python 靜態擴展檔目錄，本目錄首入））。**此層優先於「原始爬蟲檔案」**：
   有站專屬 JAR 就不要退回通用 drpy2 引擎。
3. **末選：原始爬蟲檔案**（前兩層都做不到才用）：沿用原站的原始爬蟲——drpy2 引擎＋per-site 規則檔
   （以 `basic_refs/lib/drpy2*.js`＋規則檔形式引用；現況 19 站：量子资源／567电影院／人人影视／360影视／兔小贝／快看／
   去看吧／A8音乐／农民影视／UrleBird[飞]／开眼视频（至 2026-12-03 第五批），＋第六批 8 站 6V新版[磁]／DJ音乐／好趣网／有声绘本网／百忙无果／网易公版影像／路漫漫／酷6网；广播迷FM 2026-12-03 隨直播站移除），
   或 Python（Chaquopy）爬蟲——自足單檔放 `basic_refs/py/`（先例 红果短剧.py，2026-12-03：
   僅依賴 `requests`、AES 解密在缺 `cryptography`／`pycryptodome` 時純 Python 回退、無 import 兄弟檔；2026-12-03 第六批再加 Didahd／Ncat／OleLive／TVB云播／世界听书／华谊影视 六個同規格自足爬蟲，本目錄 1→7 個）。
4. **自足規則（三層皆然）**：`basic.json` 引用的爬蟲與其相關檔案（import 兄弟檔、JAR、規則檔）
   一律**複製一份**至 `site_online/basic_refs/` 對應子目錄，並以相對路徑
   `./basic_refs/...` 引用；不得指向 `reference_file/` 或 `site_file/`（原檔保留在來源目錄，
   供 `base.json`／`mix.json` 等其他配置引用）。放法與欄位語法見 §4。
5. 採集站（MacCMS JSON/XML）免爬蟲：直接登記 API URL；需要特殊 UA 等時加 `header`。

## 4. 登記 basic.json

欄位慣例（對照現行 91 站）：

- `key` 唯一（App 站台識別）；`name` 顯示名。
- `type`：0=XML 採集、1=JSON 採集、3=JS 爬蟲。
- `api`：本機爬蟲用相對路徑——獨立 JS 用 `./basic_refs/js/<name>.js`、
  drpy2 引擎站用 `./basic_refs/lib/drpy2*.js`、Python（Chaquopy）爬蟲用 `./basic_refs/py/<name>.py`；
  採集站用 http(s) URL。
- `searchable`／`quickSearch`：**以實測為準**——伺服器端不支援搜尋就設 0（先例：索尼、好看短剧）。
- 必要時：`header`（UA 等，先例 jszy）、`ext`（APP 站參數，先例 王子；
  或本地靜態擴展檔，先例 酷云 → `./basic_refs/ext/酷云.json`，2026-12-03 第六批）、
  `genre`（如 `shortdrama`）、`changeable`／`filterable`、
  `jar`（per-site JAR，先例 csp_Ikanbot → `./basic_refs/jar/XYQ.jar`、
  灵虎 → `./basic_refs/jar/linghu.jar`、
  厂长影视／星芽短剧／第六批 26 站 → `./basic_refs/jar/spider.qist_tvbox.jar`、
  光影／视界／剧圈（第五批）／第六批 9 站 → `./basic_refs/jar/fan.txt`（皆 csp_*Guard）、
  酷云 → `./basic_refs/jar/h.jar`＋ext `./basic_refs/ext/酷云.json`（csp_XBiubiu，2026-12-03 第六批）；
  僅對該站生效）。
- drpy2 型引擎站（`api` 指向 `./basic_refs/lib/drpy2*.js`＋ext 規則檔，
  先例 drpy_js_量子资源 → `./basic_refs/lib/drpy2.min.js`＋`./basic_refs/lib/量子资源.js`）：
  - drpy2 的 import 相關檔（`cheerio.min.js`、`crypto-js.js`、`jsencrypt.js`、`gbk.js`、
    `../js/模板.js`）須一併放 `basic_refs/lib/`／`basic_refs/js/`（自足規則，§3）。
  - 配置需有全域 `spider` 欄位 `./basic_refs/jar/spider.jar`（MD5 57c11a47…），
    否則該站 QuickJS 模組評估失敗回空首頁；原因見 `basic_refs/UNFIXED.md` 註記。
- 修改後自 repo root 跑 `python3 site_online/tools/check_refs.py site_online basic.json`，
  確認 `./` 引用（含 drpy2 等 JS 的 import 閉包）都存在且 jar md5 正確（輸出 `bad 0`）。

## 5. 實機載入與功能驗證（六項都要過）

1. `GET /spider?do=load&url=http://127.0.0.1:8765/basic.json` → 必須 `ok:true`。
2. 重啟 App：
   ```sh
   adb shell am force-stop com.fongmi.android.tv
   adb logcat -c
   adb shell monkey -p com.fongmi.android.tv 1
   ```
   等約 95 秒自動載入。
3. `do=sites` 確認新站台在列。
4. 逐項驗證：
   - **分類選單**：`do=home`（有分類／年份等 filter）。
   - **分類影片清單**：`do=category&tid=...&pg=1`（有真實影片、分頁正常）。
   - **影片搜尋**：`do=search&wd=...`（見步驟 6 矩陣）。
   - **影片集數**：`do=detail&id=...`（集數列表完整）。
   - **影片播放源**：`do=play&flag=...&id=...`（回可播 URL）。
   - **可正常播放**：主機端 `curl -I`／`ffprobe`（至少 3 秒解碼）＋裝置端播放器抽測。
   - 偶發空回應或 `Expected URL scheme 'http' or 'https'` 錯誤＝重啟後首呼叫競態，重試即可，不計為失敗。

## 6. 搜尋矩陣

至少測：繁體中文、簡體中文、英文、日文、韓文、長字串、短字串、含空格、語言混搭。
結果記成表格（查詢 → 結果數／品質 → 通過否），並依結果調整爬蟲
（先例：ikun 的有限繁簡轉換＋空白／駝峰回退、最多 3 請求、不跨語言翻譯），再重測。

## 7. 修復迴圈

- 優先改**爬蟲／站台設定**，不先改 App（記憶：site-fix-without-app-changes）。
- 問題歸因三類：**伺服器端**（需站方改變）、**網路環境**（IP／CDN 封鎖：host＋裝置
  兩個來源 IP 的證據＋重試結果都要留下）、**App 端**（才考慮改 App）。
- 未能修復的 → `basic_refs/UNFIXED.md`：現象／使用影響／歸因／修復條件；
  並在本登記簿（`SITE_ONLINE.md`）標為「未修復」。

## 8. 紀錄（必做）

- `SITE_ONLINE.md`：基本點播表格＋處理紀錄一行（日期、動作、來源→去向、commit）。
- `basic_refs/UNFIXED.md`：有未修復項時更新。
- `README.md`（site_online/）：配置說明有變時同步。
- 清理 `basic_refs/` 未被引用的爬蟲資源檔（追蹤文件保留）。

## 9. 推送（兩端都要）

```sh
git add -A
git commit -m "<說明>

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
git push
```

- `git push` 到 `origin/main` 時，`.githooks/pre-push` 自動執行
  `scripts/sync-site-online.sh <sha>`，把該提交的 `site_online` tree 同步到
  `simonlin661107/tvbox` 的 `main`（成功輸出「site_online 已同步：<sha>」；
  本次提交未改 site_online 則「已同步，無須再次推送」）。
- 確認：有同步輸出，且 `git ls-remote git@github.com:simonlin661107/tvbox.git refs/heads/main`
  的 SHA 已更新（或 GitHub Pages `https://simonlin661107.github.io/tvbox/basic.json` 可取到新內容）。
- tvbox 遠端同時被改動時同步會拒絕覆寫 → 重試一次（腳本會重新 fetch 並接在最新 main 上）。
- 備援（hook 未生效／新主機）：`bash scripts/sync-site-online.sh HEAD`。

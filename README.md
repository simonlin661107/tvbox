# 線上點播來源

此目錄完整發佈至 <https://github.com/simonlin661107/tvbox> 的 `main`，並由既有 GitHub Pages 提供靜態檔案。

站台登記（來源出處、搬移／移植紀錄、重複處理檢查）見 [SITE_ONLINE.md](SITE_ONLINE.md)；將站台加入 `basic.json` 的完整流程（解析→爬蟲→登記→實機驗證→搜尋矩陣→修復→推送）見 [ADD_SITE.md](ADD_SITE.md)；未修復問題見 [basic_refs/UNFIXED.md](basic_refs/UNFIXED.md)。

## App 預設來源

```text
https://simonlin661107.github.io/tvbox/basic.json
```

另有 18+ 獨立配置（30 站；自帶與 `basic.json` 相同的 `spider`／parses／flags，可獨立載入）：

```text
https://simonlin661107.github.io/tvbox/basic18.json
```

`basic.json` 現含 **91 站**（2026-12-03）：第二批從 mix.json 搬入 567、人人、360影视、廣播迷、博看、兔小貝、虎牙、快看、廠長與天涯十站（博看優先改寫為獨立 `bookan.js`，其他沿用既有引擎／JAR；mix.json 同步移除十站 11 個條目、最終 144 條目）。18+／直播十九站先自 `direct18.json`／`temp18.json` 併入 basic.json，同日抽離為獨立 **`basic18.json` 19 站**（15 個 18+ 走 drpy2＋per-site 規則、直播 `lf_live_min.js`、ss直播 qist drpy2、vnzyz／jingpinx 採集直連；自帶與 `basic.json` 相同的 `spider`／parses／flags），兩來源配置事後移除。第二批驗證與限制見 [十站報告](basic_refs/DEC02B_ADDED_SITES.md)（360 播放未通過、兔小貝裝置逾時、部分音訊裝置實播待確認）；18+ 批次以載入／首頁／播放抽測為準，未跑完整六項＋多語言矩陣。2026-12-02 第四批將 `mix18.json` 十四站全部併入 `basic18.json`（19→32）後移除該配置：Jable 改由專屬 `js/jable.js` 取代 drpy2 版（三層優先序；修復搜尋呼叫基底未實作方法：新增卡片解析＋多候選策略，搜尋／詳情／播放抽測通過）、300分类 用 per-site `jar/h.jar`＋`lib/300分类.json`（`do=parse` 端到端嗅探 m3u8 通過）、十二採集直連；十四站皆通過載入／首頁／分類／搜尋／詳情／播放全抽測；91md／bt4 上游 example.com 佔位、madouse 樣品 404、jable 三群組分類 0 筆三項已於同日複測修復（91md／bt4 真實 CDN m3u8 200、madouse 現行檔 200、jable 14 分類全有影片），移入 UNFIXED「已於本輪修復」，仍未跑完整多語言矩陣。2026-12-03 依需求只留點播：移除 `basic.json` 廣播迷FM、虎牙直播（33→31）、`basic18.json` 直播、ss直播（32→30）與兩檔空的 `lives` 欄位；`basic18.json` 改為 18+ 獨立 30 站配置，`base.json` 同步 33→31；basic_refs 移除五個直播爬蟲檔案（`js/huya.js`、`lib/广播迷FM.js`、`lib/lf_live_min.js`、`js/lf_live1.txt`、`lib/ss直播.js`），qist drpy2 因 360影视 保留、`js/spider.js` 基底因 jable 保留。同日第五批自 mix.json 搬入十個點播站（31→41，mix 92→82）：5 站 drpy2＋`basic_refs/lib/` 規則（去看吧／A8音乐／农民影视／UrleBird[飞]／开眼视频；規則自 site_file 複製、六個不再被引用的 site_file 目錄移除）、红果短剧 新 `basic_refs/py/` 自足 Python 爬蟲（Chaquopy；本輪爬蟲端放寬 4 處 `v1_` vid 閘門，見 UNFIXED §13）、星芽短剧 per-site `jar/spider.qist_tvbox.jar`、光影／视界／剧圈 per-site `jar/fan.txt`（csp_T4Guard／csp_App99Guard／csp_AppSxGuard）。六項實機測試 8 站通過（皆 h264+aac 三秒解碼），红果短剧 播放暫不可用（上游 `multi_video_model` 端點 200 空體）、剧圈 整站空；九類多語言搜尋矩陣：红果 9/9、星芽 8/9、视界 7/9、去看吧 4/9、A8 1/9、光影 0/9、剧圈 0/9——三項伺服器端問題登記於 UNFIXED §11–§13。同日第六批自 mix.json 再搬入五十個點播站（41→91、mix 82→32）：8 站 drpy2＋`basic_refs/lib/` 規則（6V新版[磁]／DJ音乐／好趣网／有声绘本网／百忙无果／网易公版影像／路漫漫／酷6網）、6 個 `basic_refs/py/` 自足 Python 爬蟲（Chaquopy：Didahd／Ncat／OleLive／TVB云播／世界听书／华谊影视；本目錄 1→7）、26 個 per-site `jar/spider.qist_tvbox.jar`、9 個 per-site `jar/fan.txt`（csp_*Guard）、1 個 per-site `jar/h.jar`＋`basic_refs/ext/酷云.json`（csp_XBiubiu；`ext/` 本目錄首入）；十五個不再被引用的 site_file 目錄移除（360yingshi／guanyuan360js 保留）。驗證依第三／四批抽樣級：91 站載入全 ok（重啟 3 秒）；全鏈 7 站通過（蜻蜓FM mp3 音訊／Ncat／华谊／旺旺 m3u8／TVB云播 mp4／奶酪本機代理／fyyy／酷云 web 播放頁）、6V新版[磁] Quark 網盤；九類矩陣：华谊 5/9、酷云 4/9、fyyy 精確匹配可用、旺旺 0/9；未修復 4 項（路漫漫／星辰影视／奥特整站空 §14–§16、旺旺搜尋 §17）UNFIXED 13→17 項；`base.json` 同步為 91 站鏡像。

以下為前一批 23 站歷史：`量子` 同源整合至既有 `lzi_json` 並保留 25 分類白名單；新增靈虎 per-site JAR，`荐片`／`荐片_2` 同源整合為單一 `basic_refs/js/jianpian.js`，提供七分類、短劇與篩選，失效 CDN 線路移至後方。多語言搜尋、裝置播放與限制見 [本輪驗證](basic_refs/DEC02_ADDED_SITES.md)，搜尋精準度及上游 CDN 問題見 `UNFIXED.md`。以下為原有 21 站組成：`ikun资源` 專屬 Type-3 JS、十個 Type-1 JSON 與兩個 Type-0 XML 採集站（`暴風`＝`bfzyapi.com`，2026-12-02 合併自 `bfzy_json`／暴风采集——同域名且實測 `?ac=list`≡預設、功能完全等價，故只留一站）、六個由同一 JAR 移植之 Type-3 JS 站點，以及 2026-12-01 新增的 `drpy_js_量子资源`（drpy2 引擎，host `cj.lzcaiji.com`，與 lzi_json 的 `cj.lziapi.com` 為不同站）與 `csp_Ikanbot`（per-site `basic_refs/jar/XYQ.jar`，`v.aikanbot.com`）。採集站點維持 `base.json` 的協定與搜尋開關；索尼、好看短劇原本關閉搜尋，沒有擅自啟用。

ikun 相對引用 `./basic_refs/js/ikun.js`，直接存取 `https://www.ikunzy.com/api.php/provide/vod/`，使用 App 內建同步 `req`，不依賴外部 JS library 或 JAR。咕嚕、王子、七貓、河馬、圍觀、好看則各自引用 `./basic_refs/js/` 下的獨立 ES module（`gulu.js`、`appget.js`、`qimao.js`、`hema.js`、`weiguan.js`、`haokan.js`），由 `spider.qist_tvbox.jar`（MD5：`22f033e29be68cd8aac3280c364903f8`）逐站移植，零外部 JS library 或 JAR 依賴。`drpy_js_量子资源` 引用 drpy2 引擎 `./basic_refs/lib/drpy2.min.js`＋規則檔 `./basic_refs/lib/量子资源.js`（drpy2 的 import 閉包 `cheerio.min.js`／`crypto-js.js`／`jsencrypt.js`／`gbk.js`／`js/模板.js` 亦一併複製於 `basic_refs/`）；`csp_Ikanbot` 用 per-site `./basic_refs/jar/XYQ.jar`（MD5：`705ba6e23c4384c37a11dd904727520b`）、`灵虎` 用 `./basic_refs/jar/linghu.jar`（MD5：`d2ea80e962c55269b7f4af26cefc3afc`）。設定現含全域 `spider` 欄位（`./basic_refs/jar/spider.jar`，MD5：`57c11a47cbedc6ff3cd1eea22dad3a86`）：drpy2 引擎站的 `pdfh`／`pdfa`／`pd` 等 QuickJS 全域變數由該 jar 在建 context 時注入（缺它 drpy2 站會回空首頁）；8 個零外部依賴 JS 站引用到它只是多一層 host 能力、行為不變；`js/jable.js` 另引用 `js/spider.js` 基底及其 lib 閉包。沿用的引擎／JAR／規則檔複製自 `reference_file/`／`site_file/`；虎牙（2026-12-03 已移除）專屬 JS 的四行 import 當時改為本機相對引用並帶入依賴（`js/spider.js` 基底因 jable 仍引用而保留），博看 `bookan.js` 則為新寫零外部依賴爬蟲，不能一概稱為逐位副本。仍被其他配置引用的原檔保留；七個已無任何配置引用的站台目錄已清除。兩配置 `check_refs.py` 合計 bad 0。

爬蟲提供分類選單、首頁影片、分類分頁、中文搜尋、詳情／集數與播放結果。分類使用預設 API（`ac=detail` 不回傳分類），其他影片查詢使用 `ac=detail`；媒體 URL 直放，非媒體網址交由 App 嗅探，不保證一定可解析。

驗證指令（從主專案根目錄執行）：

```sh
node --test android_app/tests/ikun.test.mjs
IKUN_LIVE=1 node --test android_app/tests/ikun.test.mjs
```

即時測試需要網路、`curl`、`ffprobe` 與 `ffmpeg`；會存取原站並解碼兩個樣本各 8 秒。Node 測試以同步 HTTP mock／curl 模擬 `req`，不等同 Android QuickJS bridge 實測。另已在 Mi 9T Pro 使用本機配置完成 QuickJS 載入、分類、中文搜尋、詳情、「海豹小子」與「雪王來了！」第 1／2 集播放抽測。搜尋加入有限繁簡轉換、空白與駝峰回退，最多三個請求，不做跨語言翻譯；26 組即時比較見 `basic_refs/IKUN_SEARCH_RESULTS.md`。2026-11-27 已改為依 `type_pid` 隱藏有子分類的父節點，只顯示葉分類（包含沒有子分類的獨立分類），不合併影片、不增加首頁請求；即時回應由 53 類縮減為 48 類。這不保證每個葉分類都有影片。App `/media` 執行緒問題仍未修復，本輪不修改 App。實機證據與限制詳見 `basic_refs/TEST_RESULTS.md`。

## 媒體問題追查（2026-11-27）

- 索尼原先 404 的作品重新取得詳情後，首末集均通過串流探測；合計三部作品、五筆媒體均取得 H.264／AAC，原失敗首集另通過約 3 秒解碼（74 frames）。本次未重現 404，不代表由本輪程式修復或全站均正常。
- 极速三部作品、五筆媒體均失敗；網域 TLS 1.3 握手與憑證驗證成功，但媒體 HTTP 請求中斷（HTTP/2 回報 444，HTTP/1.1 空回應），ffprobe 顯示 TLS pull 錯誤。尚無已驗證的爬蟲／設定修正，未停用憑證驗證。
- 本輪未修改 App 或兩站設定、未測 Android 播放與索尼搜尋。詳見 [媒體診斷報告](basic_refs/MEDIA_DIAGNOSIS.md) 與 [去敏證據](basic_refs/MEDIA_DIAGNOSIS.json)。以下為先前歷史快照，與本次結果分開記錄。

## 多站點驗證結果（2026-11-26 快照）

- 十二個採集站均取得分類及詳情；1,122 次 API 請求中，943 次非空成功、165 次成功零筆、14 次解析失敗（均為索尼搜尋 HTTP 200 非 JSON）。十站樣本通過 3 秒解碼；索尼樣本 HTTP 404，极速樣本 TLS 失敗，尚未修復。詳見 [十二站報告](basic_refs/MULTISITE_RESULTS.md)。
- 六個 JAR 站點經 Android `/spider` 取得分類、分類影片、詳情、集數及播放網址；六站樣本均通過主機 3 秒解碼，**不等同六站都已完成 Android 播放器畫面驗證**。七貓、圍觀、好看首頁沒有推薦影片；四站有模糊搜尋／推薦回退限制。詳見 [實機爬蟲報告](basic_refs/DEVICE_RESULTS.md)。
- 量子 JSON／XML、暴風對不可能匹配的查詢仍回傳影片；不以非空回應證明搜尋正確，也不保證外語別名可被索引。

重現指令（會存取公開服務並更新報告）：

```sh
IKUN_SEARCH_LIVE=1 node android_app/tests/ikun-search-live.mjs
python3 -I android_app/tests/multisite-live.py --LIVE
# 先載入實機設定並建立 adb forward，再執行：
python3 -I android_app/tests/multisite-device.py --live
```

所有驗證均為有限抽樣，不代表全部影片、完整長片、所有集數、跨地區網路或自動連播通過。更新 `base.json` 不會自動修改 `basic.json`，兩者為獨立設定。

## 同步方式

在主專案根目錄啟用版本控制中的 Git hook（新主機需執行一次）：

```sh
git config --local core.hooksPath .githooks
```

之後照常提交與推送主專案：

```sh
git add -A
git commit -m "更新點播來源"
git push
```

推送主專案 `main` 前，hook 會執行 `scripts/sync-site-online.sh`，將該次提交中 `site_online/` 的完整 Git tree 發佈至 `tvbox/main`。不發佈未提交或被 Git 忽略的本機檔案；不修改主專案的工作區或分支；兩邊皆使用一般 push，不強制覆寫歷史。

這是單向鏡像：直接在 `tvbox` 儲存庫修改的檔案，會在下次同步時被主專案已提交的 `site_online/` 內容取代。請以主專案此目錄為唯一維護來源。若目標遠端同時有更新導致 push 被拒絕，請重新執行同步。

也可在主專案根目錄手動重試同步：

```sh
bash scripts/sync-site-online.sh
```

兩次 push 不是原子操作：若來源儲存庫推送成功、主專案推送失敗，修正問題後再次 `git push` 即可。來源同步失敗時，hook 會中止主專案 push，避免默默漏同步。

Git hook 只在有啟用它的本機生效；GitHub 網頁修改或其他主機推送不會自動觸發。兩個儲存庫都必須具備 SSH 推送權限。GitHub Pages 部署與快取更新可能需要數分鐘。

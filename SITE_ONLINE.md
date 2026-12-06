# 站台登記（site_online）

本檔是 site_online 所有站台的**登記簿**：來源出處、加入／搬移／移植紀錄、目前狀態。
**處理任何站台之前，先查本檔**（按 key、站台名、域名、爬蟲檔搜尋）；確認未處理過才開始，
完成後必須把結果登記進本檔，避免相同站台被重複處理。

- 加入站台的完整流程：`ADD_SITE.md`
- 未修復問題：`basic_refs/UNFIXED.md`（本檔只記狀態，細節以該檔為準）
- 搬移／驗證工具：`tools/`（用法見 `tools/README.md`）

## 基本點播（basic.json 122 站＋basic18.json 30 站）

2026-12-02 第二批從 mix.json 搬入十站（567、人人、360影视、廣播迷、博看、兔小貝、虎牙、快看、廠長、天涯）；第三批自 `direct18.json`／`temp18.json` 搬入 18+／直播十九站（15 自 direct18、4 自 temp18，兩配置事後移除），同日抽離為獨立 `basic18.json`（`basic.json` 回復 33 站）。**完成抽樣驗證不代表全部功能通過**：360 官源播放 3/6 可播（抖音／優酷／乐视 jx 解析 403）；兔小貝裝置逾時與博看音訊實播已於 2026-12-02 複測回復；18+ 批次以載入／首頁／播放抽測為準（未跑完整六項＋多語言矩陣），詳見 `basic_refs/DEC02B_ADDED_SITES.md`。`basic.json` 現組成為 13 採集站（11 JSON＋2 XML）、10 專屬 JS 站、17 drpy2 站、45 per-site JAR 站、7 Python（Chaquopy）站；`basic18.json` 為 30 站（14 drpy2 18+、專屬 JS `js/jable.js`、per-site JAR `jar/h.jar` 300分类、vnzyz／jingpinx 與 mix18 十二站採集直連），自足——`spider`／parses（52）／flags（61）與 `basic.json` 相同，可由 GitHub Pages 獨立載入。2026-12-03 依需求只留點播：移除 `basic.json` 廣播迷FM、虎牙直播（33→31）與 `basic18.json` 直播、ss直播（32→30），兩檔空的 `lives` 欄位一併移除，`base.json` 同步移除同兩站（33→31）；basic_refs 移除五個直播爬蟲檔案（`js/huya.js`、`lib/广播迷FM.js`、`lib/lf_live_min.js`、`js/lf_live1.txt`、`lib/ss直播.js`），qist drpy2 引擎因 360影视 保留、`js/spider.js` 基底因 jable 保留；廣播迷FM 的 UNFIXED §11 隨站結清。2026-12-03 第五批自 mix.json 搬入十個點播站（mix 92→82）：5 個 drpy2 站（去看吧／A8音乐／农民影视／UrleBird[飞]／开眼视频；規則自 site_file 複製至 `basic_refs/lib/`、六個不再被引用的 site_file 目錄移除）、红果短剧（新增 `basic_refs/py/` 目錄，Chaquopy 自足爬蟲，本輪爬蟲端放寬 4 處 `v1_` vid 閘門）、星芽短剧（per-site `jar/spider.qist_tvbox.jar`，csp_ShortXingya）、光影／视界／剧圈（per-site `jar/fan.txt`，csp_T4Guard／csp_App99Guard／csp_AppSxGuard）。六項實測 8 站通過（h264+aac 三秒解碼），红果短剧播放等上游（UNFIXED §13）、剧圈整站空（§11）、光影搜尋空（§12）。2026-12-03 第六批自 mix.json 再搬入五十個點播站（mix 82→32；8 drpy2＋6 Python＋26 qist JAR＋9 fan.txt JAR＋1 h.jar，十五個 site_file 目錄移除）：抽樣級驗證，全鏈 7 站通過（含蜻蜓FM 音訊、TVB云播 mp4）、搜尋 华谊 5/9／酷云 4/9 健康，未修復 4 項（§14 路漫漫／§15 星辰影视／§16 奥特 整站空、§17 旺旺影视 搜尋）。2026-12-04 複測 basic18 300分类：246 分類中 143 站端空（含首分類精品海外）→ UNFIXED §18，未修復 17→18 項。2026-12-06 第七批將 mix.json 剩餘 32 站全數處理（mix 32→0；basic.json 91→92）：新增 半日99（csp_App99、per-site `jar/spider.qist_tvbox.jar`）；360影视 由 drpy2 升級為站台專屬 `js/sp360.js`（key `drpy_js_360影视`→`360影视`，搜尋 parser 相容三種回應結構、純數字 id 改自 URL 取 token）；兔小贝 由 drpy2 升級為 per-site `jar/XYQ.jar`＋`lib/兔小贝.json`（key `drpy_js_兔小贝`→`兔小贝`，mix 兔小贝2 併入）；立播 ext 併入 mix 版 `from:"4k|auto"`；其餘 28 站確認 basic 已有同服務版本而移除；92 站 `do=load` 全 ok，抽樣複測 预告 首頁／搜尋 30 秒 cap 逾時、蜻蜓FM 首頁回空 → UNFIXED §19–§20，未修復 18→20 項。2026-12-06 第八批將 temp.json 剩餘 54 站全數處理（temp 54→0；basic.json 92→122）：31 站新入 basic.json（30 新增＋6V新版[磁] 原地升級 drpy2→專屬 `js/xb6v.js`）——哔哩哔哩系 13 站（bilibili 專屬 `js/bilibili.js`；哔哩／哔哩视频／相声／小品／戏曲 per-site `jar/spider.qist_tvbox.jar`；MTV／少儿教育／小学课堂／初中课堂／高中课堂／Bili／Biliych per-site `jar/fan.txt`＋7 個 `ext/*_netease.json`）、drpy2 官源系 7 站（优酷／看了么／茶杯狐／新闪雷／哔哩影视／奇珍异兽〔qist 引擎副本新入 basic_refs〕／斗鱼直播〔二级爬蟲修復〕）、qist 短剧/体育 5 站（果果短剧／金牌影视／瓜子体育／咖啡体育／球通体育）、fan 直播回放 3 站（多多／吃瓜／alllive）、alist 專屬 `js/alist.min.js`＋`ext/alist.json`、酷狗（頂層 `spider` jar，csp_Kugou）；其餘 23 筆 temp 移除（18 筆同服務變體併入上述 31 站、5 筆 basic 已有：360影视／兔小贝／河马短剧／FirstAid→Aid／天涯采集）。122 站 `do=load` 全 ok，抽樣複測 24 站通過（bilibili 九類矩陣 9/9、茶杯狐 8/9、金牌影视 8/9、奇珍异兽 7/9），斗鱼／优酷／看了么／多多 登記 UNFIXED §21–§24、哔哩／alist／瓜子体育 輕量註記 §25–§27（未修復 20→27 項）；`site_file/` 剩餘 15 個站台目錄全數移除（清空）。basic.json 現組成為 13 採集站（11 JSON＋2 XML）、13 專屬 JS 站、23 drpy2 站、65 per-site JAR 站（qist 39＋fan 22＋XYQ 2＋linghu 1＋h.jar 1）、7 Python（Chaquopy）站、1 頂層 `spider` jar 站（酷狗）。下段為前一批歷史組成。

App 預設來源（GitHub Pages `basic.json`）。12 個採集站（JSON/XML 直連；`暴風`＝bfzyapi.com，
2026-12-02 合併同域的 `bfzy_json`）、7 個零外部依賴本機爬蟲站
（`basic_refs/js/`）、1 個 drpy2 引擎站（`drpy_js_量子资源`）、1 個 per-site JAR 站
（`csp_Ikanbot`），以及 2026-12-02 新增的靈虎 per-site JAR 與薦片整合 JS。獨立 JS 合計 8 站、per-site JAR 合計 2 站。全域 `spider`＝`./basic_refs/jar/spider.jar`
（MD5 57c11a47…；2026-12-01 補上欄位，2026-12-02 起改用此自足副本，原
`reference_file/jar/spider.jar` 保留供其他配置）：drpy2 引擎站的 QuickJS context 由它注入 `pd/pdfa/pdfh/pdfl`
（模組體評估時即引用，缺 jar 會回空首頁）；7 個零依賴 JS 站不引用這些變數，
有 jar 只是多一層 host 能力。

| 站台 (key) | 名稱 | 類型 | 爬蟲／API | 來源出處 | 加入 (commit) | 狀態 |
|---|---|---|---|---|---|---|
| ikun资源 | ikun资源(JS) | 3 | `./basic_refs/js/ikun.js` | 自寫 JS：直接存取 ikunzy.com MacCMS API，零外部依賴 | 2026-11-26 (3dc6118) | 正常。搜尋含繁簡轉換、空白／駝峰回退（≤3 請求）；`type_pid` 葉分類過濾（53→48 類）。搜尋比較見 `basic_refs/IKUN_SEARCH_RESULTS.md`，實機證據見 `basic_refs/TEST_RESULTS.md` |
| lzi_json | 量子(JSON) | 1 | `cj.lziapi.com` | 採集站；2026-12-02 吸收 mix.json `量子` 的 25 分類白名單，未增重複站 | 2026-11-26 (3dc6118) | 分類／分頁／42 集／lzm3u8 三秒解碼及 Android 播放通過。搜尋為模糊／別名匹配；本輪負向查詢 0 筆，不代表全部查詢精準。見 `basic_refs/DEC02_ADDED_SITES.md` |
| ffzy_json | 非凡(JSON) | 1 | `ffzy.tv` | 同上 | 2026-11-26 (3dc6118) | 正常 |
| 360资源 | 360资源(JSON) | 1 | `360zy.com` | 同上 | 2026-11-26 (3dc6118) | 正常 |
| 索尼 | 索尼(JSON) | 1 | `suoniapi.com` | 同上 | 2026-11-26 (3dc6118) | **未修復**：MacCMS 後台未啟用搜尋（`searchable=0` 正確）；2026-12-02 複測播放 m3u8 200 正常。UNFIXED.md §3 |
| jszy_json | 极速资源(JSON) | 1 | `jszyapi.com`（需瀏覽器 UA `header`） | 同上；UA 修正 2026-12-01 (473e5da) | 2026-11-26 (3dc6118) | **未修復**：媒體 CDN `vv.jisuzyv.com` 大範圍封鎖（host 一律 444、裝置 0 字節斷連，2026-12-02 複測未變）；目錄 API 正常。UNFIXED.md §2 |
| lzi_xml | 量子(XML) | 0 | `cj.lziapi.com .../at/xml/` | 同上 | 2026-11-26 (3dc6118) | 正常 |
| ffzy_xml | 非凡(XML) | 0 | `cj.ffzyapi.com .../at/xml/` | 同上 | 2026-11-26 (3dc6118) | 正常 |
| uku_json | U酷资源(JSON) | 1 | `api.ukuapi.com` | 同上 | 2026-11-26 (3dc6118) | 正常 |
| dytt_json | 电影天堂(JSON) | 1 | `caiji.dyttzyapi.com` | 同上 | 2026-11-26 (3dc6118) | 正常 |
| 咕噜 | 咕噜 • APP | 3 | `./basic_refs/js/gulu.js` | `spider.qist_tvbox.jar`（site_sources/qist_tvbox，MD5 22f033e2…）csp_Gulu 移植 | 2026-12-01 (7192d2f) | **已修復**：伺服器端「登記版本白名單」門檻，boot 版本 2.1.2→2.1.9 (dfedc95)；實機分類／搜尋／詳細／播放全通過。可能再發：重跑版本矩陣（已登記：1.0.0／2.1.9／2.3.0／9.9.9）。見 UNFIXED.md「已於本輪修復」 |
| 王子 | 王子 • APP | 3 | `./basic_refs/js/appget.js`（`ext.url` app.95112475.xyz） | 同上，csp_AppGet 移植 | 2026-12-01 (7192d2f) | **部分恢復（2026-12-07 複測）**：原域名停放已解除——首頁 2 組推薦＋6 分類、分類「电影」30 筆、搜尋 20 筆皆正常；但 `vodDetail` 對全部 id 回 `vod:null`，詳情／播放鏈仍斷（伺服器端）。UNFIXED.md §1 |
| 七猫短剧 | 七猫 • 短剧 | 3 | `./basic_refs/js/qimao.js` | 同上，csp_ShortQimao 移植 | 2026-12-01 (7192d2f) | 正常（154 分類、搜尋／75 集／h264+aac 解碼皆通過） |
| 河马短剧 | 河马 • 短剧 | 3 | `./basic_refs/js/hema.js` | 同上，csp_ShortHema 移植 | 2026-12-01 (7192d2f) | **已修復**：播放線路 1→3 可切換備援（河马 hevc／河马2 txonlmfvideo h264／河马3 mfvideo h264，dfedc95） |
| 围观短剧 | 围观 • 短剧 | 3 | `./basic_refs/js/weiguan.js` | 同上，csp_ShortWeiguan 移植 | 2026-12-01 (7192d2f) | 正常（hevc+aac 解碼通過） |
| 好看短剧 | 好看 • 短剧 | 3 | `./basic_refs/js/haokan.js` | 同上，csp_ShortHaokan 移植 | 2026-12-01 (7192d2f) | **未修復（非必需）**：搜尋是 sugs 提示介面，未登入狀態無回傳（2026-12-02 複測該端點現回 404；`searchable=0` 正確）；瀏覽／詳情／播放正常。UNFIXED.md §4 |
| bfzy_json | 暴风采集(JSON) | 1 | `bfzyapi.com` | 採集站 | 2026-11-26 (3dc6118) | **已合併入 `暴風`（2026-12-02）**：同域名 `bfzyapi.com`；實測 `?ac=list`≡預設（首頁 total／分類／影片完全相同）、`changeable` 現版 App 無 UI 消費者 → 兩站功能 100% 等價，保留功能超集且為使用者 mix.json 命名的 `暴風`，本條自 basic.json 移除（`base.json`／`direct.json` 仍各自保留此站做對照） |
| baidu_json | 百度采集(JSON) | 1 | `api.apibdzy.com` | 採集站 | 2026-11-26 (3dc6118) | 正常 |
| cjff_json | 非凡采集(JSON) | 1 | `cj.ffzyapi.com` | 採集站 | 2026-11-26 (3dc6118) | 正常 |
| 暴風 | 暴風(JSON) | 1 | `bfzyapi.com/...?ac=list` | 使用者 mix.json；2026-12-02 吸收同域 `bfzy_json`（暴风采集）成 basic.json 唯一 bfzyapi.com 站（`?ac=list`≡預設、`changeable:1` 保留：現版 App 不消費但其他 TVBox 客戶端可能使用） | 2026-12-01 (9462d1c) | 正常。49 分類；搜尋矩陣 9 組皆相關；m3u8 直放 1280×720 3 秒解碼通過 |
| drpy_js_量子资源 | 量子资源(JS) | 3 | `./basic_refs/lib/drpy2.min.js`＋ext `./basic_refs/lib/量子资源.js`（2026-12-02 自 reference_file／site_file 複製，原檔保留） | 使用者 mix.json；host `cj.lzcaiji.com`（與 lzi_json 的 `cj.lziapi.com` 為不同站）；drpy2 引擎，**依賴全域 `spider` jar 注入 `pdfh/pdfa/pd`** | 2026-12-01 (本輪) | 正常。8 分類／59 集；lzm3u8 經 WebView 嗅探取得簽名 m3u8＋UA/Referer header；1280×720 3 秒解碼通過 |
| csp_Ikanbot | Ikanbot • APP | 3 | `csp_Ikanbot`（XYQ.jar 內建）＋ext `https://v.aikanbot.com` | 使用者 mix.json；per-site jar `./basic_refs/jar/XYQ.jar`（MD5 705ba6e2…，2026-12-02 自 reference_file 複製，原檔保留） | 2026-12-01 (本輪) | 正常。4 tabs（電影/劇集/榜單/片單）；搜尋矩陣 9 組皆相關；線路依作品不同（lz/xl/gs/js…），lz 線路 1920×1080 3 秒解碼通過 |
| 灵虎 | 灵虎｜APP | 3 | `csp_AppGet`＋`./basic_refs/jar/linghu.jar`（MD5 d2ea80e9…，2026-12-02 自 site_file 複製改名，原檔保留） | mix.json；發布入口 `bind.315999.xyz/89.txt`；沿用既有 JAR | 2026-12-02（本輪） | 8 分類／兩頁各 30 筆／十組搜尋／7 線 42 集樣本／柚子線路三秒解碼與 Android 播放通過；部分詞匹配限制見報告 |
| 荐片 | 荐片 • 整合(JS) | 3 | `./basic_refs/js/jianpian.js`；API `www.zxfmj.com`／`fan123.zxfmj.com` | mix.json `荐片`（JPJGuard）＋`荐片_2`（JianPian）同源整合；直接 JSON 契約移植 | 2026-12-02（本輪） | 七分類／篩選／短劇與一般詳情／JY 線路解碼與 Android 播放通過。**未完全修復**：搜尋可能回無關片單、部分上游 CDN 失效（已降序；2026-12-02 複測預設首線 `vip.dytt-cinema.com` m3u8 200 可播）；FTP/P2P 未驗證。UNFIXED.md §5–6 |
| 荐片_2 | 荐片 • 磁力 | — | 原 `csp_JianPian` | 與薦片同源；空 base 初始化問題改由直接 API 驗證取代 | 2026-12-02（本輪） | **已合併入 `荐片`，不另列站**；保留短劇與篩選能力，不保留失效的獨立設定 |
| 量子 | 影视 • 量子[直连] | — | `cj.lziapi.com` | mix.json | 2026-12-02（本輪） | **已整合入 `lzi_json`，不另列站**；25 分類白名單已保留 |

### 2026-12-02 第二批十站登記

以下均由 mix.json 搬入；爬蟲與依賴以 `./basic_refs/...` 相對引用。六項功能與搜尋抽樣細節見 `basic_refs/DEC02B_ADDED_SITES.md`。

| key | 實作／來源 | 狀態 |
|---|---|---|
| drpy_js_567电影院 | drpy2＋`lib/567电影院.js`；原 site_file 規則 | 第二線解碼通過；第一線 CDN `vv.jisuzyv.com` 失敗（2026-12-02 複測未變），UNFIXED §8 |
| drpy_js_人人影视 | drpy2＋`lib/人人影视.js`；原 site_file 規則 | 主機 1080p 解碼與 Android 動態畫面通過 |
| 360影视 | 360影视(JS) | 2026-12-06 第七批升級為站台專屬 `./basic_refs/js/sp360.js`（自 site_file/360yingshi 複製改寫：import 深度改 `../../reference_file/`、搜尋 parser 三支路 fallback 相容 `longData.rows`／`longData` 直陣列／`video.dy`、缺 `en_id` 時自頁面 URL 取 token；原 qist drpy2＋`lib/360影视.js` 移除）；原 guanyuan360js | **2026-12-06 六項複測**：home 30／category 35／搜尋 简中 35／繁中 8／韓 0（無錯誤）／詳情多官源線路（imgo／youku／qiyi／qq／leshi）／官源頁 200（parse:1 web-sniff）；官源播放 3/6 可播（愛奇藝／騰訊／芒果 m3u8 200；抖音／優酷／乐视 經 cfys jx 解析 403，2026-12-02 複測），UNFIXED §7 |
| drpy_js_广播迷FM | drpy2＋`lib/广播迷FM.js` | 主機音訊解碼通過；直播 m3u8 短命 URL（2026-12-02 複測 404）、Android 實播證據不足，UNFIXED §11；**2026-12-03 自 basic.json 移除（直播性质），`lib/广播迷FM.js` 隨之移除、§11 結清** |
| 博看听书 | 新寫零外部依賴 `js/bookan.js`；直接 API 契約取代 drpy 與 csp 兩版 | 11 分類／分頁／搜尋／32 集／aac 解碼通過；**已修復（2026-12-02 複測）**：音訊 m4a 200 可實播，移入 UNFIXED「已於本輪修復」（分類 1317 站端 system error 為單一分類、爬蟲明確報錯非偽造空資料） |
| 兔小贝 | 兔小贝 | 2026-12-06 第七批升級為 `csp_XYQHiker`＋per-site `jar/XYQ.jar`（MD5 705ba6e2…）＋ext `lib/兔小贝.json`（自 mix 兔小贝2 的 site_file/tuxiaobei{,2}xyqh 複製；原 drpy2 規則 `lib/兔小贝.js` 移除；style rect 1.597） | **2026-12-06 複測**：搜尋「故事」3 筆／詳情為直連 mp4（resource-cdn.tuxiaobei.com）Range 206 可播；原主機 720p 解碼與裝置逾時修復紀錄（2026-12-02）保留 |
| huya | `js/huya.js` 專屬爬蟲；原 site_file 版改四行相對 import，依賴一併複製 | 分類／搜尋／詳情／1080p 解碼與裝置播放抽測通過；**2026-12-03 自 basic.json 移除（直播性质），`js/huya.js` 隨之移除（`js/spider.js` 基底因 jable 保留）** |
| drpy_js_快看 | drpy2＋`lib/快看.js` | **已恢復（2026-12-07 複測）**：home 6 分類、四分類（dianying／lianxuju／zongyi／dongman）各 30 筆、詳情 6 條播放線路；原「電視劇佔位」已補回內容；搜尋關閉。UNFIXED.md「已於本輪修復」（原 §9） |
| 厂长影视 | `csp_Czsapp`＋`jar/spider.qist_tvbox.jar`；沿用原 JAR | 四樣本兩個解碼成功；部分作品失敗（2026-12-02 複測《峽谷》m3u8 200 可播、先前兩失敗作品不在現行目錄），搜尋關閉，UNFIXED §10 |
| 天涯采集 | Type-1 `tyyszy.com` API | 葉分類／分頁／1080p 解碼與 Android 動態畫面通過；搜尋關閉 |

### 2026-12-02 第三批 18+／直播十九站登記

以下自 `direct18.json`（15 站）與 `temp18.json`（直播／ss直播／vnzyz／jingpinx 4 站；Missav 與 direct18 重複，保留 direct18 版）先併入 `basic.json`（52 站），2026-12-02 同日抽離為獨立 `basic18.json`（`basic.json` 回復 33 站）；爬蟲一律複製至 `basic_refs/` 以 `./basic_refs/...` 相對引用（自足規則），原 `site_file/` 與 `reference_file/` 副本保留供其他配置。本批為**載入／首頁／播放抽測**（`do=load` `basic.json` 52 站、`basic18.json` 19 站皆 `ok:true`；XNXX 搜尋 36 筆→詳情→m3u8 播放、越南／精品下 採集→m3u8 播放通過；直播兩站為群組式直播流，`do=category` 回群組佔位非 VOD 清單），未跑完整六項＋多語言矩陣。

| key | 名稱 | 實作／來源 | 狀態（抽測） |
|---|---|---|---|
| drpy_js_18AVDirect1 | 18AV | drpy2＋`lib/18AVDirect.js`；自 direct18 | 首頁 120 筆通過 |
| drpy_js_CableAVSearchFix2 | CableAV | drpy2＋`lib/CableAVSearchFix2.js` | **2026-12-04 上游解析修復**：選單改站台真實 7 標籤頁（`/t/*`＋`?page=N` 分頁）、修一級模板字串 regex 轉義坍縮（QuickJS invalid flags 崩潰）、播放改嗅 `v2-player` iframe 之 m3u8（parse:0）、推薦改 `data-src`、搜尋相容 `id` 前置卡片；實機 7 分類×2 頁各 12 筆 0 缺、搜尋 3 組關鍵詞、詳情、播放 m3u8 200 全過 |
| drpy_js_JableSearchFix7 | Jable | drpy2＋`lib/JableSearchFix7.js` | 已載入；**2026-12-02 第四批改由專屬 `js/jable.js` 取代**（三層優先序 ①＞③），規則檔隨之移除，見下 |
| drpy_js_Missav | Missav | drpy2＋`lib/Missav.js`（direct18 版；temp18 missav2 版移除） | 首頁 24 筆通過 |
| drpy_js_PornhubSearchPlayFix1 | Pornhub | drpy2＋`lib/PornhubSearchPlayFix1.js` | **2026-12-06 縮圖＋播放修復**：縮圖 `vod_pic` 全補 `@Referer=https://www.pornhub.com/`（phncdn 縮圖無 Referer 回 403）；播放 `lazy` 已帶 `user-agent`＋`referer`＋`origin`（TS 段裸請求 410、帶 UA+Referer 200，App `setDefaultRequestProperties` 套用到 master/variant/TS 全鏈）；實機首頁／分類／搜尋（35/35）／詳情縮圖皆帶 `@Referer`、`do=parse` 回 UA+Referer、HLS master/variant/TS 全 200 |
| drpy_js_YouPorn | YouPorn | drpy2＋`lib/YouPorn.js` | **2026-12-06 縮圖＋播放修復**：縮圖 `vod_pic`／`pic_url` 全補 `@Referer=https://www.youporn.com/`（ypncdn 縮圖無 Referer 回 403、UA+Referer 206）；播放 `lazy` 已帶 `user-agent`＋`referer`＋`origin`（em-h-ph.ypncdn.com HLS master/variant/TS 全 200/206）；實機首頁 48–50 筆、縮圖皆帶 `@Referer`、`do=play` 解析 master.m3u8 200 |
| drpy_js_PornOne | PornOne | drpy2＋`lib/PornOne.js` | 已載入 |
| drpy_js_XVideosSearchPlayFix1 | XVideos | drpy2＋`lib/XVideosSearchPlayFix1.js` | 已載入 |
| drpy_js_XNXX | XNXX | drpy2＋`lib/XNXX.js` | 搜尋 36→詳情→m3u8 播放通過 |
| drpy_js_HQPorner | HQPorner | drpy2＋`lib/HQPorner.js` | **2026-12-06 診斷：Cloudflare JS challenge**：`m.`／`www.hqporner.com` 全路徑（首頁／分類／影片／robots／sitemap）403「Just a moment...」（server=cloudflare，裝置＋主機、行動＋桌面 UA 皆然）；播放器 mydaddy.cc 為 nginx 403、bigcdn.cc 不可達；規則結構正確但入口被站端硬擋，縮圖已補 `@Referer`（擋解除後生效），見 UNFIXED.md §28 |
| drpy_js_Beeg | Beeg | drpy2＋`lib/Beeg.js` | 已載入 |
| drpy_js_SpankBang | SpankBang | drpy2＋`lib/SpankBang.js` | 已載入 |
| drpy_js_XHamster | xHamster | drpy2＋`lib/XHamster.js` | **2026-12-06 縮圖＋播放複測**：縮圖 `vod_pic` 全補 `@Referer=https://xhamster.com/`（xhcdn 無 Referer 亦 206，屬一致性保險；少數特定檔為 CDN 逐檔 403、站端不穩）；播放 `lazy` 已帶 `user-agent`＋`referer`＋`origin`（video-nss.xhcdn.com master/variant 200）；實機首頁 50 筆、縮圖帶 `@Referer`、`do=play` 解析 master.m3u8 |
| drpy_js_AstalaVR | AstalaVR | drpy2＋`lib/AstalaVR.js`（含內嵌 click 腳本） | 已載入 |
| drpy_js_Eporner | Eporner | drpy2＋`lib/Eporner.js`（含內嵌 click 腳本） | 已載入 |
| lf_js_lf_live | 直播 | 自訂直播 spider `lib/lf_live_min.js`＋`js/lf_live1.txt`；自 temp18 zhibo | 群組式直播流；分組清單通過；**2026-12-03 自 basic18.json 移除，`lib/lf_live_min.js`＋`js/lf_live1.txt` 隨之移除** |
| drpy_js_ss直播 | ss直播 | qist drpy2＋`lib/ss直播.js`；自 temp18 sszhibo | 群組式直播流；all 群組佔位；**2026-12-03 自 basic18.json 移除，`lib/ss直播.js` 隨之移除（qist drpy2 引擎因 360影视 保留）** |
| vnzyz.com | 💕越南(直连) | Type-1 採集 `https://vnzyz.com/...`；自 temp18 | 首頁 20→m3u8 播放通過 |
| jingpinx.com | ★精品下(直连) | Type-1 採集 `http://www.jingpinx.com/...` | 搜尋 20→m3u8 播放通過 |

### 2026-12-02 第四批 mix18 十四站登記

以下自 `mix18.json` 全部搬入 `basic18.json`（19→32）後移除該配置（原檔只有 `spider`＋sites，無 parses／flags；`spider` 與 basic18 相同）。爬蟲一律複製至 `basic_refs/` 以 `./basic_refs/...` 相對引用（自足規則）：jable 由 `site_file/jable/js/jable.js` 複製改寫為 `basic_refs/js/jable.js`；300分类用 per-site `basic_refs/jar/h.jar`（自 `reference_file/jar/h.jar` 複製、原檔保留供 mix.json 酷云）＋`basic_refs/lib/300分类.json`（自 `site_file/300fenlei/` 複製）；其餘 12 站為 type-1 遠端採集 URL。`site_file/jable/`、`site_file/300fenlei/` 與不再被引用的 `basic_refs/lib/JableSearchFix7.js` 移除。本批為**載入／首頁／分類／搜尋／詳情／播放全抽測**（14 站 `do=load`／`do=home`／`do=category`／`do=search`／`do=detail`／`do=play` 皆 `ok:true`；十站 m3u8 樣品主機端 200、300分类 `do=parse` 嗅探實 m3u8 200；91md／bt4 m3u8 為上游 example.com 佔位、madouse 樣品 404、jable 三個群組分類 0 筆 → UNFIXED §13–15；2026-12-02 複測三項皆已恢復：91md／bt4 回傳真實 CDN m3u8 200、madouse 現行檔 m3u8 200、jable 改抓 /categories/ 12 個真實子分類後 14 分類全有影片＋六項抽測通過，移入「已於本輪修復」），未跑完整多語言搜尋矩陣。

| key | 名稱 | 實作／來源 | 狀態（抽測） |
|---|---|---|---|
| jable | 🔞┃Jable┃🔞 | `js/jable.js` 專屬爬蟲（優先序①；取代第三批 drpy2 `JableSearchFix7`）。原 site_file 版搜尋呼叫基底未實作方法（回 0 筆），修復：搜尋卡片解析 `div.video-img-box`＋多候選策略（原文／去空白／AV 碼三變體／標點前段／結尾女優名／中文三切片）＋標題與集數行名稱乾淨化 | 首頁 41／「新片優先」「熱度優先」各 24／搜尋 三上悠亚 24、nana 24、AV 碼精準優先／詳情直連 m3u8／播放 `ok:true` 通過。**已修復（2026-12-02）**：setClasses 改為只保留新片／熱度清單頁＋自 /categories/ 索引抓 12 個真實子分類 → 14 分類全有影片（各 24 筆），原三群組導覽頁 0 筆移除；搜尋／詳情／播放複測通過，UNFIXED §15 移入「已於本輪修復」 |
| csp_XYQHiker_300分类 | 300分类 | `csp_XYQHiker`＋per-site `jar/h.jar`＋`lib/300分类.json`（皆複製至 basic_refs/） | 246 分類／搜尋 50／詳情 PTT.sex `.video`→播放 `ok:true`→`do=parse` 嗅探 thm3u8.co m3u8 200 通過；首分類「精品海外」站端 0 筆；2026-12-04 複測 246 分類中 143 站端空（含精品海外）、103 正常 → UNFIXED §18 |
| 91md | 🥈91md | Type-1 `91md.me/.../from/mdm3u8/` | 20 分類／30 筆／搜尋 麻豆 30／**已修復（2026-12-02 複測）**：m3u8 恢復真實 CDN（t27.cdn2020.com 200、9913B），原 example.com 佔位已解決，UNFIXED §13 移入「已於本輪修復」 |
| 鲨鱼 | 🥈鲨鱼 | Type-1 `shayuapi.com` | 22 分類／搜尋 20／m3u8 200 通過 |
| 155zy.com | ♥155(直连) | Type-1 `155api.com` | 24 分類／搜尋 20／m3u8 200 通過 |
| jkunzy.com | 💕jkun(直连) | Type-1 `jkunzyapi.com` | 25 分類／搜尋 20／m3u8 200 通過 |
| lebozy.com | 💕乐播(直连) | Type-1 `lbapi9.com` | 17 分類／搜尋 14–20／m3u8 200 通過 |
| senlinzy.com | ♥森林(直连) | Type-1 `slapibf.com` | 42 分類／搜尋 20／m3u8 200 通過 |
| didizy.com | ♥滴滴(直连) | Type-1 `api.ddapi.cc` | 28 分類／搜尋 20／m3u8 200 通過 |
| laosebizy.com | 💕老色逼(直连) | Type-1 `apilsbzy1.com` | 25 分類／10 筆／搜尋 10／m3u8 200 通過 |
| fhapi9.com | ★废柴(直连) | Type-1 `fhapi9.com` | 32 分類／搜尋 16–20／m3u8 200 通過 |
| madouse.la | ★魔法(直连) | Type-1 `madouse.la` | 8 分類／30 筆／搜尋 30／**已修復（2026-12-02 複測）**：原 2026-08 樣品 404 屬 CDN 檔案輪替，現行檔 m3u8 200（7006B），UNFIXED §14 移入「已於本輪修復」 |
| lajiaozy.com | 辣椒(FQ) | Type-1 `apilj.com .../at/json/` | 30 分類／搜尋 20／m3u8 200 通過 |
| bt4.cc | ★91麻豆②(直连) | Type-1 `bt4.cc/.../from/mdm3u8/`（與 91md 同源） | 20 分類／30 筆／搜尋 麻豆 30／m3u8 同 91md 已恢復真實 CDN 200（2026-12-02 複測），UNFIXED §13 移入「已於本輪修復」 |

### 2026-12-03 第五批 mix 十点播站登记

以下十站全部自 mix.json（92→82）搬入，走完 ADD_SITE 流程：六項實機功能測試＋九類多語言搜尋矩陣（繁中／简中／EN／日文／韩文／长／短／空格／混搭；第三／四批僅抽測，本批為完整矩陣）。爬蟲依自足規則複製至 `basic_refs/`；六個不再被引用的 site_file 目錄（yingshinongminyingshijs／yingshiurlebirdfeijs／yingshikaiyanshipinjs／dongmanqukanbajs／yinpina8yinyuejs／hongguoduanju）移除。

| key | 名稱 | 實作／來源 | 狀態（六項＋矩陣） |
|---|---|---|---|
| drpy_js_去看吧 | 动漫|去看吧 | drpy2＋`lib/去看吧.js`（原 site_file 規則複製） | 六項通過（m3u8 1444s，h264+aac 三秒解碼）；搜尋 4/9（繁／简／EN／短 各 10 筆；日／韩／长／空格／混搭 0——站方索引以精確匹配為主） |
| drpy_js_A8音乐 | A8音乐 | drpy2＋`lib/A8音乐.js` | 六項通過（m3u8 497s）；搜尋 1/9（短「周」14 筆；周杰倫／jay chou 0——不在站方索引） |
| drpy_js_农民 | 农民影视 | drpy2＋`lib/农民影视.js` | 六項通過（線路③ m3u8 1501s）；`searchable=0`（站方無搜尋）；host `vip.wwgz.cn:5200` 與 mix.json 旺旺影视（csp_Wwys）同 host，basic.json 內無重複站 |
| drpy_js_UrleBird[飞] | UrleBird[飞] | drpy2＋`lib/UrleBird[飞].js` | 六項通過（直連 mp4 106s）；`searchable=0` |
| drpy_js_开眼 | 开眼视频 | drpy2＋`lib/开眼视频.js` | 六項通過（kaiyan playUrl 111s）；`searchable=0` |
| 红果短剧 | 红果•短剧（shortdrama） | 新 `basic_refs/py/红果短剧.py`（Chaquopy；本目錄首入） | 首頁（filters，real-drama 24 筆）／詳情（集數 token）／搜尋 9/9 皆通過；播放：本機流服務（127.0.0.1:10010 `/hg.mp4`）已可建立，但上游 `multi_video_model` 端點 200 空體（volc-dcdn）→502，UNFIXED §13；本輪爬蟲端放寬 4 處 `v1_` vid 閘門（原 `.isdigit()` 恒判 `v1_<hex>` 畸形、落入「parse:1＋首頁 URL」回退） |
| 星芽短剧 | 星芽•短剧（shortdrama） | per-site `jar/spider.qist_tvbox.jar`（csp_ShortXingya；複製自 reference_file，原檔保留） | 六項通過（直連 mp4 186s，h264+aac 三秒解碼）；搜尋 8/9（韩 0） |
| 光影 | 🌞光影┃不卡 | per-site `jar/fan.txt`（csp_T4Guard；複製自 reference_file，原檔保留） | 首頁 20 筆／播放 m3u8 6010s 通過；搜尋 9 類全 0（含單字短查詢），伺服器端，UNFIXED §12；`changeable=0` |
| 视界 | 🌸茉莉┃多线 | per-site `jar/fan.txt`（csp_App99Guard） | 首頁 11 筆／播放 m3u8 5417s 通過；搜尋 7/9（韩／长 0），基本健康 |
| 剧圈 | 🐻剧圈┃多线 | per-site `jar/fan.txt`（csp_AppSxGuard；配置與 `site_sources/qist_tvbox/fty.json` 逐位相同） | **已恢復（2026-12-07 複測）**：home 140 筆、搜尋「斗破」20 筆、詳情直連 m3u8（tyyszywvod.com，200、含 #EXTM3U 與 .ts）；原整站空（UNFIXED §11）已結清，移入「已於本輪修復」 |

### 2026-12-03 第六批 mix 五十点播站登记

以下五十站全部自 mix.json（82→32）搬入，走完 ADD_SITE 流程。爬蟲依三層優先序／自足規則：8 個 drpy2 站（規則自 site_file 複製至 `basic_refs/lib/`）、6 個 Chaquopy 自足爬蟲（`site_file/*/py` 複製至 `basic_refs/py/`，本目錄 1→7 個）、26 個 per-site `jar/spider.qist_tvbox.jar`（csp_*）、9 個 per-site `jar/fan.txt`（csp_*Guard）、1 個 per-site `jar/h.jar`＋`ext/酷云.json`（csp_XBiubiu，`basic_refs/ext/` 本目錄首入）；十五個不再被引用的 site_file 目錄移除。驗證依第三／四批抽樣級：91 站 `do=load` 全 `ok:true`（重啟 3 秒載入完成）＋每組抽樣 home／category／search／detail／play／媒體（Range 256KB 內容型）；全鏈實測通過 7 站（蜻蜓FM 音訊、Ncat／华谊影视／旺旺影视 m3u8、TVB云播 mp4、奶酪本機代理 m3u8、fyyy／酷云 web 播放頁）、6V新版[磁] Quark 網盤；九類搜尋矩陣：华谊影视 5/9、酷云 4/9、fyyy 精確匹配可用、旺旺影视 0/9（UNFIXED §17）；未修復 4 項：路漫漫（§14）／星辰影视（§15）／奥特（§16）整站空、旺旺影视（§17）搜尋。

| key | 名稱 | 爬蟲／API | 實作／來源 | 狀態（抽樣） |
|---|---|---|---|---|
| drpy_js_6V新版[磁] | 磁力 \| 6V新版[js] | ./basic_refs/lib/drpy2.min.js | drpy2＋規則 `lib/6V新版[磁].js` | 抽測：載入 ok；播放解析為 Quark 網盤連結（App 端 Quark parser）；**2026-12-06 第八批升級為站台專屬 `js/xb6v.js`**（key 改 `6V新版[磁]`、規則檔移除，見第八批登記） |
| drpy_js_DJ音乐 | 音频 \| DJ音乐[js] | ./basic_refs/lib/drpy2.min.js | drpy2＋規則 `lib/DJ音乐.js` | 抽測未覆蓋（載入 ok） |
| drpy_js_好趣网 | 电视 \| 好趣网[js] | ./basic_refs/lib/drpy2.min.js | drpy2＋規則 `lib/好趣网.js` | 抽測未覆蓋（載入 ok） |
| drpy_js_有声绘本网 | 少儿 \| 有声绘本[js] | ./basic_refs/lib/drpy2.min.js | drpy2＋規則 `lib/有声绘本网.js` | 抽測未覆蓋（載入 ok） |
| drpy_js_百忙无果 | 官源 \| 芒果[js] | ./basic_refs/lib/drpy2.min.js | drpy2＋規則 `lib/百忙无果.js` | 抽測未覆蓋（載入 ok） |
| drpy_js_网易公版影像 | 聚合 \| 网易公版[js] | ./basic_refs/lib/drpy2.min.js | drpy2＋規則 `lib/网易公版影像.js` | 抽測未覆蓋（載入 ok） |
| drpy_js_路漫漫 | 动漫 \| 路漫漫[js] | ./basic_refs/lib/drpy2.min.js | drpy2＋規則 `lib/路漫漫.js` | 6 分類皆 `no_data` 佔位／空 list，整站暫空；伺服器端，UNFIXED §14 |
| drpy_js_酷6网 | 聚合 \| 酷6网[js] | ./basic_refs/lib/drpy2.min.js | drpy2＋規則 `lib/酷6网.js` | 抽測未覆蓋（載入 ok） |
| Didahd | 嘀嗒影视 | ./basic_refs/py/Didahd.py | Chaquopy `py/Didahd.py` | 抽測未覆蓋（載入 ok） |
| Ncat | 网飞猫 | ./basic_refs/py/Ncat.py | Chaquopy `py/Ncat.py` | 全鏈通過：home→detail→play→m3u8 200（vnd.apple.mpegurl） |
| OleLive | 欧乐影院 • 外 | ./basic_refs/py/OleLive.py | Chaquopy `py/OleLive.py` | 抽測未覆蓋（載入 ok） |
| TVB云播 | TVB云播 | ./basic_refs/py/TVB云播.py | Chaquopy `py/TVB云播.py` | 全鏈通過：play→`不为人知的故事 01_1080p.mp4` 206（video/mp4，percent-encode 後確認） |
| 世界听书 | 世界 • 听书 | ./basic_refs/py/世界听书.py | Chaquopy `py/世界听书.py` | 抽測未覆蓋（載入 ok） |
| 华谊影视 | 华谊 • 影视 | ./basic_refs/py/华谊影视.py | Chaquopy `py/华谊影视.py` | 全鏈通過：play→m3u8 200（蓝光4K）；九類矩陣 5/9（繁／简／EN／短／空格 各 21 筆） |
| fyyy | 飞宇影院 | csp_XBPQ | per-site `jar/spider.qist_tvbox.jar` | 播放 web 頁（ntfeiyu.com，App 端解析）；搜尋精確匹配可用（自題「女子」1 筆） |
| 番社动漫 | 番社 • 动漫 | csp_XBPQ | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 瓜子影视 | 瓜子 • 影视 | csp_Gz360 | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 一起影视 | 一起 • APP | csp_AppYQK | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 布布 | 布布 • APP | csp_YunDuo | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 韩圈 | 韩圈 • APP | csp_Hxq | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 蓝鹰 | 蓝鹰 • APP | csp_AppQi | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 蓝鸟 | 蓝鸟 • APP | csp_AppQi | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 茉莉Get | 茉莉 • APP | csp_AppGet | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 移动 | 移动 • 4K | csp_Yidong4K | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 星辰影视 | 星辰 • 影视 | csp_XingChen | per-site `jar/spider.qist_tvbox.jar` | 5 分類（電影～短劇）皆空 list，整站暫空；伺服器端，UNFIXED §15 |
| 飞娱影视 | 飞娱 • 影视 | csp_Feiyu | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 旺旺影视 | 旺旺 • 影视 | csp_Wwys | per-site `jar/spider.qist_tvbox.jar` | 全鏈通過：play→m3u8 206；搜尋 9 類通用詞 0/9＋自身首頁標題 0 → UNFIXED §17 |
| 独播影视 | 独播 • 影视 | csp_Duboku | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 骚火影视 | 骚火 • 影视 | csp_SaoHuo | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 稀饭 | 稀饭 • 动漫 | csp_AnimeXifan | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 巴士动漫 | 巴士 • 动漫 | csp_AnimeBashi | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 吉里动漫 | 吉里 • 动漫 | csp_AnimeGiri | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 花子动漫 | 花子 • 动漫 | csp_AnimeHuazi | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 呦呦DJ | 呦呦 • DJ | csp_Djuu | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 蜻蜓FM | 蜻蜓 • FM | csp_QingtingFM | per-site `jar/spider.qist_tvbox.jar` | 全鏈通過：分類（廣東）→detail→play→`lhttp-hw.qtfm.cn/live/1259/64k.mp3` 200（audio/mpeg）；**2026-12-06 第七批複測**：home 快速回空（49ms、無錯誤）、搜尋 历史 13 筆 932ms → 首頁／推薦池站端空，UNFIXED §20 |
| 听友听书 | 听友 • 听书 | csp_TingTingyou | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 戏曲多多 | 戏曲 • 多多 | csp_AppLY | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 贝乐虎 | 贝乐虎 • 儿童 | csp_BeiLeHu | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 养生堂 | 养生 • 知识 | csp_YST | per-site `jar/spider.qist_tvbox.jar` | 抽測未覆蓋（載入 ok） |
| 预告 | 新片 • 预告 | csp_YGP | per-site `jar/spider.qist_tvbox.jar` | **2026-12-07 複測**：home／搜尋「电影」皆在 30 秒內回 ok=True 但 0 筆（2026-12-06 曾逾 30 秒 cap，現轉為快速空回應，仍伺服器端），UNFIXED §19；候選改 fan.txt `csp_YGPGuard` 版（mix 原 YGP 條目） |
| Dm84 | 🚌巴士┃动漫 | csp_Dm84Guard | per-site `jar/fan.txt` | 抽測未覆蓋（載入 ok） |
| 糯米 | 🍓糯米┃秒播 | csp_NmyswvGuard | per-site `jar/fan.txt` | 抽測未覆蓋（載入 ok） |
| 立播 | 🌟立播┃不卡 | csp_LibvioGuard | per-site `jar/fan.txt` | **2026-12-06 第七批**：ext 併入 mix 版 `from:"4k|auto"`（Cloud-drive／siteUrl 未變）；home 12 筆 401ms／搜尋 电影 10 筆 ok |
| 比特 | 🍄比特┃手机 | csp_BttwooGuard | per-site `jar/fan.txt` | 抽測未覆蓋（載入 ok） |
| 奥特 | 🏝奥特┃多线 | csp_AueteGuard | per-site `jar/fan.txt` | home 有 5 頂層 filters（Movie/Tv/Zy/Dm/qita＋子項）；Movie 分類（含 sub-filter 變體）皆空 → UNFIXED §16 |
| Aid | 🚑急救┃教学 | csp_FirstAidGuard | per-site `jar/fan.txt` | 抽測未覆蓋（載入 ok） |
| MTV1 | 🎙️易听┃音乐 | csp_MusicGuard | per-site `jar/fan.txt` | 抽測未覆蓋（載入 ok） |
| 奶酪 | 🧀奶酪┃秒播 | csp_T4Guard | per-site `jar/fan.txt` | 全鏈通過：play→本機代理 m3u8 200（vip.dytt-kan.com 上遊） |
| 有声小说 | 🎧有声┃小说 | csp_YueTingGuard | per-site `jar/fan.txt` | 抽測未覆蓋（載入 ok） |
| csp_XBiu_酷云 | 🍀酷云(XB) | csp_XBiubiu | per-site `jar/h.jar`＋`ext/酷云.json` | 播放 web 頁（kuyun123.com，App 端解析）；九類矩陣 4/9（繁／简 253、EN 3、短 500） |

### 2026-12-06 第八批 temp 五十四站登记

以下 31 站全部自 temp.json（54→0）入 basic.json，走完 ADD_SITE 流程。54 筆中 31 筆升入 basic.json（30 個新增 key＋6V新版[磁] 原地升級〔key `drpy_js_6V新版[磁]`→`6V新版[磁]`、api drpy2→專屬 `js/xb6v.js`〕）；其餘 23 筆移除——5 筆 basic 已有同服務版本（360影视→`360影视`、兔小贝→`兔小贝`、河马短剧→`河马短剧`〔皆第七批〕、FirstAid→`Aid`、天涯采集→`天涯采集`〔同 tyyszy.com〕），18 筆同服務變體併入上述 31 站（MTV／少儿教育／小学课堂／初中课堂／高中教育之 tvbox.txt 版與 _2/_3/_4 變體 14 筆→7 個 fan.txt 教育/MV 站、哔哩 bili2 jar 版與哔哩合集 2 筆→`哔哩`、闪雷 shanleimp4 版與闪雷_2 2 筆→`drpy_js_新闪雷`）。爬蟲依三層優先序／自足規則：3 站臺專屬 JS（bilibili／alist／6V新版[磁]）、7 站 drpy2（6 站用 qist 引擎 `basic_refs/lib/drpy2.min.qist_tvbox.js`〔自 `reference_file/lib/` 原檔複製、basic_refs 首入〕、斗鱼直播用 `basic_refs/lib/drpy2.min.js` 並修復二级爬蟲）、10 站 per-site `jar/spider.qist_tvbox.jar`、10 站 per-site `jar/fan.txt`、1 站頂層 `spider` jar（酷狗）；`basic_refs/ext/` 新入 9 檔（bili.json／alist.json＋7 個 `*_netease.json`）；site_file/ 剩餘 15 個站台目錄全數移除（清空）。驗證依第六／七批抽樣級：122 站 `do=load` 全 `ok:true`（重啟 3 秒）；九類多語言矩陣代表站 bilibili 9/9、茶杯狐 8/9、金牌影视 8/9、奇珍异兽 7/9；24 站通過，斗鱼／优酷／看了么／多多 登記 UNFIXED §21–§24、哔哩／alist／瓜子体育 輕量註記 §25–§27（未修復 20→27 項）。

| key | 名稱 | 爬蟲／API | 實作／來源 | 狀態（抽樣） |
|---|---|---|---|---|
| bilibili | 🏰┃哔哩哔哩┃🏰 | ./basic_refs/js/bilibili.js | 站台專屬 JS（優先序①）；自 site_file/bilibili 複製、import 深度改 `../../reference_file/`（`spider.qist_tvbox_cat_tjs.js`＋`lib/{utils,cat,vod}.js` 成 basic.json 間接依賴）；ext box＋cookie | 九類矩陣 9/9 通過；home／category／搜尋／詳情／播放全鏈正常 |
| 哔哩 | 哔哩 | csp_Bili | per-site `jar/spider.qist_tvbox.jar`＋`ext/bili.json`＋cookie；temp 三變體（tvbox.txt 版 csp_Bili、bili2 custom_spider.jar 版、哔哩合集 n/cookie 版）併入 | 瀏覽鏈（home→category→詳情）正常；搜尋 WBI 簽名偶發 0 筆（同日複測 20/20 成功）、`searchable=0` → UNFIXED §25 輕量註記 |
| 哔哩视频 | 哔哩 • 视频 | csp_BiliYS | per-site qist jar＋cookie ext | 全鏈通過 |
| 哔哩哔哩相声 | 哔哩 • 相声 | csp_Bili | per-site qist jar＋ext `n:哔哩相声`＋cookie | 通過（相声分類） |
| 哔哩哔哩小品 | 哔哩 • 小品 | csp_Bili | per-site qist jar＋ext `n:哔哩小品`＋cookie | 通過（小品分類） |
| 哔哩哔哩戏曲 | 哔哩 • 戏曲 | csp_Bili | per-site qist jar＋ext `n:哔哩戏曲`＋cookie | 通過（戏曲分類） |
| MTV | 🎶明星┃MV | csp_BiliGuard | per-site `jar/fan.txt`＋`ext/明星_netease.json`；temp 三變體（tvbox.txt 版＋fan 版 2）併入 | 通過（MV 分類） |
| 少儿教育 | 📚少儿┃教育 | csp_BiliGuard | per-site `jar/fan.txt`＋`ext/少儿_netease.json`；temp 三變體併入 | 通過 |
| 小学课堂 | 📚小学┃课堂 | csp_BiliGuard | per-site `jar/fan.txt`＋`ext/小学_netease.json`；temp 三變體併入 | 通過 |
| 初中课堂 | 📚初中┃课堂 | csp_BiliGuard | per-site `jar/fan.txt`＋`ext/初中_netease.json`；temp 四變體併入 | 通過 |
| 高中课堂 | 📚高中┃课堂 | csp_BiliGuard | per-site `jar/fan.txt`＋`ext/高中_netease.json`；temp 四變體併入 | 通過 |
| Biliych | 🅱哔哔演唱会┃弹幕 | csp_BiliGuard | per-site `jar/fan.txt`＋`ext/演唱会_netease.json`；temp 兩變體併入 | 通過 |
| Bili | 🅱哔哔合集┃弹幕 | csp_BiliGuard | per-site `jar/fan.txt`＋`ext/合集_netease.json`；temp 兩變體併入 | 通過 |
| drpy_js_奇珍异兽 | 官源 \| 爱奇艺[js] | ./basic_refs/lib/drpy2.min.qist_tvbox.js | drpy2 qist 引擎＋`lib/奇珍异兽.js`（官源爱奇艺） | 九類矩陣 7/9 通過 |
| drpy_js_优酷 | 官源 \| 优酷[js] | ./basic_refs/lib/drpy2.min.qist_tvbox.js | drpy2 qist 引擎＋`lib/优酷.js`（官源）；播放 lazy 先直取址（jx:0）、失敗回退封面頁 web 嗅探（jx:1）；**2026-12-07 修 `lib/优酷.js` 二级非自家源分支補 vod_name（自 `serisesList[0].title`）＋vod_pic** | UNFIXED §22（2026-12-07 更新）：分類/首頁上游改版（`/category/*` 302→webhome、`category/data` 403/204）、裝置端搜尋 NPE（主機同 URL 200）、詳情標題已補；搜尋 id 為上游 API URL、封面頁嗅探未深驗 |
| drpy_js_看了么 | 影视 \| 看了么[js] | ./basic_refs/lib/drpy2.min.qist_tvbox.js | drpy2 qist 引擎＋`lib/看了么.js`；`searchable=0` | UNFIXED §23：五分類皆「無數據,防無限請求」佔位（home 15 筆正常） |
| drpy_js_茶杯狐 | 茶杯狐 • cupfox.in[js] | ./basic_refs/lib/drpy2.min.qist_tvbox.js | drpy2 qist 引擎＋`lib/茶杯狐.js`（原 temp cupfox_in 站） | 九類矩陣 8/9 通過 |
| drpy_js_新闪雷 | 新闪雷 • MP4[js] | ./basic_refs/lib/drpy2.min.qist_tvbox.js | drpy2 qist 引擎＋`lib/新闪雷.js`（原規則 678.js；temp 闪雷 shanleimp4 版與闪雷_2 併入）；WebView 嗅探 | 全鏈通過（WebView 嗅 m3u8） |
| 斗鱼 | 🐟斗鱼┃直播 | ./basic_refs/lib/drpy2.min.js | drpy2＋`lib/斗鱼直播.js`（原 temp 斗鱼js 遠端 gitlab drpy2 引擎改本機）；本輪二级修復：`match(/roomId=(\d+)/)` 房間 id fallback、QuickJS 模板字串雙背斜線轉義、六條 `/huya/` 備援線 | UNFIXED §21：第三方 JustLive 服務 down（瀏覽／搜尋正常、播放取址可能失敗）；詳情回 6 條解析線 |
| drpy_js_哔哩影视 | 弹幕 \| 哔哩影视[js] | ./basic_refs/lib/drpy2.min.qist_tvbox.js | drpy2 qist 引擎＋`lib/哔哩影视.js`；`searchable=0` | 通過（弹幕哔哩影视） |
| 果果短剧 | 果果 • 短剧 | csp_XBPQ | per-site qist jar＋ext（請求頭／編碼／分類／分類url） | 通過 |
| 金牌影视 | 金牌 • 影视 | csp_Jpys | per-site qist jar＋ext m.jiabaide.cn | 九類矩陣 8/9 通過 |
| 瓜子体育 | 瓜子 • 体育 | csp_SportsGuazi | per-site qist jar；`searchable=0` | UNFIXED §27 輕量註記：未知 tid 回 NPE（有效 tid 20/20/6/16 筆正常） |
| 咖啡体育 | 咖啡 • 体育 | csp_SportsKafei | per-site qist jar | 通過 |
| 球通体育 | 球通 • 体育 | csp_SportQiutong | per-site qist jar | 通過 |
| 多多 | 🏀多多┃回放 | csp_DoubaoGuard | per-site `jar/fan.txt`；`searchable=0` | UNFIXED §24：home 回 HTML（JSONException）、搜尋 0 筆，整站暫不可用 |
| 吃瓜 | 🏐吃瓜┃看球 | csp_LiveGzGuard | per-site `jar/fan.txt` | home 20 筆＋詳情通過；未開賽賽事播放空（資料性） |
| alllive | 🎮一直播┃直播 | csp_AllliveGuard | per-site `jar/fan.txt`＋ext token | 三級導覽（home→huya/douyu/bilibili/sou→遊戲分類 `vod_tag=folder`→房間）；房間詳情 5 條 huya flv 直線可播 |
| alist | 网盘 \| Alist(JS) | ./basic_refs/js/alist.min.js | 站台專屬 JS（自足，import 兄弟檔 `mod.js` fuzzy-match／`sortName.js` 拼音排序）＋`ext/alist.json`（9 個 alist 伺服器）；**2026-12-07 搜尋改 JSON API `/api/fs/search?keywords&page&per_page`（page/per_page 皆必需），web 頁解析為回退** | 瀏覽鏈全通；UNFIXED §26（2026-12-07 更新）：搜尋機制已修、預設 searchDriver（🌊七米蓝）為電子書倉庫故影音關鍵字 0 筆屬內容、ECVE 同 API 回 mp4 可驗證；`searchable=0` |
| 6V新版[磁] | 磁力 \| 6V新版(JS) | ./basic_refs/js/xb6v.js | 由 drpy2 升級為站台專屬 JS（key `drpy_js_6V新版[磁]`→`6V新版[磁]`）；自 site_file/cilixin6v 複製、import 改 `../../reference_file/` 成間接依賴；原規則檔 `lib/6V新版[磁].js` 移除 | Quark 網盤播放正常（App 端 Quark parser，2026-12-06 複測） |
| 酷狗 | 音频 \| 酷狗 | csp_Kugou | 無 per-site jar，csp 類別由頂層 `spider`（`./basic_refs/jar/spider.jar`）載入；`searchable=0` | 分類 21/26/16 筆正常 |

`base.json` 原為 `basic.json` 的 JAR 版對照檔（APP 站走全域 JAR 內的 csp_* 爬蟲、ikun 為
JSON 直連），用作移植 A/B 驗證；現已同步為 `basic.json` 的全量鏡像（同樣引用
`./basic_refs/...`、`spider` 同為 `./basic_refs/jar/spider.jar`），2026-12-03 隨直播移除同步移除廣播迷FM、虎牙（33→31 站），同日第六批隨 `basic.json` 同步為 91 站全量鏡像（31→91），2026-12-06 第七批再同步 91→92 站；2026-12-06 第八批再同步 92→122 站（現為 122 站全量鏡像，`cmp` 確認與 `basic.json` 逐位相同）。

## 其他配置

| 配置 | 站數 | 本機檔案站 | 備註 |
|---|---|---|---|
| `basic18.json` | 30 | 14 18+ 站 `basic_refs/lib/drpy2.min.js`＋per-site 規則；專屬 `basic_refs/js/jable.js`；300分类 `basic_refs/jar/h.jar`＋`lib/300分类.json`；14 遠端 URL（vnzyz／jingpinx＋mix18 十二站） | 2026-12-02 自 `basic.json` 抽離（52→33、19 站），同日併入 mix18 十四站（19→32）；2026-12-03 移除直播、ss直播兩站（32→30）與空的 `lives` 欄位；自足：`spider`／parses（52）／flags（61）與 `basic.json` 相同；GitHub Pages `https://simonlin661107.github.io/tvbox/basic18.json` 可獨立載入；2026-12-04 複測 300分类 246 分類中 143 站端空 → UNFIXED §18 |
| `direct.json` | 13 | —（12 採集站，全遠端 URL） | 採集站子集；全域 `spider.jar` |
| `direct18.json` | ~~15~~ 0 | 18+ 站；**2026-12-02 已移除**，15 站先併入 `basic.json`，同日抽離至 `basic18.json`（drpy2＋per-site 規則複製至 `basic_refs/lib/`） | 已併入 basic18.json |
| `mix.json` | ~~32~~ 0 | 2026-12-06 第七批 32 站全數處理後 `sites` 清空；`site_file/` 6 個站台目錄（360yingshi、guangboqingtingfmjs、linghuapp、tuxiaobei{,2}xyqh、yingshiliangziziyuanjs）不再被引用而移除；保留 `spider`（`reference_file/jar/spider.jar`）／parses（52）／flags（61） | 2026-12-02 使用者自選 144→92（c75a90f）；2026-12-03 第五批十站（92→82）、第六批五十站（82→32）；2026-12-06 第七批剩餘 32 站全處理：新增 半日99、360影视 升級 `basic_refs/js/sp360.js`、兔小贝 升級 XYQ jar、立播 ext 併入 `from:"4k|auto"`、其餘 28 站確認 basic 已有同服務版本而移除；含 parses／flags |
| `mix18.json` | ~~14~~ 0 | `site_file/jable/js/jable.js`；其餘 13 站遠端 URL（91md／鲨鱼／155／jkun／乐播／森林／滴滴／老色逼／废柴／魔法／辣椒／bt4）＋ csp_XYQHiker_300分类；**2026-12-02 已移除**，十四站全部併入 `basic18.json`（jable→`basic_refs/js/jable.js`、h.jar＋300分类.json→`basic_refs/{jar,lib}`、十二採集直連） | 已併入 basic18.json |
| `temp.json` | ~~54~~ 0 | 2026-12-06 第八批 54 站全數處理：31 筆新入 `basic.json`（30 新增＋6V新版[磁] 升級 `js/xb6v.js`）、18 筆同服務變體併入上述 31 站、5 筆 basic 已有移除（360影视／兔小贝／河马短剧／FirstAid→Aid／天涯采集）；原引用 `site_file/` 4 站＋`reference_file/lib/drpy2.min.qist_tvbox.js` 8 站＋1 遠端 gitlab drpy2 皆由 `basic_refs/` 副本承載 | 保留頂層 `spider`（`reference_file/jar/spider.jar`）／parses（52）／flags（61）；sites 已清空 |
| `temp18.json` | ~~5~~ 0 | 直播（lf_live）／ss直播／vnzyz／jingpinx／Missav；**2026-12-02 已移除**，4 站先併入 `basic.json`，同日抽離至 `basic18.json`（Missav 與 direct18 重複，保留 direct18 版） | 已併入 basic18.json |

全域 JAR：`direct*.json`／`mix*.json`／`temp*.json` 使用
`./reference_file/jar/spider.jar`（MD5 57c11a47…）；`basic.json`／`basic18.json` 與 `base.json`
使用自足副本 `./basic_refs/jar/spider.jar`（同一檔案、MD5 相同；`basic.json`／`basic18.json`
自 2026-12-02 起改用，原檔保留供上述配置）。drpy2 引擎站（以及需要 host 注入的 JS 站）依賴它注入
`pd/pdfa/pdfh/pdfl`（`basic.json` 的 `spider` 欄位於 2026-12-01 補上；`basic18.json` 自帶相同欄位）。

`site_file/` 現已清空（0 個站台目錄；2026-12-06 第七批前 21 個、第七批後 15 個）。2026-12-02 第三批移除 18 個僅被 direct18／temp18 引用的 18+／直播目錄（18av、astalavr、beeg、cableav、eporner、hqporner、jabletv、missav、missav2、pornhub、pornone、spankbang、sszhibo、xhamster、xnxx、xvideos、youporn、zhibo）與 `basic_refs/lib/Missav2.js`（temp18 Missav 重複副本）；`guanyuan360js` 仍被 temp.json 引用，保留。第四批再移除 `jable`、`300fenlei` 兩個 18+ 目錄（爬蟲已複製至 `basic_refs/{js,lib}`；`reference_file/jar/h.jar` 原檔保留供 mix.json 酷云）。2026-12-03 第五批移除 6 個隨 mix.json 站台搬走而不再被引用的爬蟲目錄：yingshinongminyingshijs／yingshiurlebirdfeijs／yingshikaiyanshipinjs／dongmanqukanbajs／yinpina8yinyuejs（drpy2 規則檔複製至 `basic_refs/lib/`）與 hongguoduanju（爬蟲複製至 `basic_refs/py/红果短剧.py`）。2026-12-03 第六批再移除十五個隨 mix 站台搬走而不再被引用的目錄：cili6vxinbanjs、dianshihaoquwangjs、didayingshi、dongmanlumanmanjs、guanyuanmangguojs、huayiyingshi、juheku6wangjs、juhewangyigongbanjs、kuyunxb、ouleyingyuanwai、shaoeryoushenghuibenjs、shijietingshu、tvbyunbo、wangfeimao、yinpindjyinyuejs（8 個 drpy2 規則複製至 `basic_refs/lib/`、6 個 Python 複製至 `basic_refs/py/`、kuyunxb 的 ext 複製至 `basic_refs/ext/酷云.json`）；`360yingshi` 與 `guanyuan360js` 暫保留。2026-12-06 第七批再移除 6 個（360yingshi〔sp360 複製至 `basic_refs/js/sp360.js`〕／guangboqingtingfmjs／linghuapp〔linghu.jar 已複製〕／tuxiaobeixyqh＋tuxiaobei2xyqh〔XYQ 配置 `兔小贝.json` 複製至 `basic_refs/lib/`〕／yingshiliangziziyuanjs〔量子资源規則早已複製〕）；`guanyuan360js`（temp.json）保留。2026-12-06 第八批再移除剩餘 15 個站台目錄（bili2、bilibili、chabeihucupfoxin、chuzhongketang2、cilixin6v、danmubiliyingshijs、gaozhongketang2、guanyuan360js、guanyuanaiqiyijs、guanyuanyoukujs、hemaduanju、shanleimp4、wangpanalistjs、xinshanleimp4、yingshikanlemejs；爬蟲皆已複製至 `basic_refs/` 或 basic 已改用副本；temp.json sites 清空後不再被任何配置引用）→ `site_file/` 清空（15→0）。

## 處理紀錄（加入／搬移／移植／修復）

| 日期 | 動作 | 站台／範圍 | 來源 → 去向 | commit |
|---|---|---|---|---|
| 2026-11-26 | 建立 site_online：從 4 個上游鏡像與 TV_Box_Sources 盤點搬移 | 全部配置與 site_file／reference_file | site_sources（qist_tvbox／OK／liuhtt_gaotvbox／2hacc_TVBox）、TV_Box_Sources → site_online | cf3c322、3dc6118 |
| 2026-11-26 | 新增 basic.json（19 站）並實機驗證 12 採集站；ikun 改自寫 JS（繁簡轉換搜尋） | ikun 等 19 站 | ikunzy.com 直連 → `basic_refs/js/ikun.js` | 3dc6118、ef8a44c |
| 2026-11-27/28 | ikun `type_pid` 葉分類過濾（53→48）；媒體診斷（索尼 404 已回復、极速 TLS 中斷）；推送機制（`.githooks/pre-push`＋`scripts/sync-site-online.sh`） | ikun、索尼、jszy | — | 36a5f30 |
| 2026-12-01 | 六個 JAR APP 站移植為獨立 JS | 咕噜／王子／七猫／河马／围观／好看 | `reference_file/jar/spider.qist_tvbox.jar`（csp_Gulu／AppGet／ShortQimao／ShortHema／ShortWeiguan／ShortHaokan）→ `basic_refs/js/{gulu,appget,qimao,hema,weiguan,haokan}.js`；`basic_refs/jar/` 副本移除 | 7192d2f |
| 2026-12-01 | basic.json 19 站實機全量測試（15 通過）；jszy 加瀏覽器 UA 修正 | 全部 19 站 | 報告：`basic_refs/TEST_PLAN.md`、`TEST_REPORT.md` | 473e5da |
| 2026-12-01 | 河马三線路備援；咕噜 2.1.9 版本門檻修復；建立 UNFIXED.md（王子／jszy／索尼／好看未修復） | 河马、咕噜 | — | dfedc95 |
| 2026-12-01 | 建立本登記簿與加入站台流程文件 | 文件 | — | 本檔建立之提交 |
| 2026-12-01 | 新增 3 站：暴風／drpy_js_量子资源／csp_Ikanbot（19→22 站）；`basic.json` 補全域 `spider` 欄位（spider.jar）；文件 `TV/`→`android_app/` 路徑修正 | 暴風、drpy_js_量子资源、csp_Ikanbot | mix.json → basic.json；量子規則檔 `site_file/yingshiliangziziyuanjs/js/量子资源.js` 原地引用（未複製）；XYQ.jar 已在 `reference_file/jar/` | 9462d1c |
| 2026-12-02 | 同域名站合併：`bfzy_json` 吸收入 `暴風`（22→21 站）。實測：bfzyapi.com 對 `?ac=list` 與預設 ac 回傳完全相同（total 174464／49 分類／同 20 影片）；App 對 JSON 站 category/search/detail 一律附加 `ac=detail`（OkHttp `HttpUrl.addQueryParameter` 以 `&` 併入，PHP 取最後一個 ac），`changeable` 無 UI 消費者 → 兩站功能等價，留功能超集 `暴風` | 暴風（absorb bfzy_json） | — | b1c7f14 |
| 2026-12-02 | 量子同源整合至 lzi_json；新增靈虎；薦片兩版整合為單一 JS（21→23 站）；七分類／篩選／短劇與預設線路修正；完成多語言搜尋與裝置播放器抽測 | 量子、灵虎、荐片、荐片_2 | mix.json → basic.json；新增 `basic_refs/js/jianpian.js`；報告 `basic_refs/DEC02_ADDED_SITES.md` | 9a94c57 |
| 2026-12-02 | basic.json 爬蟲引用自足化：drpy2 引擎＋量子規則＋XYQ.jar＋linghu.jar＋全域 spider.jar 由 `reference_file`／`site_file` 複製至 `basic_refs/{lib,jar}`（另補 drpy2 import 閉包 cheerio／crypto-js／jsencrypt／gbk／`js/模板.js`），改 `./basic_refs/...` 相對路徑引用，原檔保留供其他配置；`check_refs.py` bad 0、三改動站實機 home／category／detail／search／play 抽測通過；將「優先專屬獨立爬蟲、做不到才沿用、引用一律複製至 basic_refs/」列入 ADD_SITE.md §3 規則 | drpy_js_量子资源、csp_Ikanbot、灵虎、全域 spider | reference_file/lib＋reference_file/jar＋site_file/linghuapp＋site_file/yingshiliangziziyuanjs → basic_refs/{lib,jar,js} | 406b1db |
| 2026-12-02 | 第三批：18+／直播十九站併入 basic.json（33→52）——direct18.json 15 站＋temp18.json 4 站（直播／ss直播／vnzyz／jingpinx；Missav 重複取 direct18 版）；爬蟲複製至 `basic_refs/{lib,js}` 改相對引用；移除 direct18.json／temp18.json 兩配置、18 個 site_file 目錄、`basic_refs/lib/Missav2.js`；52 站 `do=load` 全 `ok:true`，XNXX／越南／精品下 m3u8 播放通過 | 18AV／CableAV／Jable／Missav／Pornhub／YouPorn／PornOne／XVideos／XNXX／HQPorner／Beeg／SpankBang／xHamster／AstalaVR／Eporner／直播／ss直播／vnzyz／jingpinx | direct18.json／temp18.json → basic.json；site_file 18 目錄與 basic_refs/lib/Missav2.js 移除 | 9d6ed62 |
| 2026-12-02 | 18+／直播十九站自 `basic.json` 抽離為獨立 `basic18.json`（basic.json 52→33、basic18.json 19 站）；basic18.json 自足（`spider`／parses 52／flags 61 與 basic.json 相同、引用皆 `./basic_refs/...`）；兩配置 `do=load` 皆 `ok:true`（basic18 上下文 XNXX 搜尋 36 筆）；basic.json 回復 13 採集＋10 專屬 JS＋7 drpy2＋3 per-site JAR 組成 | 第三批十九站 | basic.json → basic18.json | 2af4fde |
| 2026-12-02 | 第四批：mix18.json 十四站全部併入 `basic18.json`（19→32）後移除該配置；Jable 改由專屬 `basic_refs/js/jable.js` 取代 drpy2 `JableSearchFix7`（三層優先序 ①＞③；修復搜尋呼叫基底未實作方法：新增搜尋卡片解析＋多候選策略＋標題／集數行乾淨化，搜尋／詳情／播放抽測通過）；300分类 用 per-site `jar/h.jar`＋`lib/300分类.json`（複製至 basic_refs/，原檔保留）；十二採集直連照登；十四站 `do=load`／home／category／search／detail／play 全抽測通過（m3u8 十站 200、300分类 parse 200；91md／bt4 example.com 佔位、madouse 樣品 404、jable 三群組分類 0 筆 → UNFIXED §13–15；2026-12-02 複測三項皆已修復，移入「已於本輪修復」）；移除 mix18.json、site_file/jable、site_file/300fenlei、basic_refs/lib/JableSearchFix7.js | jable、csp_XYQHiker_300分类、91md、鲨鱼、155zy.com、jkunzy.com、lebozy.com、senlinzy.com、didizy.com、laosebizy.com、fhapi9.com、madouse.la、lajiaozy.com、bt4.cc | mix18.json → basic18.json；site_file/jable/js/jable.js → basic_refs/js/jable.js（改寫）；reference_file/jar/h.jar＋site_file/300fenlei/XYQHiker/300分类.json → basic_refs/{jar,lib} | cdf10c9 |
| 2026-12-03 | 依需求只留點播：basic.json 移除廣播迷FM、虎牙直播（33→31）、basic18.json 移除直播、ss直播（32→30）、兩檔空 `lives` 欄位移除；base.json 同步 33→31；basic_refs 移除 5 檔案（js/huya.js、lib/广播迷FM.js、lib/lf_live_min.js、js/lf_live1.txt、lib/ss直播.js）；UNFIXED §11 隨站結清 | 廣播迷FM、huya、lf_js_lf_live、drpy_js_ss直播 | basic.json／basic18.json／base.json → 同檔；五檔案移除 | 4e4913d |
| 2026-12-03 | 第五批：mix.json 十個點播站 → basic.json（31→41，mix 92→82）——5 drpy2（去看吧／A8音乐／农民影视／UrleBird[飞]／开眼视频；規則複製至 `basic_refs/lib/`）、红果短剧（Chaquopy `py/红果短剧.py`，新 `basic_refs/py/` 目錄首入；本輪爬蟲端放寬 4 處 `v1_` vid 閘門）、星芽短剧（per-site `jar/spider.qist_tvbox.jar`）、光影／视界／剧圈（per-site `jar/fan.txt`，複製自 reference_file、原檔保留）；六個 site_file 目錄移除；六項實測 8 站通過（h264/aac 三秒解碼）、九類搜尋矩陣（红果 9/9、星芽 8/9、视界 7/9、去看吧 4/9、A8 1/9、光影 0/9、剧圈 0/9）；UNFIXED 新增 §11 剧圈／§12 光影／§13 红果（未修復 10→13 項）；ADD_SITE.md §3–4 補 `py/` 目錄與 fan.txt 先例 | 去看吧、A8音乐、农民、UrleBird[飞]、开眼、红果短剧、星芽短剧、光影、视界、剧圈 | mix.json → basic.json；site_file 6 目錄 → basic_refs/{lib,py}；reference_file/jar/{fan.txt,spider.qist_tvbox.jar}（原檔保留） → basic_refs/jar/ | 5a2ccf9 |
| 2026-12-03 | 第六批：mix.json 五十個點播站 → basic.json（41→91、mix 82→32）——8 drpy2（6V新版[磁]／DJ音乐／好趣网／有声绘本网／百忙无果／网易公版影像／路漫漫／酷6网；規則複製至 `basic_refs/lib/`）、6 Chaquopy（Didahd／Ncat／OleLive／TVB云播／世界听书／华谊影视；`py/` 1→7）、26 per-site `jar/spider.qist_tvbox.jar`（csp_*）、9 per-site `jar/fan.txt`（csp_*Guard）、1 per-site `jar/h.jar`＋`basic_refs/ext/酷云.json`（csp_XBiubiu；`ext/` 首入）；十五個 site_file 目錄移除（360yingshi／guanyuan360js 保留）；base.json 同步 91 站鏡像；91 站 `do=load` 全 ok（重啟 3 秒）、全鏈 7 站通過（蜻蜓FM mp3／Ncat／华谊／旺旺 m3u8／TVB云播 mp4／奶酪本機代理／fyyy／酷云 web 播放頁）、6V新版[磁] Quark 網盤；九類矩陣 华谊 5/9／酷云 4/9／fyyy 精確匹配可用／旺旺 0/9；UNFIXED 新增 §14 路漫漫／§15 星辰影视／§16 奥特（整站空）／§17 旺旺（搜尋）（未修復 13→17 項） | 50 站（見上第六批登記表） | mix.json → basic.json；site_file 15 目錄 → basic_refs/{lib,py,ext}；reference_file/jar/{spider.qist_tvbox.jar,fan.txt,h.jar}（原檔保留） → basic_refs/jar/ | 本輪提交 |
| 2026-12-04 | basic18 CableAV 選單＋播放修復（上游 cableav.video 解析）——選單由舊死頁（`/latest`、`/guochanav.html`、`/guochanxinpian.html`）改為站台真實 7 標籤頁（`/t/latest` 最近更新、`/t/AV大全`、`/t/探花`、`/t/国内片商`、`/t/自拍流出`、`/t/网红直播`、`/t/OnlyFans`）＋`?page=N` 分頁；修一級 regex 模板字串單背斜線坍縮（QuickJS invalid regular expression flags 崩潰）改雙背斜線；播放 lazy 改先嗅 `<iframe id="v2-player" src="/player?video=...">` 之 m3u8（舊 `dplayer.html?video=` 已除、`single_video_url`／`source_file` 皆空；parse:0＋referer/origin，舊嗅探留回退）；推薦 `img&&src`→`img&&data-src`；搜尋 blocks regex 相容 `id="post-N"` 前置卡片；實機：home 12、7 分類×pg1/pg2 各 12 筆 0 缺（真實標題／真實圖）、搜尋 加藤原创 1／三上悠亚 12／XJX771 1、詳情正常、播放 parse:0 直回 m3u8（200 vnd.apple.mpegurl） | CableAV | `lib/CableAVSearchFix2.js` 原地修改（`basic18.json` 未變、未改 App） | 本輪提交 |
| 2026-12-06 | 第七批：mix.json 剩餘 32 站全數處理（mix 32→0；basic.json 91→92）——新增 半日99（csp_App99，host 103.217.190.91:19987「半日闲」；per-site `jar/spider.qist_tvbox.jar` 28→29 站；home 21 筆 1324ms、直連 m3u8 Range 206 全鏈、九類矩陣繁／简／英各 21）；360影视 由 drpy2（key `drpy_js_360影视`）升級為站台專屬 `js/sp360.js`（key 改 `360影视`；自 site_file/360yingshi 複製改寫：import 深度 `../../../`→`../../reference_file/`〔`reference_file/js/spider.js`＋`lib/{cat,vod,utils}.js` 成為 basic.json 間接依賴〕、搜尋 parser 三支路 fallback 相容 `longData.rows`／`longData` 直陣列／`video.dy`、缺 `en_id` 時自頁面 URL 取 token；六項複測：home 30／category 35／搜尋 简中 35／繁中 8／韓 0 無錯誤／詳情多官源（imgo／youku／qiyi／qq／leshi）／官源頁 200）；兔小贝 由 drpy2（key `drpy_js_兔小贝`）升級為 `csp_XYQHiker`＋per-site `jar/XYQ.jar`＋`lib/兔小贝.json`（key 改 `兔小贝`；mix 兔小贝2 第二份同服務配置併入移除；搜尋 故事 3 筆、詳情直連 mp4 206）；立播 ext 併入 mix 版 `from:"4k|auto"`（home 12／搜尋 10 ok）；其餘 28 站確認 basic 已有同服務版本直接移除（电影天堂／电影天堂_2→dytt_json、YGP→预告、厂长→厂长影视、荐片／荐片_2→荐片、量子→lzi_json、非凡→ffzy_json、ikun资源→ikun、U酷资源風→uku_json、360资源、极速资源→jszy_json、率率→索尼、百度→baidu_json、暴風、drpy_js_蜻蜓FM→蜻蜓FM、csp_Ikanbot、drpy_js_量子资源、咕噜、剧圈99→剧圈、王子、七猫／河马／围观／好看短剧→同名 JS 站、奥特_2→奥特、灵虎→灵虎）；site_file 6 目錄（360yingshi／guangboqingtingfmjs／linghuapp／tuxiaobei{,2}xyqh／yingshiliangziziyuanjs）與 basic_refs/lib 3 檔（兔小贝.js／360影视.js／drpy2.min.qist_tvbox.js）移除；base.json 同步 92 站鏡像；check_refs bad 0；92 站 `do=load` 全 ok（重啟 3 秒）；预告 首頁／搜尋 30 秒 cap 逾時、蜻蜓FM 首頁空 → UNFIXED §19–§20（未修復 18→20 項） | 半日99、360影视、兔小贝、立播＋28 移除站 | mix.json → basic.json；site_file 6 目錄 → basic_refs/{js,lib,jar}；reference_file/js/spider.js＋lib（sp360.js import 來源） | 本輪提交 |
| 2026-12-06 | 第八批：temp.json 剩餘 54 站全數處理（temp 54→0；basic.json 92→122）——31 站新入 basic.json（30 新增＋6V新版[磁] 由 drpy2 升級為站台專屬 `js/xb6v.js`）：哔哩系 13（bilibili 專屬 `js/bilibili.js`；哔哩／哔哩视频／相声／小品／戏曲 per-site `jar/spider.qist_tvbox.jar`；MTV／少儿教育／小学课堂／初中课堂／高中课堂／Bili／Biliych per-site `jar/fan.txt`＋`ext/` 7 個 `*_netease.json`＋bili.json）、drpy2 7（优酷／看了么／茶杯狐／新闪雷／哔哩影视／奇珍异兽 用 qist 引擎 `lib/drpy2.min.qist_tvbox.js` 副本〔自 `reference_file/lib/` 原檔複製、basic_refs 首入〕＋斗鱼直播 `lib/drpy2.min.js` 二级爬蟲修復〔`roomId=` id fallback、模板字串雙背斜線、六條 `/huya/` 備援〕）、qist 短剧/体育 5（果果短剧／金牌影视／瓜子体育／咖啡体育／球通体育）、fan 直播回放 3（多多／吃瓜／alllive）、alist 專屬 `js/alist.min.js`＋`ext/alist.json`（`mod.js`／`sortName.js` 兄弟檔）、酷狗（csp_Kugou，無 per-site jar 用頂層 `spider` jar）；23 筆 temp 移除（18 同服務變體併入上述 31 站、5 basic 已有：360影视／兔小贝／河马短剧／FirstAid→Aid／天涯采集）；site_file 剩餘 15 個站台目錄全數移除（清空）、`basic_refs/lib/6V新版[磁].js` 移除、`basic_refs/ext/` 新入 9 檔；base.json 同步 92→122 站鏡像（cmp 逐位相同）；check_refs bad 0；122 站 `do=load` 全 ok（重啟 3 秒）；九類矩陣 bilibili 9/9／茶杯狐 8/9／金牌影视 8/9／奇珍异兽 7/9；斗鱼（§21 JustLive 第三方 down）／优酷（§22）／看了么（§23）／多多（§24）／哔哩（§25）／alist（§26）／瓜子体育（§27） → UNFIXED 20→27 項 | 31 新入站＋23 移除站 | temp.json → basic.json；site_file 15 目錄 → basic_refs/{js,lib,ext}；reference_file/lib/drpy2.min.qist_tvbox.js（原檔保留為 `basic_refs/lib/` 副本來源）＋reference_file/js/spider.qist_tvbox_cat_tjs.js＋lib/{utils,cat,vod}.js（bilibili.js／xb6v.js import 來源，basic.json 間接依賴） | 本輪提交 |
| 2026-12-07 | basic.json 未修復項複測輪（無新增／移除站台，basic.json 維持 122 站）——裝置 RFCRB0LEZ0V 複測、122 站 load ok：§9 快看（四分類各 30 筆、詳情 6 條播放線路）與 §11 剧圈（home 140 筆、搜尋 20 筆、詳情直連 m3u8 200）確認已恢復，移入 UNFIXED「已於本輪修復」（未修復 28→26 項）；§1 王子 API 域名恢復（首頁 2 組推薦＋6 分類、电影 分類 30 筆、搜尋 20 筆）但 `vodDetail` 仍回 `vod:null`（伺服器端）；§19 预告 不再逾 30 秒 cap 但 home／搜尋仍 0 筆；§22 优酷 上游直抓診斷（`/category/*` 302→webhome、`category/data` 403/204；搜尋主機同 URL 200、裝置端 NPE）並修 `lib/优酷.js` 二级非自家源分支補 vod_name（自 `serisesList[0].title` 去數字與方括號）＋thumbUrl 補 vod_pic；§26 Alist 修 `js/alist.min.js` 搜尋改 JSON API `/api/fs/search?keywords=&page=1&per_page=N`（`page`／`per_page` 皆必需，缺一 400），web 頁解析降為回退；預設 searchDriver（🌊七米蓝 al.chirmyram.com）為電子書倉庫、影音關鍵字 0 筆屬內容特性（ECVE pan.ecve.cn 同 API 回 mp4 驗證機制）；輕量複測 哔哩 搜尋 0 筆（§25 WBI 偶發、與既有紀錄一致）、瓜子体育 hot 分類 20 筆（§27 僅未知 tid NPE、不變）；`basic.json` 未變（base.json 免同步）、check_refs bad 0 | 快看、剧圈（修復結清）；王子、预告、优酷、Alist（現況更新） | `basic_refs/lib/优酷.js`（二级非自家源分支標題補齊）、`basic_refs/js/alist.min.js`（搜尋 JSON API）；UNFIXED.md／SITE_ONLINE.md | 本輪提交 |

2026-12-02 處理紀錄：第二批十站 mix.json → basic.json（23→33）；博看兩版整合為獨立 JS；mix 最終 144 條目；清除七個無引用 site_file 目錄。第三批 18+／直播十九站 direct18／temp18 → basic.json（33→52）；移除兩配置、18 個 site_file 目錄與 `basic_refs/lib/Missav2.js`。同日 18+／直播十九站自 basic.json 抽離為獨立 `basic18.json`（basic.json 回復 33）。同日第四批 mix18 十四站全部併入 `basic18.json`（19→32）後移除該配置；Jable 改專屬 `js/jable.js` 並修復搜尋（多候選策略）；300分类 per-site `jar/h.jar` 端到端 `do=parse` 通過；十四站全抽測（m3u8 十站 200；91md／bt4／madouse 三項 UNFIXED 登記）。保留 360 官源 3/6 可播、廣播迷直播實播證據不足與所有抽測限制（18+ 批次未跑完整矩陣）。同日第五輪對 UNFIXED 全部登記項做實機複測：5 項修復（兔小貝裝置逾時回復、博看音訊 m4a 200 可實播、91md／bt4 m3u8 恢復真實 CDN、madouse 現行檔 m3u8 200、Jable setClasses 改抓 /categories/ 12 真實子分類 → 14 分類全有影片＋六項抽測）移入 UNFIXED「已於本輪修復」；360（3/6）、索尼（播放 200）、厂长（部分作品 200）、荐片（預設首線 200）、567／王子／極速／好看（未變）現況更新；UNFIXED 由 15 項重編號為 11 項。報告：`basic_refs/DEC02B_ADDED_SITES.md`；提交可由本段檔案歷史查得。

本日（2026-12-03）處理紀錄：依需求只留點播站台與功能——`basic.json` 移除廣播迷FM、虎牙直播（33→31）、`basic18.json` 移除直播、ss直播（32→30），兩檔空的 `lives` 欄位一併移除；`base.json` 同步移除同兩站（33→31）。basic_refs 移除五個不再被引用的直播爬蟲檔案：`js/huya.js`、`lib/广播迷FM.js`、`lib/lf_live_min.js`、`js/lf_live1.txt`、`lib/ss直播.js`；qist drpy2 引擎因 360影视 保留、`js/spider.js` 及其 lib 閉包因 jable 保留。UNFIXED §11 广播迷FM 隨站結清（未修復 11→10 項）。

本日（2026-12-03）第五批（前一批）：mix.json 十個點播站 → basic.json（31→41；mix 92→82）。5 站 drpy2＋`basic_refs/lib/` 規則（去看吧／A8音乐／农民影视／UrleBird[飞]／开眼视频；規則檔自 site_file 複製，六個不再被引用的 site_file 目錄移除）；红果短剧 新 `basic_refs/py/` 目錄（Chaquopy 自足爬蟲 `红果短剧.py`；本輪爬蟲端放寬 4 處 `v1_` vid 閘門——原 `.isdigit()` 判斷把現行 `v1_<hex>` vid 恒判畸形、落入「parse:1＋首頁 URL」回退死胡同、進不了本機流服務——見 UNFIXED §13）；星芽短剧 per-site `jar/spider.qist_tvbox.jar`（csp_ShortXingya）；光影／视界／剧圈 per-site `jar/fan.txt`（csp_T4Guard／csp_App99Guard／csp_AppSxGuard，三站共用同一 JAR；`reference_file/jar/fan.txt` 原檔保留供其他配置）。六項實機測試：8 站通過（去看吧 1444s／A8 497s／农民 1501s／UrleBird 直連 mp4 106s／开眼 111s／星芽 直連 mp4 186s／光影 6010s／视界 5417s，皆 h264+aac 三秒解碼），红果短剧 播放暫不可用（上游 `multi_video_model` 200 空體，§13）、剧圈 整站空（§11）。九類多語言搜尋矩陣（繁中／简中／EN／日文／韩文／长／短／空格／混搭）：红果 9/9、星芽 8/9（韩 0）、视界 7/9（韩／长 0）、去看吧 4/9（站方索引以精確匹配為主）、A8 1/9（短「周」14 筆）、光影 0/9（§12 伺服器端）、剧圈 0/9（§11）。UNFIXED 10→13 項。

本日（2026-12-03）第六批（本輪）：mix.json 五十個點播站 → basic.json（41→91；mix 82→32）。8 個 drpy2 站（6V新版[磁]／DJ音乐／好趣网／有声绘本网／百忙无果／网易公版影像／路漫漫／酷6网；規則檔自 site_file 複製至 `basic_refs/lib/`）；6 個 Chaquopy 自足爬蟲（Didahd／Ncat／OleLive／TVB云播／世界听书／华谊影视，`site_file/*/py` 複製至 `basic_refs/py/`，本目錄 1→7 個）；26 個 per-site `jar/spider.qist_tvbox.jar` 站（csp_*，自 reference_file 複製、原檔保留）；9 個 per-site `jar/fan.txt` 站（csp_*Guard：Dm84／糯米／立播／比特／奥特／Aid／MTV1／奶酪／有声小说）；1 個 per-site `jar/h.jar` 站（酷云，csp_XBiubiu；ext 複製至 `basic_refs/ext/酷云.json`，本目錄首入）。十五個不再被引用的 site_file 目錄移除（8 個 drpy2 規則源、6 個 Python 源、kuyunxb 的 ext 源）；`360yingshi`（sp360 仍在 mix）與 `guanyuan360js`（temp.json）保留。驗證依第三／四批抽樣級：91 站 `do=load` 全 `ok:true`（重啟 3 秒載入完成）；全鏈（home→detail→play→媒體 Range 256KB 內容型）實測通過 7 站——蜻蜓FM 直播 mp3 200（audio/mpeg）、Ncat（vnd.apple.mpegurl 200）／华谊影视（蓝光4K m3u8 200）／旺旺影视（m3u8 206）、TVB云播（直連 mp4 206，video/mp4，percent-encode 後確認）、奶酪（本機代理 m3u8 200，上遊 vip.dytt-kan.com）、fyyy（web 播放頁 200 text/html，ntfeiyu.com）／酷云（web 播放頁 200 text/html，kuyun123.com）；6V新版[磁] 播放解析為 Quark 網盤連結（pan.quark.cn/s/98333e485bd3，App 端 Quark parser）。九類多語言搜尋矩陣（繁中／简中／EN／日文／韩文／长／短／空格／混搭）：华谊影视 5/9（繁／简／EN／短／空格 各 21 筆）、酷云 4/9（繁／简 253、EN 3、短 500）、fyyy 通用詞 0/9 但自題「女子」可 1 筆（精確匹配，同去看吧模式）、旺旺影视 0/9（含自家首頁在播標題「風生水起2026」及其前綴皆 0 筆 → UNFIXED §17）。未修復 4 項：路漫漫 6 分類 no_data 佔位（§14）、星辰影视 5 分類空 list（§15）、奥特 home 有 filters 結構但 class 空、分類查詢含 sub-filter 變體（0／xjp／dzp）皆 0（§16；同 JAR 视界 class 18 筆正常 → 疑伺服器端，另記 App filter 參數傳遞觀察項）、旺旺影视 搜尋（§17）——皆歸因伺服器端。UNFIXED 13→17 項。`base.json` 同步為 91 站全量鏡像（31→91）。

本日（2026-12-04）複測 basic18.json 300分类（csp_XYQHiker，per-site `jar/h.jar`＋`lib/300分类.json`）：246 分類全量掃描——**143 分類回空物件**（含首分類「精品海外」[387]，2026-12-02 第四批已觀察到 0 筆但未登記）、**103 分類正常**（各 45–48 筆）；上游 ptt.sex 直抓比對：空分類頁 HTTP 200 且分類標題正確但 0 個 `.card` 影片格（約 46KB），正常分類頁 48 個 `.card`（約 78KB）→ 站端未上片、非爬蟲／配置缺陷；搜尋（电影 50／动漫 47）正常。登記 UNFIXED §18（未修復 17→18 項）；UNFIXED 標題同步改為「basic.json／basic18.json 站點」、drpy2 註記站數更新（basic 19＋basic18 14）。

本日（2026-12-04）basic18.json CableAV（drpy2＋`lib/CableAVSearchFix2.js`）選單＋播放修復——經上游網站（cableav.video）解析後修 per-site 規則檔，`basic18.json` 本身未變、未改 App：
- **選單（一級）**：舊規則指向 `/latest`、`/guochanav.html`／`/guochanxinpian.html`（後兩頁為逐位相同的 526783B vid_playlist 頁、第 2 頁 404）；且一級 regex 在模板字串中以單背斜線書寫，QuickJS 外層求值後轉義坍縮（`[\s\S]`→`[sS]`、`<\/article>`→`</article>`，未轉義之 `/` 使 regex 提早終止 → `QuickJSException: invalid regular expression flags`）致選單整段崩潰。本輪選單改為站台真實 7 標籤頁（`/t/latest` 最近更新／`/t/AV大全`／`/t/探花`／`/t/国内片商`／`/t/自拍流出`／`/t/网红直播`／`/t/OnlyFans`，各頁 12 筆），第 2 頁起 `?page=N` 分頁；regex 一律改雙背斜線使求值後為正確單背斜線轉義。
- **播放（lazy）**：舊播放器 `dplayer.html?video=` 已不存在、頁面 `single_video_url`／`source_file` 皆空字串 → 舊嗅探找不到來源（parse:1 直抓詳情頁）。現行播放器為 `<iframe id="v2-player" src="/player?video=%2Fplay%2F….m3u8&poster=…">`；改先嗅此 iframe 並 URL-decode 得直連 m3u8（parse:0，附 referer／origin／UA 頭），舊 dplayer 嗅探留作回退。
- **推薦**：`img&&src` 取到佔位圖，改 `img&&data-src`（12/12 真實圖）。
- **搜尋**：站內搜尋結果卡片為 `<article id="post-N" class="post-item …">`（id 在 class 前），原 regex 要求 `<article` 後緊接 `class` 致失配；改 `<article[^>]*class="[^"]*post-item[^"]*"`。

實機驗證（app `/spider` 全鏈，2026-12-04）：home 12 筆；7 分類 × pg1/pg2 各 12 筆 0 缺（真實標題／真實圖、無佔位、pg2 與 pg1 不同）；搜尋 加藤原创 1／三上悠亚 12／XJX771 1（中文與片商編碼關鍵詞皆非零）；詳情正常（來源 CableAV、播放連結＝詳情頁 URL）；播放 `parse:0` 直回 `https://cableav.video/play/…m3u8`，m3u8 直抓 200（`application/vnd.apple.mpegurl` 33KB；AES-128 HLS 由 App 播放器原生解密）。此站 2026-12-02 第三批加入時僅做 load／home／play 抽測（當時播放為 parse:1 直連嗅探、缺陷未暴露），本輪為首次完整六項＋分頁驗證；已補記 UNFIXED「已於本輪修復」。

## 目錄規則

- `basic_refs/`：只放 `basic.json`／`basic18.json` 引用的爬蟲及其相關檔案與追蹤文件（自足規則，
  見 ADD_SITE.md §3）；未被引用的爬蟲資源檔應移除。
  - `basic_refs/js/`：14 個站點爬蟲（basic.json 13 站：9 個 APP 移植〔ikun／gulu／appget／qimao／hema／weiguan／haokan／jianpian／bookan〕＋360影视 `sp360.js`〔2026-12-06 第七批，自 site_file/360yingshi 複製、import 深度改 `../../reference_file/`，故 `reference_file/js/spider.js`＋`lib/{cat,vod,utils}.js` 成為 basic.json 間接依賴，有意與 site_sources/qist_tvbox 上游版本分歧〕＋2026-12-06 第八批 bilibili／alist／6V新版[磁]〔`bilibili.js`／`xb6v.js` 自 site_file 複製、import 改 `../../reference_file/`，故 `reference_file/js/spider.qist_tvbox_cat_tjs.js`＋`lib/{utils,cat,vod}.js` 成 basic.json 間接依賴；`alist.min.js` 自足，import 兄弟檔 `mod.js`（fuzzy match）／`sortName.js`（拼音排序），minified 單行靜態 import〕；basic18.json 1 站：jable）＋虎牙基底 `spider.js`（jable 與 sp360 皆引用，保留）＋drpy2 的 `模板.js` 動態依賴；計 18 個檔案；`lf_live1.txt` 與 `huya.js` 2026-12-03 隨直播站移除。
  - `basic_refs/lib/`：drpy2 引擎 `drpy2.min.js` 與 qist 版 `drpy2.min.qist_tvbox.js`（第七批隨 360影视 改 `js/sp360.js` 移除；2026-12-06 第八批自 `reference_file/lib/` 原檔複製重新入列，6 站引用：优酷／看了么／茶杯狐／新闪雷／哔哩影视／奇珍异兽；原檔保留為副本來源）、39 個規則／配置文件（basic.json 23 drpy2 規則＋basic18.json 14 18+ 規則＋`300分类.json`＋XYQ 配置 `兔小贝.json`；第八批新增 7 規則：优酷／看了么／茶杯狐／新闪雷／哔哩影视／奇珍异兽／斗鱼直播、移除 `6V新版[磁].js`〔站升級 `js/xb6v.js`〕；第七批移除 `兔小贝.js`／`360影视.js` 與 qist 引擎副本；第六批新增 8 個：6V新版[磁]／DJ音乐／好趣网／有声绘本网／百忙无果／网易公版影像／路漫漫／酷6网）＋虎牙／引擎依賴閉包（`js/spider.js` 仍被 jable 引用）；計 79 個檔案，包含以字串載入的 cheerio／gbk／模板等依賴，不能只用靜態 import 掃描決定刪除。
  - `basic_refs/jar/`：共 6 個——`spider.jar`（全域；37 個 drpy2 站（basic 23＋basic18 14）依賴它注入 `pd/pdfa/pdfh/pdfl`；第八批 酷狗〔csp_Kugou 無 per-site jar，csp 類別由此頂層 jar 載入〕與 alist〔`pdfa/pdfh` 搜尋輔助〕亦經此取得 host 能力）、`XYQ.jar`（2 站：Ikanbot＋兔小贝〔2026-12-06 第七批〕）、`linghu.jar`（1 站：灵虎）、`spider.qist_tvbox.jar`（39 站：第二批厂長 1＋第五批星芽短剧 1＋第六批 26＋第七批半日99 1＋第八批 10〔哔哩／哔哩视频／相声／小品／戏曲／果果短剧／金牌影视／瓜子体育／咖啡体育／球通体育〕）、`fan.txt`（22 站：第五批光影／视界／剧圈＋第六批 Dm84／糯米／立播／比特／奥特／Aid／MTV1／奶酪／有声小说＋第八批 10〔MTV／少儿教育／小学课堂／初中课堂／高中课堂／Bili／Biliych／多多／吃瓜／alllive〕，皆 csp_*Guard；2026-12-03 第五批首入此 JAR）、`h.jar`（basic 酷云 1〔第六批〕＋basic18 300分类 1〔第四批〕）。
  - `basic_refs/py/`：自足 Python（Chaquopy）爬蟲——7 個（`红果短剧.py` 2026-12-03 第五批此目錄首入，＋2026-12-03 第六批 Didahd／Ncat／OleLive／TVB云播／世界听书／华谊影视 六個，皆 site_file `*/py` 自足單檔複製、僅 stdlib＋requests、AES 在缺 cryptography／pycryptodome 時純 Python 回退、無 import 兄弟檔；`红果短剧.py` 另含內部本機 ThreadingHTTP 流服務綁 127.0.0.1:10010，`/hg.mp4` Range 流＋`/hg_dm` 彈幕）。
  - `basic_refs/ext/`：非 JS／Python 的站台引用靜態擴展檔——2026-12-03 第六批首入 `酷云.json`（酷云 csp_XBiubiu 的 ext，自原 `site_file/kuyunxb/XB/酷云.json` 複製；原目錄同批移除）；2026-12-06 第八批再入 9 檔：`bili.json`（哔哩 csp_Bili 的 ext）、`alist.json`（alist 的 9 個 alist 伺服器清單）＋7 個 `*_netease.json`（MTV→明星／少儿教育→少儿／小学课堂→小学／初中课堂→初中／高中课堂→高中／Biliych→演唱会／Bili→合集 之 csp_BiliGuard ext，自 temp 各站原 ext 複製）。計 10 檔。
  - 追蹤文件（`UNFIXED.md`、`TEST_*.md`、`*_RESULTS.md/.json`、`*_DIAGNOSIS.md/.json`、
    `DEVICE_RESULTS.*`、`IKUN_SEARCH_RESULTS.md`、`DEC02_ADDED_SITES.md`）不在清理之列。
- `reference_file/jar/`：全域 JAR（`spider.jar`，MD5 57c11a47…；`direct*.json`／`mix.json`／`temp.json` 引用；`base.json` 用 `basic_refs/jar/` 自足副本）
  與移植來源 per-site JAR（`spider.qist_tvbox.jar` mix 9 站、`XYQ.jar` mix 3 站、`fan.txt` mix 5 站；`h.jar` 原 mix 酷云 已移入 basic 改用 `basic_refs/jar/` 副本，原檔保留為該副本及 basic18 300分类副本的來源）；並作為 `basic_refs/jar/` 其餘副本的來源（mix.json 第七批、temp.json 2026-12-06 第八批皆 0 站後，原檔保留供副本對照）。
- `reference_file/lib/`：drpy 等 JS 程式庫；`basic_refs/lib/` 副本的來源（含 qist 引擎 `drpy2.min.qist_tvbox.js`，2026-12-06 第八批起為 `basic_refs/lib/` 副本的來源；temp.json 現 0 站、原檔保留供副本對照）；2026-12-06 起 `basic_refs/js/sp360.js`（360影视）引用 `reference_file/js/spider.js`＋`lib/{cat,vod,utils}.js`、第八批 `basic_refs/js/{bilibili,xb6v}.js` 另引用 `reference_file/js/spider.qist_tvbox_cat_tjs.js`＋`lib/{utils,cat,vod}.js`（皆 basic.json 間接依賴）。
- `site_file/`：各站爬蟲資源池（js/py 與各自 lib／FTY 子目錄）；`basic_refs/` 部分副本的來源。2026-12-06 第八批剩餘 15 個站台目錄全數移除後清空（0）。

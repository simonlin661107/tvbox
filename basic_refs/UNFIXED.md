# 未修復問題追蹤（basic.json／basic18.json 站點）

本檔記錄截至 2026-12-07 對 `basic.json`／`basic18.json` 各站點做實機／主機端排查後，**仍未完全修復**的問題。
每項含：白話說明、對使用上的影響、歸因（伺服器端／網路環境／App 端）、以及修好需要的條件。

2026-12-02 對全部登記項做一轮實機複測（裝置 RFCRB0LEZ0V，`/spider` 端點）：§13 91md／bt4、§14 madouse.la、
§15 Jable、§9 兔小贝、§12 博看 確認已恢復，移入「已於本輪修復」；其餘依複測結果更新現況。
2026-12-03：依需求只留點播，廣播迷FM（原 §11）隨直播站台移除而結清（未修復 11→10 項）。
2026-12-03 第五批（basic.json 新增十個點播站）：剧圈／光影／红果短剧 三站有伺服器端問題，登記為 §11–§13，未修復 10→13 項。
2026-12-03 第六批（basic.json 新增五十個點播站，mix 82→32）：抽樣級驗證（91 站 load ok＋每組 home/category/search/detail/play/媒體抽測）；路漫漫／星辰影视／奥特 三站整站空、旺旺影视 搜尋弱，登記為 §14–§17，未修復 13→17 項。
2026-12-04 複測 basic18.json 300分类（csp_XYQHiker，per-site `jar/h.jar`＋規則 `lib/300分类.json`）：246 分類全量掃描 143 回空物件（含首分類精品海外，2026-12-02 已觀察到但未登記）、103 正常；上游 ptt.sex 空分類頁 200 但 0 個 `.card` 影片格 → 站端未上片，登記 §18，未修復 17→18 項。
2026-12-06 第七批（mix 剩餘 32 站全數處理，mix 32→0）：新增 1（半日99）、升級 2（360影视 → 站台專屬 `js/sp360.js`、兔小贝 → per-site XYQ jar）、立播 ext 合併（Cloud-drive）、其餘 28 站確認 basic 已有同服務版本而直接移除；92 站 load ok，抽樣複測中 预告 首頁＋搜尋皆 30 秒 cap 逾時、蜻蜓FM 首頁回空（分類／搜尋／播放正常），登記 §19–§20，未修復 18→20 項。
2026-12-06 第八批（temp 剩餘 54 站全數處理，temp 54→0）：新增 30 站＋1 站原地升級（6V新版[磁]），23 站移除（同服務重複／basic 已有）；122 站 load ok，抽樣複測中 斗鱼（JustLive 第三方服務 down）、优酷（官源封面頁＋詳情標題空）、看了么（五分類全空）、多多（home 回 HTML）登記 §21–§24，哔哩／alist／瓜子体育 輕量註記 §25–§27，未修復 20→27 項。
2026-12-06 第九批（basic18 修復輪）：YouPorn／xHamster 縮圖補 `@Referer`、HQPorner Cloudflare JS challenge 診斷，登記 §28，未修復 27→28 項。
2026-12-07 複測 basic.json 未修復項（裝置 RFCRB0LEZ0V，basic.json 122 站 load ok）：§9 快看、§11 剧圈 確認已恢復，移入「已於本輪修復」（未修復 28→26 項）；§1 王子 API 域名恢復（首頁／分類／搜尋正常、詳情 `vod:null` 仍空）；§19 预告 不再逾時但仍空；§22 优酷 上游改版（分類 302 至 webhome、`category/data` 403/204）並修 `lib/优酷.js` 詳情標題補齊；§26 Alist 搜尋改 JSON API（`js/alist.min.js`），預設搜尋倉庫為電子書故電影關鍵字 0 筆屬內容特性。

歸因說明：
- **伺服器端**：需站方／後台操作者改變（App 或爬蟲改不了）。
- **網路環境**：與來源 IP／CDN 封鎖有關，換網路環境可能就好了。

---

## 1. 王子短剧（王子）— 伺服器端：API 已恢復，但詳情端點回 `vod:null`（首頁／分類／搜尋正常）

**現象**：原 API 域名 `app.95112475.xyz` 停放（parking）問題已解除（2026-12-02 時對瀏覽器 UA
回 parklogic.com 停放頁、okhttp UA 無回應）。2026-12-07 複測（裝置 RFCRB0LEZ0V `/spider`）：
首頁回 **2 組推薦＋6 分類**、分類「电影」回 **30 筆**、搜尋回 **20 筆**——目錄 API 已正常；
但 `do=detail`（`vodDetail`）對全部 id（字串／數字、±type_id 組合皆試）皆回 `vod:null`——
詳情端點仍回空。

**使用影響**：可瀏覽片單、分類與搜尋；進詳情頁取不到資料，播放鏈（詳情→播放）不可用。

**歸因**：伺服器端（目錄 API 正常、唯 `vodDetail` 回空物件；爬蟲為與原 JAR 一致邏輯、無問題）。

**修復條件**：站方恢復 `vodDetail` 端點（複測詳情回非 null 即全鏈恢復）；不需改 App。

---

## 2. 極速資源（jszy）— 媒體 CDN 回 444

**現象**：目錄 API（`jszyapi.com`，Cloudflare 之後）正常：首頁、分類、詳細、搜尋皆可取到
資料。但媒體 CDN `https://vv.jisuzyv.com`（185.13.108.120）對本機（host）IP 的所有請求
（根目錄、m3u8、播放頁）一律回 HTTP 444（nginx 直接斷連、無回應體）。2026-12-02 複測：
裝置直抓根目錄仍 `000`（0 字節），CDN 仍大範圍封鎖。

**使用影響**：可以瀏覽片單與詳細，但播放載入失敗（m3u8 與播放頁都拿不到任何回應）。

**歸因**：伺服器端／CDN 大範圍封鎖。host 端（固定 IP）對根目錄／m3u8／播放頁一律 HTTP 444
（nginx 無回應直接斷連）；裝置端（移動網路、不同 IP）直測 m3u8、播放頁、根目錄三次全部
「無 HTTP 狀態碼、0 字節回應」（連接被丟棄）。兩個不同來源 IP 都被擋 → 非單一 IP 針對。

**修復條件**：CDN 端（vv.jisuzyv.com）恢復，或站方更換媒體 CDN 域名。爬蟲側（jszyapi.com
目錄 API）無問題，站方換好域名後只需更新該站設定。

---

## 3. 索尼（suoniapi.com）— 伺服器端：API 未啟用搜尋

**現象**：MacCMS API 對所有搜尋 URL 形式（`ac=detail&wd=`、純 `wd=`、`ac=videolist&wd=`
等）都直接回文字「暂不支持搜索」；首頁正常（total 150253 部、每頁 20）。2026-12-02 複測：
搜尋 API 仍回「暂不支持搜索」（未變）；**播放已確認正常**——樣品 m3u8 為 master playlist
（`#EXT-X-STREAM-INF ... 1920x1080` → variant m3u8），裝置直抓 200。

**使用影響**：站可正常瀏覽與播放；App 的搜尋列不顯示此站（`searchable=0`，目前設定即如此，
行為正確）。

**歸因**：伺服器端（MacCMS 後台未開啟搜尋）。

**修復條件**：操作者於 MacCMS 後台啟用搜尋 → 將 `basic.json` 的 `searchable` 改為 1 →
重測。

---

## 4. 好看短剧（sv.baidu.com）— 搜尋為「提示」介面且需登入狀態

**現象**：該站的搜尋用 `/haokan/ui-interact/playlet/search/sugs`（輸入提示/猜你想搜）。
對常見字（重生、閃婚、愛等）原先回 `status=101801001105「猜空了」、data=[]、
login_status=-1`（未登入）；同一組 UA/Cookie 的 home feed 正常（4 面板、29 分類）。
2026-12-02 複測：sugs 端點現回 `404`（介面似已調整）；首頁／分類／播放仍正常。

**使用影響**：分類瀏覽、詳細、播放全部正常；搜尋維持關閉（`searchable=0`，目前設定即
如此）。

**歸因**：伺服器端（未登入狀態下提示池為空／介面回 404；該介面本身是提示而非全文搜尋）。

**修復條件**：非必需。若要開搜尋，需維持有效登入狀態並確認提示介面有回傳。

---

## 5. 薦片 — 部分上游播放 CDN 失效（已降序，未恢復域名）

**現象**：`mv.gzlcl.com` 在主機及多個公共 DNS 回 NXDOMAIN；`tix8opu.cn`／`oag7h.com`
部分子域失效。整合 JS 已將整條皆為 `mv.gzlcl.com` 的線路排到最後。2026-12-02 複測：
**預設第一線已改為 `vip.dytt-cinema.com`，裝置直抓 m3u8 200（master playlist 可播）**；
`mv.gzlcl.com` 等舊線（排 24–27 段）仍 NXDOMAIN／000。

**使用影響**：預設線路現可播放；靠後段仍依賴失效 CDN 的線路不可播。這是備援／排序修正，
不是修復上游 CDN；也不保證每部作品都有可用備援。

**歸因**：上游域名／媒體服務；App 沒有改動。

**修復條件**：站方恢復或更換媒體域名後，以新詳情重新驗證。FTP/P2P 保留 `tvbox-xg:` 但尚未
實測，不列為已通過能力。

## 6. 薦片與其他新測站 — 搜尋結果可能只匹配部分詞／別名

**現象**：薦片對 `zzqxv987654321` 仍回 20 筆無關影片；`闪婚 Love` 混搭只匹配部分詞。日文 `ドラえもん` 可回哆啦 A 夢作品，但第一筆也可能是其他含日文標題。量子英文 `Reborn` 第一筆未直接顯示關鍵字；靈虎混搭回閃婚片單。本輪量子／靈虎負向查詢均 0 筆。

**使用影響**：繁簡中文、英文、日文、韓文、長短字串及空格查詢均可送出，但不能保證結果精準或同時匹配全部詞，不能用結果非空證明搜尋正確。

**歸因**：上游模糊／別名索引策略。僅用中文標題字面過濾會錯刪日韓英文別名匹配，因此本輪保留上游結果，未假稱已修復。

**修復條件**：找到可靠的精準搜尋參數或取得完整別名欄位後再篩選；需重跑正向與負向多語言矩陣。細節見 `DEC02_ADDED_SITES.md`。

---

## 7. 360影视 — 官源解析：部分平台已可播、部分 jx 解析回 403

**現象**：官源（愛奇藝／芒果／優酷／騰訊／抖音／乐视）頁面本身正常，播放依賴配置的 jx 解析
介面（`parses`）。2026-12-02 複測（逐源 `do=parse`＋裝置直抓）：

- **可播（200 m3u8）**：iQiyi（`oxapi.cn/...m3u8`）、騰訊 qq（`oxapi.cn/...m3u8`）、芒果 imgo
  （`mgtv.com/.../shadow.m3u8`，含真實 .ts 分片）——3 源通過；
- **回 403**：douyin／youku／leshi 三源皆路由到同一個 cfys jx 解析結果
  （`...cfys.xn--fiqs8s/view.php/....mp4`），加回解析回傳 header 仍 403。

由原「6/6 皆失敗」改善為「3/6 可播」；分類、分頁、篩選、搜尋與詳情均正常。

**使用影響**：主流平台（愛奇藝／騰訊／芒果）可正常解析播放；抖音／優酷／乐视 經不穩的
cfys 解析後 403。

**歸因**：jx 解析介面／官源相容性；cfys 後端為特定解析服務，非爬蟲本身缺陷。

**修復條件**：cfys 解析後端恢復、或為 douyin／youku／leshi 換用可直連的解析／媒體 API 後，
逐源複驗；不啟用上游註解內他人的解析服務 key，不繞過 DRM 或付費限制。

**2026-12-06 註記（第七批）**：爬蟲升級為站台專屬 `basic_refs/js/sp360.js`（原 drpy2 規則
`lib/360影視.js`）。上游搜尋 API 有 3 種回應結構（`longData.rows`／`longData` 直陣列／
`video.dy`），parser 改為三支路 fallback；搜尋結果缺 `en_id` 時改自頁面 URL 抓 token
（`/v1/detail` 拒絕純數字 id）。實機複測：home 30 筆、category 35 筆、搜尋 简中 35／繁中 8／
韓 0（無錯誤）、全鏈 detail 回多官源線路（imgo／youku／qiyi／qq／leshi）＋官源頁面 200
（parse:1 web-sniff 路徑）。上述 jx 403（douyin／youku／leshi）對非芒果官源線路仍適用。

## 8. 567电影院 — 第一線 CDN 失效

**現象／影響**：第一線直抓 m3u8 落在 `vv.jisuzyv.com`（與 §2 極速相同 CDN），裝置直抓
`000`（0 字節）；第二線樣本第 1／3 集通過 1920×804 h264+aac 三秒解碼。2026-12-02 複測第一線
仍 `000`。只有第一線的作品仍可能不可播。

**歸因／修復條件**：上游 CDN／網路問題；需站方恢復或更換線路，不能以第二線成功宣稱全站修復。

## 10. 厂长影视 — 部分作品解析／媒體失敗

**現象／影響**：四樣本中三個取得媒體 URL、兩個解碼成功。2026-12-02 複測：《峽谷》經解析
取得 `m3u8`（裝置 200，132KB、含 .ts 分片）可播；先前失敗的《霸王别姬》《肖申克的救贖》
搜尋 0 筆（不在現行目錄），逐作品差異未完全消除。搜尋維持關閉。

**歸因／修復條件**：作品／線路相依，尚未完全隔離站方與解析器因素；須取得可用線路或修正解析
後逐作品複驗。

## 12. 光影（csp_T4Guard，per-site `jar/fan.txt`）— 伺服器端：搜尋端點回空（首頁／推薦／播放正常）

**現象／影響**：2026-12-03 第五批實測：`do=home` 20 筆，播放正常（裝置代理 m3u8 6010s、
h264+aac 三秒解碼通過）；但九類搜尋矩陣全 0 筆（含單字短查詢「爱」）。同 JAR 的视界搜尋
7/9 正常 → 非 JAR 缺搜尋方法，屬該站搜尋端點回空。影響：首頁／推薦／播放正常，搜尋列查無
結果（`searchable` 維持現行設定）。

**歸因／修復條件**：伺服器端；光影 App 搜尋後端恢復後重測九類矩陣，
此前不需改 `searchable`（或站方恢復搜尋支援）。

## 13. 红果短剧（Chaquopy `py/红果短剧.py`）— 伺服器端：`multi_video_model` 端點回 200 空體

**現象／影響**：2026-12-03 第五批實測：首頁（filters，real-drama 24 筆）、詳情（集數 token）、
搜尋（9/9 皆非零、各 10 筆）全正常；播放：本機流服務（127.0.0.1:10010 `/hg.mp4`）建 session 時
502 "media session failed"——上游 `api5-normal-sinfonlineb.fqnovel.com/novel/player/multi_video_model/v1/`
回 200＋`content-type: application/json`＋`content-length: 0`（volc-dcdn 邊界）；同站的搜尋／詳情／
首頁（hongguoduanju.com SSR）與 log.snssdk.com 裝置登記皆正常；主機／裝置、新 vid／舊 vid、
已登記／未登記裝置 pair 共 8 次皆空體。影響：瀏覽／搜尋／詳情正常，播放暫不可用。

**爬蟲端修復（本輪已完成，獨立於上述伺服器端問題）**：現行 vid 為 `v1_<hex>` 格式
（detailContent 由 API `vid_list` 產出），原碼有四處 `.isdigit()` 閘門（playerContent、本機流服務
`_params`、彈幕路由 `/hg_dm`、殼代理）把 `v1_...` 恒判畸形，落入「parse:1＋首頁 URL」回退、
進不了本機流服務。本輪四處放寬為接受 `v1_` 前綴（空／其他畸形 token 仍照舊回退首頁）。
修後 `do=play` 正確回 `parse:0`＋`http://127.0.0.1:10010/hg.mp4?vid=...&q=...`
（本機 Range 流服務＋彈幕路由同一伺服器）。

**歸因／修復條件**：伺服器端（主機本身健康、根路徑回 404 即速，唯此端點空體）；端點恢復回
非空 JSON 後播放自動恢復（本機流服務自動建 session／Range），爬蟲與 App 不需再改。

---

## 14. 路漫漫（drpy2 `lib/路漫漫.js`）— 伺服器端：六个分類皆空

**現象／影響**：2026-12-03 第六批實測：`do=home` 回 6 個分類（日本動漫／國產動漫／歐美動漫＋三個動畫電影類），逐類 `do=category` 皆回 drpy2 `no_data` 佔位筆（「無數據,防無限請求」）或空 list，整站暫不可用。

**歸因／修復條件**：伺服器端（drpy 源站分頁空）；上游恢復內容或換新 ext 後重測分類，不需改 App。

## 15. 星辰影视（csp_XingChen，per-site `jar/spider.qist_tvbox.jar`）— 伺服器端：五個分類皆空

**現象／影響**：2026-12-03 第六批實測：`do=home` 回 5 分類（電影／電視劇／綜藝／動漫／短劇），逐類 `do=category` 皆回 `{"jx":0,"list":[],"parse":0}` 真空 list（非解析問題），整站暫空。

**歸因／修復條件**：伺服器端；後端恢復分類內容或取得新 ext 後重測，不需改 App 或配置。

## 16. 奥特（csp_AueteGuard，per-site `jar/fan.txt`）— 疑似伺服器端／App filter 模型：分類查詢回空

**現象／影響**：2026-12-03 第六批實測：`do=home` 回 fan.txt「filter」模型（5 頂層 Movie/Tv/Zy/Dm/qita，各帶「分类」子項如 喜劇片/動作片/美劇/韓劇）；`do=category&tid=Movie`（含 sub-filter 變體 `&0=`、`&0=xjp` 等）皆回空 list。同 JAR（fan.txt）的视界走 class 模型（18 分類、tid 直查 1 筆）正常 → 非 JAR 缺陷。影響：分類清單暫空；搜尋未深測。

**歸因／修復條件**：疑伺服器端（奥特後端各分類暫空）；若站方恢復內容仍空，需確認 App 對 filter 型 home 的 category 參數傳遞（sub-filter value），屬 App 端觀察項、本輪不改。2026-12-06 第七批複測仍空，維持現狀。

## 17. 旺旺影视（csp_Wwys，per-site `jar/spider.qist_tvbox.jar`）— 伺服器端：搜尋端點未匹配到內容

**現象／影響**：2026-12-03 第六批實測：九類矩陣（繁中／简中／EN／日文／韩文／长／短／空格／混搭）全 0 筆；以自家首頁在播標題「風生水起2026」及其前綴（風生水起／風生水／風）搜尋亦 0 筆——搜尋未匹配自家內容。播放／首頁正常（m3u8 206）。同 JAR 的 fyyy 對自身標題可回 1 筆 → 非 JAR 缺搜尋方法，屬該站搜尋索引/端點。影響：搜尋列查無結果（`searchable` 維持現行設定）。

**歸因／修復條件**：伺服器端（搜尋索引未收錄／端點空回）；站方搜尋恢復後重測九類矩陣，此前不需改 App 或 `searchable`。

## 18. 300分类（basic18.json，csp_XYQHiker，per-site `jar/h.jar`＋規則 `lib/300分类.json`）— 伺服器端：246 分類中 143 回空

**現象／影響**：2026-12-04 複測（裝置 RFCRB0LEZ0V `/spider`，`do=load` basic18.json 後全量掃描 246 分類）：
**143 分類回空物件 `{}`**（無 list、無 pagecount），**103 分類正常**（各 45–48 筆）。空分類含首分類
「精品海外」[387]（2026-12-02 第四批即觀察到 0 筆、當時未登記）、「精品海外」[388]、騎兵有碼 [261]、
國產名人 [251]、無碼破解 [70]、中文群交 [218]、原紗央莉 [376] 等。搜尋正常（电影 50 筆／动漫 47 筆）；
詳情／播放鏈 2026-12-02 已通過（PTT.sex `.video` → `do=parse` 嗅探 m3u8 200）。影響：filter 分類清單
過半（143/246）為空列；103 可用分類、搜尋、詳情、播放正常。

**歸因**：伺服器端（ptt.sex）。上游直抓比對：空分類頁面皆 HTTP 200 且分類標題正確（387＝「精品海外歐美
資源」、261＝「騎兵有碼」、336＝「P站國產偷拍P站」等），但頁面約 46KB、**0 個 `.card` 影片格**；正常
分類頁約 78KB、48 個 `.card`。爬蟲對無卡片頁回空物件屬如實反映；per-site 規則 `分類名称替换词`
（cateId 對映）與 `分類链接` `https://www.ptt.sex/c/{cateId}/p/{pg}` 映射皆正確 → 非爬蟲或配置缺陷，
屬站端這些分類暫未上片（含部分疑似 VIP／特輯版面）。

**修復條件**：站端補回內容後自動恢復（複測 143 分類筆數）；若要清理空分類，可修 per-site 規則
`basic_refs/lib/300分类.json` 的 `分类名称`／`分类名称替换词`（移除死 cateId，分類清單收斂至約 103 個
可用分類）；不需改 App。

## 19. 预告（csp_YGP，qist jar）— 伺服器端：首頁與搜尋皆逾 30 秒 cap

**現象／影響**：2026-12-06 第七批實測（裝置 `/spider`，basic.json 92 站已載入）：`do=home` 回 0 筆
30018ms（TimeoutException）、`do=search 电影` 回 0 筆 30027ms——兩者皆撞到 App 本機 HTTP 服務 30 秒
上限，上游在 cap 內未回。影響：预告站首頁／搜尋在現行 30 秒視窗內呈現空；分類清單本身可回，
但分類內容有同等風險。2026-12-07 複測：`do=home`／`do=search 电影` 皆在 30 秒內回 ok=True 但
0 筆（不再逾時，上游仍回空）——性質由「逾時」轉為「快速空回應」，維持未修復。

**歸因**：伺服器端（YGP 上游 API 回應逾 30 秒；非爬蟲缺陷——同批 92 站 load ok，其他 qist jar 站
皆在數百 ms 內回應）。

**修復條件**：上游恢復至 30 秒內回傳（複測 home＋搜尋矩陣）；或站方提供更快 API／新 ext。
若需常態可用，可試同服務的另一實作（fan.txt 版 `csp_YGPGuard`，即 mix.json 原 YGP 條目）後
再比對，不需改 App。

## 20. 蜻蜓FM（csp_QingtingFM，qist jar）— 伺服器端：首頁／推薦回空（分類／搜尋／播放正常）

**現象／影響**：2026-12-06 第七批實測：`do=home` 回 0 筆、49ms 無錯誤（快速空回應，非逾時）；
`do=search 历史` 回 13 筆（932ms）正常；2026-12-03 第六批已通過全鏈（detail → mp3 直連可播）。
影響：蜻蜓FM 站「推薦」頁為空清單；分類瀏覽、搜尋、播放皆正常。

**歸因**：伺服器端（首頁／推薦端點回空；搜尋／詳情／播放正常 → 非 jar 缺陷，屬該站推薦內容池）。

**修復條件**：站方補回推薦池後自動恢復（複測 `do=home` 筆數）；不需改 App。不影響分類／搜尋使用。

## 21. 斗鱼直播（drpy2 `lib/斗鱼直播.js`）— 第三方 JustLive 服務 down：播放取址失敗（瀏覽／搜尋正常）

**現象**：2026-12-06 裝置複測（RFCRB0LEZ0V）：二级取址依賴第三方 JustLive 服務（live.yj1211.work），
`getRoomInfo` 與 `getRealUrlMultiSource` 皆 HTTP 000（8/8 重試全失敗，裝置直抓同為 000）。本輪已将
二级 js 改堅固（同 §CableAV 一類的模板字串反斜線坍縮修復）：getRoomInfo 失敗不致命、房間 id 以
`\\d+` regex 自 URL 提取 fallback（QuickJS 模板字串會把單背斜線 `\d` 煮熟成 `d`，須雙背斜線）、
取址失敗回退六條備援解析線路。備援線路對斗鱼房間回 200 EGP JSON（如
`epg.cdn.loc.cc/huya/1126960` 回 CCTV1 節目表），非直播串流。

**使用影響**：首頁／分類／搜尋皆正常；JustLive down 時房間詳情正常顯示（房間 id＋fallback 名稱），
但播放地址為六條 `/huya/`（虎牙）線路，實播可能失敗（回傳內容為 EGP JSON，非串流）。

**歸因**：第三方上游服務（live.yj1211.work 背後的 JustLive API）；爬蟲端已堅固化＋備援，非爬蟲缺陷。

**修復條件**：JustLive 服務恢復（複測兩端點不再 000）後播放自動恢復（多線路／單線路取址皆回來）；
或改 `lib/斗鱼直播.js` 播放取址為新的斗鱼專屬解析線路。不需改 App。

## 22. 优酷（drpy2 `lib/优酷.js`，官源）— 伺服器端：分類/首頁上游改版（webhome 302）；裝置端搜尋 NPE；詳情標題已補（本輪修復）

**現象**：2026-12-06 初測：home 僅 15 分類標籤（電影／電視劇／動漫／短劇／綜藝／少兒／紀錄片／
文化／親子／教育／搞笑／生活／體育／音樂／遊戲，無推薦清單，分類模型屬正常）；搜尋「斗破苍穹」15 筆
正常，但搜尋結果 id 為上游搜尋 API URL 本體（`search.youku.com/api/search?appScene=show_episode&showIds=...`）；
詳情頁標題（vod_name）為空，播放線路為「腾讯」（v.qq.com 封面頁、`ptag=youkunew`、URL-encoded）。
爬蟲 play `lazy` 先對封面頁呼叫取址 API：取得 http 直連 → `parse:0+jx:0` 直放；失敗回退封面頁＋
`jx:1`（App 端 web 嗅探）；`do=parse` 探查回「Exception: parse error」（parse:0 無需解析，屬探查端
現象，不影響 App 內路徑）。

2026-12-07 複測與上游直抓（主機端）：

- **首頁/分類（伺服器端改版）**：`www.youku.com/category/2001/` 現 **302 跳轉
  `https://www.youku.com/ku/webhome`**（新版 webhome 版面，約 1MB HTML）；`www.youku.com/category/data`
  無 cookie 回 **403**、帶 cookie＋referer 回 **204 空體**——原規則抓取的分類資料源已改版，裝置端 home
  報「Expected URL scheme 'http' or 'https' but no scheme was found」、分類 NPE。
- **搜尋（裝置端）**：同一搜尋 URL（`search.youku.com/api/search?pg=1&keyword=...`，含 percent-encoded
  host `search.%79%6f%75%6b%75.com`）主機端 curl 皆回 200＋有效 `pageComponentList`（18 筆）；裝置端
  QuickJS 求值回 NullPointerException——屬裝置端請求/解析層（疑似 128KB payload 或裝置網路），
  非配置缺陷。
- **詳情標題（本輪已修）**：非自家播放源（腾讯等）分支原本只設 vod_content／vod_remarks、
  vod_name 空。已修 `lib/优酷.js` 二级非优酷分支：自 `serisesList[0].title`（如「斗破苍穹[DVD版]」
  → 去數字與方括號 →「斗破苍穹」）補 vod_name，`thumbUrl` 存在時補 vod_pic（實測该源 thumbUrl
  為空時不設，不影響）。

**使用影響**：搜尋結果 id 仍為上游 API URL（可點入）；詳情標題已補；首頁/分類清單因上游 webhome
改版暫不可用；播放仍依賴官源封面頁嗅探（未實機深驗實播）。

**歸因**：伺服器端（分類資料源改版至 webhome）＋裝置端 QuickJS 求值（搜尋 NPE）；詳情標題為爬蟲
實作、本輪已補。

**修復條件**：上游恢復舊版分類 API（或改寫 `lib/优酷.js` 首頁/分類至 webhome 新版結構）後複測；
搜尋 NPE 若持續，以主機端結果為基準排查裝置端 payload 上限／裝置網路。不需改 App。

## 23. 看了么（drpy2 `lib/看了么.js`）— 伺服器端：五個分類皆回「無數據,防無限請求」佔位（首頁正常）

**現象／影響**：2026-12-06 裝置實測：home 15 筆正常；電影(dy)／電視劇(tv)／综艺(zy)／動漫(dm)／短劇(jl)
五個分類各僅回 1 筆佔位「無數據,防無限請求」，分類瀏覽實質全空；搜尋關閉（`searchable=0`）。

**歸因／修復條件**：伺服器端（kanleme 上游分類列表空；同 §14 路漫漫一類）。站方補回分類內容後複測
五分類；不需改 App。

## 24. 多多回放（csp_DoubaoGuard，per-site `jar/fan.txt`）— 伺服器端：home 回 HTML（非 JSON）、搜尋 0 筆

**現象／影響**：2026-12-06 裝置實測：`do=home` 報 JSONException（「Value <!DOCTYPE of type
java.lang.String cannot be converted to JSONObject」）——上游 API 回 HTML 頁而非 JSON；`do=search`
成功但 0 筆；配置 `searchable=0`，詳情／播放鏈被 home 擋住未深測。整站暫不可用（home 報錯、搜尋空）。

**歸因／修復條件**：伺服器端（DoubaoGuard 上游 API 介面退化／變更；fan.txt jar 端無缺陷）。上游 API
恢復 JSON 回應（複測 home）後站自動恢復；不需改 App 或配置。

## 25. 哔哩（csp_Bili，qist jar）— WBI 搜尋偶發 0 筆（輕量註記，搜尋關閉）

**現象／影響**：2026-12-06 首輪多語言矩陣見「斗破苍穹」搜尋 0 筆；同日複測兩連皆回 20 筆。反編譯
csp_Bili 之 `searchContent` 與 `categoryContent` 同源（WBI 簽名請求），上游偶發回空。配置搜尋關閉
（`searchable=0`）；瀏覽／播放正常。

**歸因／修復條件**：上游偶發（B站 WBI 搜尋介面）；jar 端無缺陷。無需修復；若日後再開搜尋，以九類
矩陣確認穩定性。

## 26. Alist（js/alist.min.js）— 搜尋機制已改 JSON API（本輪已修）；預設搜尋倉庫為電子書、影音關鍵字 0 筆屬內容

**現象／影響**：原搜尋走伺服器 web 頁 `/search?box=`＋`div&&ul&&a` 選擇器，頁面實際為 `<li>`
結構（無 `<ul>`/`<a>`），解析恆空（2026-12-06 裝置實測 0 筆）。2026-12-07 已修 `js/alist.min.js`：
搜尋優先走 JSON API `GET <server>/api/fs/search?keywords=X&page=1&per_page=N`（`page`／`per_page`
皆為必需參數，缺一回 400「page/per_page can't < 1」），取 `data.content[]`（name/parent/is_dir），
沿用既有 excludeReg（pdf/epub/mobi/txt/doc/lrc）與 `#search#` vid 格式；API 無結果或失敗才回退原
web 頁解析。主機端驗證：預設 searchDriver（🌊七米蓝 al.chirmyram.com）為**電子書倉庫**——電影關鍵字
「斗破苍穹」回 100 筆全為 .txt、經排除規則後 0 筆，屬內容特性非機制缺陷；ECVE（pan.ecve.cn）
同 API 回 mp4 影片，機制正確。配置搜尋維持關閉（`searchable=0`），搜尋列不含此站（行為正確）。
瀏覽鏈（home → category → detail → play 直連 download URL）不受影響。

**歸因／修復條件**：爬蟲端搜尋機制本輪已修（JSON API 為主、web 頁為回退）；若要搜尋影音，
需在 `ext/alist.json` 將影音倉庫排為 searchDriver 首位（ext 調整、不改爬蟲）或調整搜尋倉庫。
不需改 App。

## 27. 瓜子体育（csp_SportsGuazi，qist jar）— 未知 tid 分類回 NPE（輕量註記，搜尋關閉）

**現象／影響**：2026-12-06 裝置實測：以 home 回傳的有效 tid 呼叫 `do=category`——hot/nba/football/
basketball 各回 20/20/6/16 筆，正常；以未知 tid 呼叫時 jar 內部「all」fallback 分支回
NullPointerException（null 引用）。App 內正常導航（tid 來自 home 標籤）不受影響；搜尋關閉
（`searchable=0`）。

**歸因／修復條件**：qist jar 未知 tid 分支的空值處理（不透明原生碼）；非配置問題。無需修復；若有效
tid 亦再發生，再反編譯 csp_SportsGuazi 排查。

## 28. HQPorner（basic18.json，drpy2 `lib/HQPorner.js`）— Cloudflare JS challenge：入口全站 403

**現象／影響**：2026-12-06 裝置實測 `do=home` 回 0 筆（規則載入 ok、卡片解析全空）。curl／python
直連驗證（行動＋桌面 UA、主機與裝置皆測）：`m.hqporner.com`／`www.hqporner.com` 所有路徑
（首頁／分類／影片頁／robots.txt／sitemap）皆回 403「Just a moment...」（server=cloudflare、
含 `challenges.cloudflare.com`＋nonce，即 Cloudflare managed JS challenge）；播放器主機
`mydaddy.cc` 為 nginx 403（非 CF challenge）、`bigcdn.cc` 自 datacenter 不可達（No route to host）。
影響：整站不可用（首頁／分類／搜尋／詳情／縮圖／播放皆依賴 hqporner.com 入口，全數被擋）。

**歸因／修復條件**：Cloudflare managed JS challenge（純 HTTP 爬蟲無法執行挑戰 JS 換取 cf_clearance）；
屬站端加固，非規則問題。現行規則結構（hdporn 頁→mydaddy iframe→mp4）正確，站方放寬挑戰或改用
瀏覽器級方案（注入 cf_clearance cookie）後可直接複測。縮圖已全補 `@Referer=https://m.hqporner.com/`
（擋解除後生效）。

## 已於本輪修復（不再列為未修復）

### 91md／bt4（91麻豆②）— m3u8 由 example.com 佔位改為真實 CDN（2026-12-02 複測確認）

兩站同源（`/from/mdm3u8/`、播放來源名 `mahua`）。原問題：API 回傳的 m3u8 為
`https://example.com/q7home20261101a.m3u8`（IANA 範例域佔位，主機 404）。2026-12-02 複測：
兩站（id 43211）皆回傳**真實** m3u8 `https://t27.cdn2020.com/video/m3u8/2026-12-02/0af6e9f4/index.m3u8`，
裝置直抓 **200（9913 字節、`application/vnd.apple.mpegurl`、含 #EXTM3U 與 .ts 分片）**。
上游 m3u8 來源已配置好，直放可達。

### madouse.la（魔法）— 樣品 m3u8 由 404 改為可播（2026-12-02 複測確認）

原問題：2026-08 檔 m3u8 主機兩 UA 皆 404，疑似 CDN 檔案輪替。2026-12-02 複測：現行樣品
（id 608391）m3u8 `https://t27.cdn2020.com/video/m3u8/2026-10-23/461ec283/index.m3u8` 裝置
直抓 **200（7006 字節、#EXTM3U）**。屬 CDN 檔案輪替而非整站失效；爬蟲側無需修改。

### Jable（jable.js）— 首頁分類由導覽頁改為真實影片清單（2026-12-02 複測確認）

原問題：首頁五組分類中「按主題／按女優／標簽」三組為 jable.tv 導覽頁，`category` 回 0 筆。
已改 `setClasses()`：只保留「新片優先（`/latest-updates/`）」「熱度優先（`/hot/`）」兩個清單頁，
並自 `/categories/` 索引動態抓出 12 個真實子分類（bdsm／sex-only／chinese-subtitle／insult／
uniform／roleplay／private-cam／uncensored／pov／groupsex／pantyhose／lesbian），略過純數字
分頁 slug。複測：`do=home` 回 **14 分類**＋首頁 41 筆；各子分類 `category` 各回 24 筆且互異；
搜尋（橋本有菜 24、SSNI-647 2）、詳情（真 m3u8）、播放（AES-128 m3u8 200、1797 個 .ts）全通過。

**留意（現有裝置快取）**：QuickJS local 快取 key `cache_jable_classes` 無版本號，已載入舊版的
現有使用者會保留舊分類選單（含 0 筆群組），直到刪除重加該站或清除 App 快取。

### 兔小贝 — 裝置連線逾時已回復（2026-12-02 複測確認）

原問題：主機 720p 解碼通過，但 Android 抽測「連線逾時」。2026-12-02 複測三個樣品（不同作品
不同集），經 `do=parse` 解析後裝置直抓 media 皆 **200**（18MB／7.2MB／10.7MB `video/mp4`，
首 12 字節 `ftypisom` 確認真 mp4）。裝置端可達性已恢復。留意：此前逾時疑似 CDN／裝置網路
可達性差異，若日後再逾時屬網路環境而非爬蟲缺陷。

2026-12-06 第七批：爬蟲改 per-site XYQ jar（`jar/XYQ.jar`＋規則 `lib/兔小贝.json`，即 mix.json
原 `csp_XYQHiker_兔小贝` 條目），原 drpy2 規則 `lib/兔小贝.js` 移除；mix 的 `兔小贝2` 第二份同
服務配置併入本站移除。實測搜尋「故事」3 筆、詳情為直連 mp4（resource-cdn.tuxiaobei.com）
Range 206 可播。

### 博看听书 — Android 音訊實播（2026-12-02 複測確認）

原追蹤：Android push 抽測僅顯示靜態封面、音訊實播證據不足。2026-12-02 複測：集數檔為直連
音訊 `http://audio.bookan.com.cn/.../aache64_*.m4a`，裝置直抓 **200（約 6.3MB、`audio/x-m4a`、
支援 range）** → 可正常實播。留意：分類 `1317` 仍有站端 `system error`（單一分類、爬蟲明確
報錯非偽造空資料），不影響其餘 10 分類。

### 薦片_2 空結果與同源重複（2026-12-02）

舊 JianPian 以候選首頁 HEAD 成功才設定 base，重啟後出現搜尋 4–8 ms 全空與 JSON End of input。已改為獨立 JS 直接以有效 API JSON 驗證 `www.zxfmj.com`／`fan123.zxfmj.com`，不再依賴首頁 HEAD；合併 `荐片`／`荐片_2` 為單站，保留七分類、短劇、地區／年份／排序及短劇類型選單。七分類與日韓搜尋、一般及短劇詳情已實機複驗，地區＋排序組合清單確實改變；未逐一測全部年份 ID／篩選組合。備援 API 為 HTTP，存在傳輸完整性風險，未關閉 HTTPS 憑證檢查。


### 河马短剧 — 播放線路单一 → 三線路備援

原站只回單一播放連結（mp4Url），媒體 CDN 偶發超時時無備援。現 `hema.js` 提供三條可切換
線路（同一集數列表、不同 CDN/編碼）：

- **河马**（預設）：`mp4Url`＝mfvideo CDN、hevc —— 與原 JAR 行為一致；
- **河马2**：txonlmfvideo CDN、h264（`narrowv3`）—— 異 CDN 備援；
- **河马3**：mfvideo CDN、h264（`narrowv3`）—— 同 CDN 換編碼備援。

實機驗證：同一部作品的同一集，三條線路分別回傳三個不同可播放 URL（約 100ms 內），播放器
可在線路之間切換。

### 咕噜 — 伺服器端客戶端版本門檻（登記版本白名單）

**現象**：咕噜用自研二進位協議（ECDH＋AES 握手、AES-GCM 封包）。伺服器端按「登記版本
白名單」放行內容請求；原 JAR 的版本 `2.1.2` 已停用——boot 仍能取到完整 app 模板（所以
首頁能顯示 12 個靜態分類），但所有內容請求（分類／搜尋／詳細／播放）都回錯誤碼 `4612`＋
「当前客户端版本已停用或未登记，请升级后重试」（訊息在回應欄位 f3，f4 為空，爬蟲端看到
的只是「無內容」）。原 JAR 與移植 JS 行為相同。

**修復（2026-12-01）**：主機端 11 版矩陣（每次全新握手＋全新 deviceId，以該版本 boot 後
請求分類）：

- 停用（被擋）：2.1.1、2.1.2、2.1.3、2.1.5、2.2.0、2.5.0、3.0.0
- 已登記（可取內容）：1.0.0、2.1.9、2.3.0、9.9.9

`gulu.js` boot 版本由 `2.1.2/212` 改為 `2.1.9/219`（最接近的已登記正式版本）。

**複驗（實機）**：

- 分類（电视剧）：《两京十五日》等真實資料；
- 搜尋：重生／闪婚／霸总／逆袭皆有 12–18KB 結果（主機端複測；裝置端偶發空結果——
  移動 IP 到裸 IP 伺服器 103.45.132.22 不穩、重試即可，屬網路環境而非版本門檻）；
- 詳細：完整 metadata＋7 條播放線路（咕噜4K／玫瑰4K／蚂蚁资源／旋风VIP／爱奇艺／
  电影天堂／非凡资源）；
- 播放：m3u8（902 segments）200 OK。

**留意（可能再發）**：這是伺服器端白名單機制；若站方日後再停用 2.1.9，分類／搜尋會再回
`f2=4612`＋f3 停用訊息。屆時可重跑版本矩陣（以不同版本 boot 後檢查分類回應：能取到
內容＝已登記；回 4612＝已停用），換新的已登記版本即可。本次通過版本：1.0.0、2.1.9、
2.3.0、9.9.9。

### 廣播迷FM — 2026-12-03 隨直播站台移除（原 §11 結清）

原 §11：直播 HLS 短命 m3u8、Android 實播證據不足。2026-12-03 依需求「只留點播」移除直播站台：
`basic.json`／`base.json` 皆移除該站，空的 `lives` 欄位一併移除；爬蟲規則檔 `basic_refs/lib/广播迷FM.js`
隨之移除（`site_sources/` 上游鏡像與 `tools/` 追蹤快照仍保留原始檔）。此站不再列為未修復；
同輪另移除虎牙直播、直播、ss直播 三站。

### CableAV（basic18，drpy2＋`lib/CableAVSearchFix2.js`）— 選單＋播放經上游解析修復（2026-12-04）

原非登記未修復項（2026-12-02 第三批加入時僅 load／home／play 抽測）。現象：選單（一級）崩潰——
模板字串中單背斜線 regex 經 QuickJS 求值坍縮（`[\s\S]`→`[sS]`、`<\/article>`→`</article>`
使 regex 提早終止 → invalid regular expression flags），且指向 `/guochanav.html` 等死頁；
播放找不到來源（舊 `dplayer.html?video=` 已除、`single_video_url`／`source_file` 皆空 → parse:1
直連嗅探只取得詳情頁）；推薦為佔位圖（`img&&src`）；搜尋結果卡片 `id` 在 `class` 前、原嚴格
regex 失配。修復（只改規則檔、未改 App、`basic18.json` 未變）：選單改站台真實 7 標籤頁
（`/t/*`＋`?page=N` 分頁）、regex 改雙背斜線、lazy 先嗅 `v2-player` iframe 之 m3u8
（parse:0＋referer/origin、舊嗅探回退）、推薦 `data-src`、搜尋相容 `id` 前置卡片。
實機複驗（2026-12-04）：home 12；7 分類×2 頁各 12 筆 0 缺；搜尋 加藤原创 1／三上悠亚 12／
XJX771 1；詳情正常；播放直回 m3u8（200、vnd.apple.mpegurl）。

### 剧圈（csp_AppSxGuard，per-site `jar/fan.txt`）— 首頁／搜尋／播放已恢復（原 §11，2026-12-07 複測確認）

原 §11：2026-12-03 首頁回空物件、九類搜尋矩陣全 0，2026-12-06 複測仍空，歸因伺服器端
（ext 過期或後端靜默）。2026-12-07 複測（裝置 RFCRB0LEZ0V `/spider`）：`do=home` 回
**140 筆**；搜尋「斗破」回 **20 筆**；詳情為直連 m3u8（tyyszywvod.com，直抓 **200，
33878 字節、含 #EXTM3U 與 .ts 分片**）。整站恢復，配置與爬蟲未變。

### 快看 — 電視劇分類已補回內容（原 §9，2026-12-07 複測確認）

原 §9：`dianshiju` 僅回「無數據,防無限請求」佔位（2026-12-02 複測時如此）。
2026-12-07 複測：`do=home` 回 6 分類；四分類（dianying／lianxuju／zongyi／dongman）
`do=category` 各回 **30 筆**，原先稀疏的電視劇分類已補回內容；詳情回 **6 條播放線路**；
域名 kuaikanys.net→kuaikankzw.com 301 跳轉由爬蟲正常跟隨。搜尋維持關閉（`searchable=0`），
不以空回應稱搜尋通過。

---

## 註記（2026-12-01 加入三站時發現）

### drpy2 型 JS 爬蟲需要全域 `spider` jar

**現象**：`reference_file/lib/drpy2*.js` 引擎站的 QuickJS 模組體在評估時即引用
`pdfh`、`pdfa`、`pd` 等全域變數（`const defaultParser = {pdfh, pdfa, pd}`）；這些變數
由全域 `spider` jar 內的 `com.github.catvod.js.Function` 在建 context 時以反射注入。
若配置缺 `spider` 欄位（`basic.json` 原本就沒有），模組評估失敗（logcat：
`'pdfh' is not defined`），該站首頁回空、後續 do= 皆失敗。

**影響範圍**：drpy2 引擎站（`basic.json` 現 23 站〔2026-12-06 第八批：`6V新版[磁]` 升級
站台專屬 JS 移出、新增奇珍异兽／优酷／看了么／茶杯狐／新闪雷／哔哩影视／斗鱼直播 七個
drpy2 引擎站，17−1+7=23〕；`basic18.json` 14 18+ 站，合計 37 站）；
零外部依賴 JS 站不引用這些變數，有 jar 只是多一層 host 能力、行為不變。

**狀態**：`basic.json` 已於 2026-12-01 補全域 `spider`（當時 `./reference_file/jar/spider.jar`，
2026-12-02 起改用自足副本 `./basic_refs/jar/spider.jar`；MD5 57c11a47…）。
日後加入 drpy2 站點時勿移除此欄位。

### App 端潛在行為（記錄備查，本輪未改 App）

- `JsLoader` 在任何 init 失敗後會快取 `SpiderNull`，該站之後皆回空物件（幾 ms 內），
  直到 `do=load` 重載或重啟 App 才恢復。除錯時若某站突然全部回空，先查 logcat 首次
  init 失敗原因，再重載。
- 裝置端點 `/spider` 在「App 背景＋螢幕關」時 Android 會暫停（suspend）整個 process，
  NanoHTTPD 套接字仍被 kernel 接受（TCP connect 成功但 0 字節回應），curl 會永久掛起。
  批次測試前：`adb shell svc power stayon true`＋醒屏（`adb shell input keyevent 224`），
  之後端點數 ms 即回。

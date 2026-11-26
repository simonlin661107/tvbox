# 十二站公開 API 即時驗證

執行：2026-11-26T10:16:50+00:00 至 2026-11-26T10:18:46+00:00（UTC）。

## 方法與判定

- 原始設定為 `site_online/base.json`；不更動 basic、README 或 ikun。僅公開 HTTP GET，不執行來源腳本、不登入、不繞過認證。
- 類別／首頁使用無參數 API；首頁補測 detail/videolist；回傳葉分類逐一測第1、2頁（最多64類）。XML 未提供父子關係時測全部回傳分類。
- 搜尋依App SiteApi合約：wd、quick=false、extend空白，頁1不送ac/pg；即使設定 searchable=0 仍測公開API，不代表建議開啟該設定。成功零筆不等於HTTP、解析或API失敗。
- 每站最多詳查3部；選首個 http(s) .m3u8，每來源至多1部，ffprobe 後 ffmpeg 最多3秒輸出到 null，不儲存影片、不完整下載。
- 播放通過必須 ffprobe 有串流、ffmpeg 結束碼0且有解碼時間；有影像時另要求 frame>0。僅 HTTP 200 或取得m3u8 不算播放通過。
- API socket timeout=10秒，body讀取另有2倍預算、8MiB上限；4站並行，每站最多2個API請求；媒體每個程序硬上限35秒。TLS驗證保持啟用。
- 非完整目錄／所有影片／跨地區可用性認證；即時目錄可能變動，頁面重疊只列證據不直接判定錯誤。未宣稱與App實機播放完全等同。

搜尋關鍵字：`愛`、`爱`、`愛情`、`爱情`、`复仇`、`復仇`、`Love`、`love story`、`ドラえもん`、`사랑`、`愛 love`、`爱情 Love`、`海贼王`、`不存在的影片ZXQ987654321`

## 總覽

| 站點 | 分類數 | API非空／零筆／失敗 | 詳情部數 | 播放 |
|---|---:|---|---:|---|
| lzi_json | 40 | 87／0／0 | 1 | decode_pass |
| ffzy_json | 31 | 63／8／0 | 1 | decode_pass |
| 360资源 | 51 | 91／16／0 | 1 | decode_pass |
| 索尼 | 61 | 108／17／14 | 1 | probe_failed |
| jszy_json | 48 | 95／6／0 | 1 | probe_failed |
| lzi_xml | 40 | 92／5／0 | 1 | decode_pass |
| ffzy_xml | 31 | 65／14／0 | 1 | decode_pass |
| uku_json | 29 | 53／16／0 | 1 | decode_pass |
| dytt_json | 32 | 63／10／0 | 1 | decode_pass |
| bfzy_json | 49 | 103／0／0 | 1 | decode_pass |
| baidu_json | 54 | 60／65／0 | 1 | decode_pass |
| cjff_json | 31 | 63／8／0 | 1 | decode_pass |

## lzi_json

- 原 API：`https://cj.lziapi.com/api.php/provide/vod`
- 實測 API：`https://cj.lziapi.com/api.php/provide/vod`
- 分類：success_nonempty；葉分類測試 35/35，每類頁1/2。
- 分類：1:电影片、2:连续剧、3:综艺片、4:动漫片、6:动作片、7:喜剧片、8:爱情片、9:科幻片、10:恐怖片、11:剧情片、12:战争片、13:国产剧、14:香港剧、15:韩国剧、16:欧美剧、20:记录片、21:台湾剧、22:日本剧、23:海外剧、24:泰国剧、25:大陆综艺、26:港台综艺、27:日韩综艺、28:欧美综艺、29:国产动漫、30:日韩动漫、31:欧美动漫、32:港台动漫、33:海外动漫、34:伦理片、35:电影解说、36:体育、37:足球、38:篮球、39:网球、40:斯诺克、45:预告片、46:短剧、49:动画片、52:AI漫剧

| 搜尋詞 | 狀態 | 本頁筆數 | API總筆數 |
|---|---|---:|---:|
| 愛 | success_nonempty | 20 | 1000 |
| 爱 | success_nonempty | 20 | 1000 |
| 愛情 | success_nonempty | 20 | 1000 |
| 爱情 | success_nonempty | 20 | 1000 |
| 复仇 | success_nonempty | 20 | 1000 |
| 復仇 | success_nonempty | 20 | 157 |
| Love | success_nonempty | 20 | 1000 |
| love story | success_nonempty | 20 | 1000 |
| ドラえもん | success_nonempty | 20 | 40 |
| 사랑 | success_nonempty | 20 | 44 |
| 愛 love | success_nonempty | 20 | 1000 |
| 爱情 Love | success_nonempty | 20 | 1000 |
| 海贼王 | success_nonempty | 20 | 52 |
| 不存在的影片ZXQ987654321 | success_nonempty | 20 | 1000 |
- 搜尋限制：不可能關鍵字仍非空；可能拆詞/模糊搜尋，不可將非空計為精確搜尋通過。
- 詳情 160325《小麦与黄油与复仇》：liangzi 8集（HLS 0）；lzm3u8 8集（HLS 8）
- 頁1/2完全相同且非空的分類：無
- 播放：**decode_pass**；解碼frames=88，時間微秒=2995374。
- 抽樣：《小麦与黄油与复仇》／lzm3u8；不保存媒體URL、簽名或token。
- URL修復：本次沒有驗證可建議的替代URL；403不以換域、偽造身份或停用TLS處理。

## ffzy_json

- 原 API：`http://ffzy.tv/api.php/provide/vod/`
- 實測 API：`http://ffzy.tv/api.php/provide/vod/`
- 分類：success_nonempty；葉分類測試 27/27，每類頁1/2。
- 分類：1:电影片、2:连续剧、3:综艺片、4:动漫片、6:动作片、7:喜剧片、8:爱情片、9:科幻片、10:恐怖片、11:剧情片、12:战争片、13:国产剧、14:香港剧、15:韩国剧、16:欧美剧、20:记录片、21:台湾剧、22:日本剧、23:海外剧、24:泰国剧、25:大陆综艺、26:港台综艺、27:日韩综艺、28:欧美综艺、29:国产动漫、30:日韩动漫、31:欧美动漫、32:港台动漫、33:海外动漫、34:伦理片、36:短剧

| 搜尋詞 | 狀態 | 本頁筆數 | API總筆數 |
|---|---|---:|---:|
| 愛 | success_nonempty | 1 | 1 |
| 爱 | success_nonempty | 20 | 1197 |
| 愛情 | success_empty | 0 | 0 |
| 爱情 | success_nonempty | 20 | 248 |
| 复仇 | success_nonempty | 20 | 78 |
| 復仇 | success_empty | 0 | 0 |
| Love | success_nonempty | 20 | 21 |
| love story | success_empty | 0 | 0 |
| ドラえもん | success_empty | 0 | 0 |
| 사랑 | success_empty | 0 | 0 |
| 愛 love | success_empty | 0 | 0 |
| 爱情 Love | success_empty | 0 | 0 |
| 海贼王 | success_nonempty | 20 | 20 |
| 不存在的影片ZXQ987654321 | success_empty | 0 | 0 |
- 詳情 99852《独家黑幕第二季》：feifan 8集（HLS 0）；ffm3u8 8集（HLS 8）
- 頁1/2完全相同且非空的分類：無
- 播放：**decode_pass**；解碼frames=71，時間微秒=2986667。
- 抽樣：《独家黑幕第二季》／ffm3u8；不保存媒體URL、簽名或token。
- URL修復：本次沒有驗證可建議的替代URL；403不以換域、偽造身份或停用TLS處理。

## 360资源

- 原 API：`https://360zy.com/api.php/provide/vod/`
- 實測 API：`https://360zy.com/api.php/provide/vod/`
- 分類：success_nonempty；葉分類測試 45/45，每類頁1/2。
- 分類：1:电影、2:连续剧、3:综艺、4:动漫、5:伦理片、6:动作片、7:喜剧片、8:爱情片、9:科幻片、10:恐怖片、11:剧情片、12:战争片、13:国产剧、14:香港剧、15:韩国剧、16:欧美剧、17:体育、18:NBA、20:惊悚片、21:家庭篇、22:古装片、23:历史片、24:悬疑片、25:犯罪片、26:灾难片、27:纪录片、28:短片、29:动画片、30:台湾剧、31:日本剧、32:海外剧、33:泰国剧、34:大陆综艺、35:港台综艺、36:日韩综艺、37:欧美综艺、38:国产动漫、39:欧美动漫、40:日韩动漫、41:足球、42:篮球、43:未分类、45:西部片、46:爽文短剧、47:现代都市、48:脑洞悬疑、49:年代穿越、50:古装仙侠、51:反转爽剧、52:女频恋爱、53:成长逆袭

| 搜尋詞 | 狀態 | 本頁筆數 | API總筆數 |
|---|---|---:|---:|
| 愛 | success_nonempty | 4 | 4 |
| 爱 | success_nonempty | 20 | 2989 |
| 愛情 | success_nonempty | 1 | 1 |
| 爱情 | success_nonempty | 20 | 339 |
| 复仇 | success_nonempty | 20 | 123 |
| 復仇 | success_empty | 0 | 0 |
| Love | success_nonempty | 7 | 7 |
| love story | success_empty | 0 | 0 |
| ドラえもん | success_empty | 0 | 0 |
| 사랑 | success_empty | 0 | 0 |
| 愛 love | success_empty | 0 | 0 |
| 爱情 Love | success_empty | 0 | 0 |
| 海贼王 | success_nonempty | 6 | 6 |
| 不存在的影片ZXQ987654321 | success_empty | 0 | 0 |
- 詳情 109934《十万狂花入梦来》：360zy 22集（HLS 22）
- 頁1/2完全相同且非空的分類：無
- 播放：**decode_pass**；解碼frames=74，時間微秒=2995374。
- 抽樣：《十万狂花入梦来》／360zy；不保存媒體URL、簽名或token。
- URL修復：本次沒有驗證可建議的替代URL；403不以換域、偽造身份或停用TLS處理。

## 索尼

- 原 API：`https://suoniapi.com/api.php/provide/vod/`
- 實測 API：`https://suoniapi.com/api.php/provide/vod/`
- 分類：success_nonempty；葉分類測試 61/61，每類頁1/2。
- 分類：1:电影、2:电视剧、3:综艺、4:动漫、6:动作片、7:喜剧片、8:爱情片、9:科幻片、10:恐怖片、11:剧情片、12:战争片、13:国产剧、14:欧美剧、15:韩剧、16:日剧、17:港剧、18:台剧、19:泰剧、20:纪录片、23:海外剧、25:大陆综艺、26:日韩综艺、27:港台综艺、28:欧美综艺、29:国产动漫、30:日韩动漫、31:欧美动漫、39:动画片、44:港台动漫、45:海外动漫、47:演唱会、48:体育赛事、49:篮球、50:足球、51:预告片、52:斯诺克、53:影视解说、54:爽文短剧、55:伦理、56:港台三级、57:韩国伦理、58:西方伦理、59:日本伦理、60:两性课堂、61:写真热舞、62:4K电影、63:有声动漫、64:女频恋爱、65:反转爽剧、66:古装仙侠、67:年代穿越、68:脑洞悬疑、69:现代都市、70:邵氏电影、71:Netflix电影、72:Netflix自制剧、73:擦边短剧、74:预告解说、75:科普学习、76:漫剧、77:儿童儿歌

| 搜尋詞 | 狀態 | 本頁筆數 | API總筆數 |
|---|---|---:|---:|
| 愛 | parse_failure | — | — |
| 爱 | parse_failure | — | — |
| 愛情 | parse_failure | — | — |
| 爱情 | parse_failure | — | — |
| 复仇 | parse_failure | — | — |
| 復仇 | parse_failure | — | — |
| Love | parse_failure | — | — |
| love story | parse_failure | — | — |
| ドラえもん | parse_failure | — | — |
| 사랑 | parse_failure | — | — |
| 愛 love | parse_failure | — | — |
| 爱情 Love | parse_failure | — | — |
| 海贼王 | parse_failure | — | — |
| 不存在的影片ZXQ987654321 | parse_failure | — | — |

失敗（同類合併；每次 URL／時間／狀態詳見 JSON）：
- 14次：parse_failure；HTTP=200；Expecting value: line 1 column 1 (char 0)
- 詳情 160413《狩猎之妻第二季》：snm3u8 8集（HLS 8）
- 頁1/2完全相同且非空的分類：無
- 播放：**probe_failed**；解碼frames=未取得，時間微秒=未取得。
- 抽樣：《狩猎之妻第二季》／snm3u8；不保存媒體URL、簽名或token。
- probe：returncode=1；；錯誤類別=['http_not_found']；HTTP=['404']
- URL修復：本次沒有驗證可建議的替代URL；403不以換域、偽造身份或停用TLS處理。

## jszy_json

- 原 API：`https://jszyapi.com/api.php/provide/vod/`
- 實測 API：`https://jszyapi.com/api.php/provide/vod/`
- 分類：success_nonempty；葉分類測試 42/42，每類頁1/2。
- 分類：1:电视剧、2:电影、3:欧美剧、4:香港剧、5:韩剧、6:日剧、7:马泰剧、8:伦理片、9:动作片、10:爱情片、11:喜剧片、12:科幻片、13:恐怖片、14:剧情片、15:战争片、16:记录片、17:动漫、20:内地剧、23:动画片、24:中国动漫、25:日本动漫、26:欧美动漫、27:综艺、28:台湾剧、29:体育赛事、30:大陆综艺、31:日韩综艺、32:港台综艺、33:欧美综艺、34:灾难片、35:悬疑片、36:犯罪片、37:奇幻片、38:短剧、39:预告片、40:足球、41:篮球、42:台球、43:其他赛事、45:古装仙侠、46:现代都市、47:穿越年代、48:言情总裁、49:重生民国、50:反转爽剧、52:脑洞悬疑、53:擦边短剧、54:AI漫剧

| 搜尋詞 | 狀態 | 本頁筆數 | API總筆數 |
|---|---|---:|---:|
| 愛 | success_nonempty | 9 | 9 |
| 爱 | success_nonempty | 20 | 5100 |
| 愛情 | success_empty | 0 | 0 |
| 爱情 | success_nonempty | 20 | 517 |
| 复仇 | success_nonempty | 20 | 241 |
| 復仇 | success_empty | 0 | 0 |
| Love | success_nonempty | 20 | 31 |
| love story | success_nonempty | 20 | 39 |
| ドラえもん | success_empty | 0 | 0 |
| 사랑 | success_empty | 0 | 0 |
| 愛 love | success_nonempty | 20 | 40 |
| 爱情 Love | success_nonempty | 20 | 548 |
| 海贼王 | success_nonempty | 12 | 12 |
| 不存在的影片ZXQ987654321 | success_empty | 0 | 0 |
- 詳情 7326《刘在街头 第四季》：jsyun 172集（HLS 0）；jsm3u8 172集（HLS 172）
- 頁1/2完全相同且非空的分類：無
- 播放：**probe_failed**；解碼frames=未取得，時間微秒=未取得。
- 抽樣：《刘在街头 第四季》／jsm3u8；不保存媒體URL、簽名或token。
- probe：returncode=1；；錯誤類別=['tls_failure']；HTTP=[]
- URL修復：本次沒有驗證可建議的替代URL；403不以換域、偽造身份或停用TLS處理。

## lzi_xml

- 原 API：`https://cj.lziapi.com/api.php/provide/vod/at/xml/`
- 實測 API：`https://cj.lziapi.com/api.php/provide/vod/at/xml/`
- 分類：success_nonempty；葉分類測試 40/40，每類頁1/2。
- 分類：1:电影片、2:连续剧、3:综艺片、4:动漫片、6:动作片、7:喜剧片、8:爱情片、9:科幻片、10:恐怖片、11:剧情片、12:战争片、13:国产剧、14:香港剧、15:韩国剧、16:欧美剧、20:记录片、21:台湾剧、22:日本剧、23:海外剧、24:泰国剧、25:大陆综艺、26:港台综艺、27:日韩综艺、28:欧美综艺、29:国产动漫、30:日韩动漫、31:欧美动漫、32:港台动漫、33:海外动漫、34:伦理片、35:电影解说、36:体育、37:足球、38:篮球、39:网球、40:斯诺克、45:预告片、46:短剧、49:动画片、52:AI漫剧

| 搜尋詞 | 狀態 | 本頁筆數 | API總筆數 |
|---|---|---:|---:|
| 愛 | success_nonempty | 20 | 1000 |
| 爱 | success_nonempty | 20 | 1000 |
| 愛情 | success_nonempty | 20 | 1000 |
| 爱情 | success_nonempty | 20 | 1000 |
| 复仇 | success_nonempty | 20 | 1000 |
| 復仇 | success_nonempty | 20 | 157 |
| Love | success_nonempty | 20 | 1000 |
| love story | success_nonempty | 20 | 1000 |
| ドラえもん | success_nonempty | 20 | 40 |
| 사랑 | success_nonempty | 20 | 44 |
| 愛 love | success_nonempty | 20 | 1000 |
| 爱情 Love | success_nonempty | 20 | 1000 |
| 海贼王 | success_nonempty | 20 | 52 |
| 不存在的影片ZXQ987654321 | success_nonempty | 20 | 1000 |
- 搜尋限制：不可能關鍵字仍非空；可能拆詞/模糊搜尋，不可將非空計為精確搜尋通過。
- 詳情 160325《小麦与黄油与复仇》：liangzi 8集（HLS 0）；lzm3u8 8集（HLS 8）
- 頁1/2完全相同且非空的分類：無
- 播放：**decode_pass**；解碼frames=88，時間微秒=2995374。
- 抽樣：《小麦与黄油与复仇》／lzm3u8；不保存媒體URL、簽名或token。
- URL修復：本次沒有驗證可建議的替代URL；403不以換域、偽造身份或停用TLS處理。

## ffzy_xml

- 原 API：`http://cj.ffzyapi.com/api.php/provide/vod/at/xml/`
- 實測 API：`http://cj.ffzyapi.com/api.php/provide/vod/at/xml/`
- 分類：success_nonempty；葉分類測試 31/31，每類頁1/2。
- 分類：1:电影片、2:连续剧、3:综艺片、4:动漫片、6:动作片、7:喜剧片、8:爱情片、9:科幻片、10:恐怖片、11:剧情片、12:战争片、13:国产剧、14:香港剧、15:韩国剧、16:欧美剧、20:记录片、21:台湾剧、22:日本剧、23:海外剧、24:泰国剧、25:大陆综艺、26:港台综艺、27:日韩综艺、28:欧美综艺、29:国产动漫、30:日韩动漫、31:欧美动漫、32:港台动漫、33:海外动漫、34:伦理片、36:短剧

| 搜尋詞 | 狀態 | 本頁筆數 | API總筆數 |
|---|---|---:|---:|
| 愛 | success_nonempty | 1 | 1 |
| 爱 | success_nonempty | 20 | 1197 |
| 愛情 | success_empty | 0 | 0 |
| 爱情 | success_nonempty | 20 | 248 |
| 复仇 | success_nonempty | 20 | 78 |
| 復仇 | success_empty | 0 | 0 |
| Love | success_nonempty | 20 | 21 |
| love story | success_empty | 0 | 0 |
| ドラえもん | success_empty | 0 | 0 |
| 사랑 | success_empty | 0 | 0 |
| 愛 love | success_empty | 0 | 0 |
| 爱情 Love | success_empty | 0 | 0 |
| 海贼王 | success_nonempty | 20 | 20 |
| 不存在的影片ZXQ987654321 | success_empty | 0 | 0 |
- 詳情 99852《独家黑幕第二季》：feifan 8集（HLS 0）；ffm3u8 8集（HLS 8）
- 頁1/2完全相同且非空的分類：無
- 播放：**decode_pass**；解碼frames=71，時間微秒=2986667。
- 抽樣：《独家黑幕第二季》／ffm3u8；不保存媒體URL、簽名或token。
- URL修復：本次沒有驗證可建議的替代URL；403不以換域、偽造身份或停用TLS處理。

## uku_json

- 原 API：`https://api.ukuapi.com/api.php/provide/vod/`
- 實測 API：`https://api.ukuapi.com/api.php/provide/vod/`
- 分類：success_nonempty；葉分類測試 26/26，每類頁1/2。
- 分類：1:电影、2:电视剧、3:综艺、4:动漫、6:动作片、7:喜剧片、8:爱情片、9:科幻片、10:恐怖片、11:剧情片、12:战争片、13:国产剧、14:港澳剧、15:日剧、16:欧美剧、20:动漫电影、21:台湾剧、22:韩剧、23:泰剧、24:记录片、25:伦理片、26:资讯、27:新闻资讯、28:预告资讯、30:影视资讯、31:明星资讯、32:短剧、33:奇幻片、34:犯罪片

| 搜尋詞 | 狀態 | 本頁筆數 | API總筆數 |
|---|---|---:|---:|
| 愛 | success_nonempty | 3 | 3 |
| 爱 | success_nonempty | 20 | 661 |
| 愛情 | success_empty | 0 | 0 |
| 爱情 | success_nonempty | 20 | 147 |
| 复仇 | success_nonempty | 20 | 51 |
| 復仇 | success_empty | 0 | 0 |
| Love | success_nonempty | 8 | 8 |
| love story | success_empty | 0 | 0 |
| ドラえもん | success_empty | 0 | 0 |
| 사랑 | success_empty | 0 | 0 |
| 愛 love | success_empty | 0 | 0 |
| 爱情 Love | success_empty | 0 | 0 |
| 海贼王 | success_nonempty | 17 | 17 |
| 不存在的影片ZXQ987654321 | success_empty | 0 | 0 |
- 詳情 76351《阴湿反派要宝贝贴贴》：ukyun 1集（HLS 0）；ukm3u8 1集（HLS 1）
- 頁1/2完全相同且非空的分類：無
- 播放：**decode_pass**；解碼frames=74，時間微秒=2981723。
- 抽樣：《阴湿反派要宝贝贴贴》／ukm3u8；不保存媒體URL、簽名或token。
- URL修復：本次沒有驗證可建議的替代URL；403不以換域、偽造身份或停用TLS處理。

## dytt_json

- 原 API：`http://caiji.dyttzyapi.com/api.php/provide/vod`
- 實測 API：`http://caiji.dyttzyapi.com/api.php/provide/vod`
- 分類：success_nonempty；葉分類測試 28/28，每類頁1/2。
- 分類：1:电影片、2:连续剧、3:综艺片、4:动漫片、6:动作片、7:喜剧片、8:爱情片、9:科幻片、10:恐怖片、11:剧情片、12:战争片、13:国产剧、14:香港剧、15:韩国剧、16:欧美剧、20:记录片、21:台湾剧、22:日本剧、23:海外剧、24:泰国剧、25:大陆综艺、26:港台综艺、27:日韩综艺、28:欧美综艺、29:国产动漫、30:日韩动漫、31:欧美动漫、32:港台动漫、33:海外动漫、34:伦理片、36:短剧、37:动画片

| 搜尋詞 | 狀態 | 本頁筆數 | API總筆數 |
|---|---|---:|---:|
| 愛 | success_nonempty | 1 | 1 |
| 爱 | success_nonempty | 20 | 1007 |
| 愛情 | success_empty | 0 | 0 |
| 爱情 | success_nonempty | 20 | 216 |
| 复仇 | success_nonempty | 20 | 66 |
| 復仇 | success_empty | 0 | 0 |
| Love | success_nonempty | 20 | 21 |
| love story | success_empty | 0 | 0 |
| ドラえもん | success_empty | 0 | 0 |
| 사랑 | success_empty | 0 | 0 |
| 愛 love | success_empty | 0 | 0 |
| 爱情 Love | success_empty | 0 | 0 |
| 海贼王 | success_nonempty | 20 | 21 |
| 不存在的影片ZXQ987654321 | success_empty | 0 | 0 |
- 詳情 85053《超正的我们》：dytt 15集（HLS 0）；dyttm3u8 15集（HLS 15）
- 頁1/2完全相同且非空的分類：無
- 播放：**decode_pass**；解碼frames=74，時間微秒=2995374。
- 抽樣：《超正的我们》／dyttm3u8；不保存媒體URL、簽名或token。
- URL修復：本次沒有驗證可建議的替代URL；403不以換域、偽造身份或停用TLS處理。

## bfzy_json

- 原 API：`https://bfzyapi.com/api.php/provide/vod`
- 實測 API：`https://bfzyapi.com/api.php/provide/vod`
- 分類：success_nonempty；葉分類測試 43/43，每類頁1/2。
- 分類：20:电影片、21:动作片、22:喜剧片、23:恐怖片、24:科幻片、25:爱情片、26:剧情片、27:战争片、28:纪录片、29:理论片、30:连续剧、31:国产剧、32:欧美剧、33:香港剧、34:韩国剧、35:台湾剧、36:日本剧、37:海外剧、38:泰国剧、39:动漫片、40:国产动漫、41:日韩动漫、42:欧美动漫、43:港台动漫、44:海外动漫、45:综艺片、46:大陆综艺、47:港台综艺、48:日韩综艺、49:欧美综艺、50:动画片、51:电影解说、52:预告片、53:体育赛事、54:足球、55:篮球、56:网球、57:斯诺克、58:短剧大全、59:重生民国、60:穿越年代、61:现代言情、62:反转爽文、63:女恋总裁、64:闪婚离婚、65:都市脑洞、66:古装仙侠、67:福利、68:AI漫剧

| 搜尋詞 | 狀態 | 本頁筆數 | API總筆數 |
|---|---|---:|---:|
| 愛 | success_nonempty | 20 | 1000 |
| 爱 | success_nonempty | 20 | 1000 |
| 愛情 | success_nonempty | 20 | 1000 |
| 爱情 | success_nonempty | 20 | 1000 |
| 复仇 | success_nonempty | 20 | 1000 |
| 復仇 | success_nonempty | 20 | 114 |
| Love | success_nonempty | 20 | 1000 |
| love story | success_nonempty | 20 | 1000 |
| ドラえもん | success_nonempty | 17 | 17 |
| 사랑 | success_nonempty | 20 | 35 |
| 愛 love | success_nonempty | 20 | 1000 |
| 爱情 Love | success_nonempty | 20 | 1000 |
| 海贼王 | success_nonempty | 20 | 56 |
| 不存在的影片ZXQ987654321 | success_nonempty | 20 | 1000 |
- 搜尋限制：不可能關鍵字仍非空；可能拆詞/模糊搜尋，不可將非空計為精確搜尋通過。
- 詳情 70151《第三调解室》：bfzym3u8 790集（HLS 790）
- 頁1/2完全相同且非空的分類：無
- 播放：**decode_pass**；解碼frames=70，時間微秒=2995374。
- 抽樣：《第三调解室》／bfzym3u8；不保存媒體URL、簽名或token。
- URL修復：本次沒有驗證可建議的替代URL；403不以換域、偽造身份或停用TLS處理。

## baidu_json

- 原 API：`https://api.apibdzy.com/api.php/provide/vod`
- 實測 API：`https://api.apibdzy.com/api.php/provide/vod`
- 分類：success_nonempty；葉分類測試 54/54，每類頁1/2。
- 分類：1:电影、2:电视剧、3:综艺、4:动漫、6:动作片、7:喜剧片、8:爱情片、9:科幻片、10:恐怖片、11:剧情片、12:战争片、13:大陆剧、14:欧美剧、15:韩剧、16:日剧、17:港澳剧、18:台湾剧、19:泰剧、20:纪录片、23:其他剧、25:大陆综艺、26:日韩综艺、27:港台综艺、28:欧美综艺、29:国产动漫、30:日韩动漫、31:欧美动漫、39:动画电影、44:港台动漫、45:海外动漫、47:演唱会、48:体育赛事、49:篮球、50:足球、51:预告片、52:斯诺克、53:影视解说、54:ai短剧、55:伦理、56:港台三级、57:韩国伦理、58:西方伦理、59:日本伦理、60:两性课堂、61:写真热舞、62:4K电影、63:有声动漫、64:女频恋爱、65:反转爽剧、66:古装仙侠、67:年代穿越、68:脑洞悬疑、69:现代都市、70:邵氏电影

| 搜尋詞 | 狀態 | 本頁筆數 | API總筆數 |
|---|---|---:|---:|
| 愛 | success_nonempty | 4 | 4 |
| 爱 | success_nonempty | 20 | 1988 |
| 愛情 | success_empty | 0 | 0 |
| 爱情 | success_nonempty | 20 | 293 |
| 复仇 | success_nonempty | 20 | 158 |
| 復仇 | success_empty | 0 | 0 |
| Love | success_nonempty | 6 | 6 |
| love story | success_empty | 0 | 0 |
| ドラえもん | success_empty | 0 | 0 |
| 사랑 | success_empty | 0 | 0 |
| 愛 love | success_empty | 0 | 0 |
| 爱情 Love | success_empty | 0 | 0 |
| 海贼王 | success_nonempty | 3 | 3 |
| 不存在的影片ZXQ987654321 | success_empty | 0 | 0 |
- 詳情 52365《炙热的告别》：dbm3u8 5集（HLS 5）
- 頁1/2完全相同且非空的分類：無
- 播放：**decode_pass**；解碼frames=74，時間微秒=2995374。
- 抽樣：《炙热的告别》／dbm3u8；不保存媒體URL、簽名或token。
- URL修復：本次沒有驗證可建議的替代URL；403不以換域、偽造身份或停用TLS處理。

## cjff_json

- 原 API：`http://cj.ffzyapi.com/api.php/provide/vod`
- 實測 API：`http://cj.ffzyapi.com/api.php/provide/vod`
- 分類：success_nonempty；葉分類測試 27/27，每類頁1/2。
- 分類：1:电影片、2:连续剧、3:综艺片、4:动漫片、6:动作片、7:喜剧片、8:爱情片、9:科幻片、10:恐怖片、11:剧情片、12:战争片、13:国产剧、14:香港剧、15:韩国剧、16:欧美剧、20:记录片、21:台湾剧、22:日本剧、23:海外剧、24:泰国剧、25:大陆综艺、26:港台综艺、27:日韩综艺、28:欧美综艺、29:国产动漫、30:日韩动漫、31:欧美动漫、32:港台动漫、33:海外动漫、34:伦理片、36:短剧

| 搜尋詞 | 狀態 | 本頁筆數 | API總筆數 |
|---|---|---:|---:|
| 愛 | success_nonempty | 1 | 1 |
| 爱 | success_nonempty | 20 | 1197 |
| 愛情 | success_empty | 0 | 0 |
| 爱情 | success_nonempty | 20 | 248 |
| 复仇 | success_nonempty | 20 | 78 |
| 復仇 | success_empty | 0 | 0 |
| Love | success_nonempty | 20 | 21 |
| love story | success_empty | 0 | 0 |
| ドラえもん | success_empty | 0 | 0 |
| 사랑 | success_empty | 0 | 0 |
| 愛 love | success_empty | 0 | 0 |
| 爱情 Love | success_empty | 0 | 0 |
| 海贼王 | success_nonempty | 20 | 20 |
| 不存在的影片ZXQ987654321 | success_empty | 0 | 0 |
- 詳情 99852《独家黑幕第二季》：feifan 8集（HLS 0）；ffm3u8 8集（HLS 8）
- 頁1/2完全相同且非空的分類：無
- 播放：**decode_pass**；解碼frames=71，時間微秒=2986667。
- 抽樣：《独家黑幕第二季》／ffm3u8；不保存媒體URL、簽名或token。
- URL修復：本次沒有驗證可建議的替代URL；403不以換域、偽造身份或停用TLS處理。

## 結論與限制

- 403屬存取拒絕，不是零結果；本機DNS／TLS／timeout僅代表本次環境觀測，不能宣稱全球永久失效。
- 未成功取得分類者不臆造分類ID，因此子分類測試標記不可用；搜尋與首頁補測仍執行。
- 成功零筆只表示該關鍵字在本次API回應沒有結果，不能據此宣稱不支援某語言。
- 建議只依已驗證HTTPS候選調整URL；其餘應由來源維護者確認公開API或存取政策。未對base/basic做任何修復。
- 完整請求證據、類別頁面ID、搜尋結果摘要、ffprobe/ffmpeg命令及錯誤保留於同目錄 MULTISITE_RESULTS.json。

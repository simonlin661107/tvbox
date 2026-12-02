// 博看听书專屬爬蟲；無外部 JS／JAR 依賴。
const LIST_API = 'https://api.bookan.com.cn/voice/book/list';
const UNITS_API = 'https://api.bookan.com.cn/voice/album/units';
const SEARCH_API = 'https://es.bookan.com.cn/api/v3/voice/book';
const INSTANCE = 25304;
const HEADERS = {'User-Agent': 'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'};

// 站方 API 沒有分類清單端點，11 個分類固定登記於此（ID 取自既有來源設定）。
// 用陣列而非物件：整數字串鍵會被打亂成數字遞增順序，保不住登記順序。
const CLASSES = [
    ['1305', '少年读物'], ['1304', '儿童文学'], ['1320', '国学经典'], ['1306', '文艺少年'], ['1309', '育儿心经'],
    ['1310', '心理哲学'], ['1307', '青春励志'], ['1312', '历史小说'], ['1303', '故事会'], ['1317', '音乐戏剧'], ['1319', '相声评书']
];
function classOf(id) {
    return CLASSES.find(item => item[0] === id);
}

function positive(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? Math.floor(number) : fallback;
}

function request(url) {
    const response = req(url, {headers: HEADERS, timeout: 20000});
    if (!response || Number(response.code) !== 200) throw new Error('博看 API HTTP 錯誤：' + (response ? response.code : '無回應'));
    let data;
    try { data = JSON.parse(response.content); }
    catch (error) { throw new Error('博看 API 未回傳有效 JSON'); }
    if (Number(data.code) !== 0) throw new Error('博看 API 回應失敗：' + (data.msg || 'code=' + data.code));
    if (!data.data) throw new Error('博看 API 回應缺少 data');
    return data.data;
}

function bookVod(item) {
    const extra = item.extra || {};
    return {
        vod_id: String(item.id),
        vod_name: item.name || '',
        vod_pic: item.cover || '',
        vod_remarks: item.total > 0 ? '共' + item.total + '集' : '',
        vod_actor: extra.author || '',
        vod_director: item.press || '',
        vod_content: item.intro || ''
    };
}

function listing(data, page) {
    // 書單與搜尋端點都回傳 last_page，頁數直接採用，不自行換算。
    return {
        page: positive(data.current_page, page),
        pagecount: positive(data.last_page, 1),
        total: Math.max(0, Number(data.total) || 0),
        list: (data.list || []).map(bookVod)
    };
}

function home() {
    // 首頁沿用既有行為：推薦區顯示「少年读物」（1305）第一頁。
    return JSON.stringify({
        class: CLASSES.map(item => ({type_id: item[0], type_name: item[1]})),
        list: listing(request(LIST_API + '?instance_id=' + INSTANCE + '&page=1&category_id=1305&num=24'), 1).list,
        filters: {}
    });
}

function homeVod() {
    return JSON.stringify(listing(request(LIST_API + '?instance_id=' + INSTANCE + '&page=1&category_id=1305&num=24'), 1));
}

function category(tid, pg) {
    const id = String(tid);
    if (!/^\d+$/.test(id) || !classOf(id)) throw new Error('無效的博看分類 ID：' + id);
    const page = positive(pg, 1);
    return JSON.stringify(listing(request(LIST_API + '?instance_id=' + INSTANCE + '&page=' + page + '&category_id=' + id + '&num=24'), page));
}

function detail(ids) {
    const id = String(Array.isArray(ids) ? ids[0] : ids);
    if (!/^\d+$/.test(id)) throw new Error('無效的博看專輯 ID：' + id);
    // units 端點每頁 200 集；依 last_page 逐頁取完，保留全量集數。
    let page = 1;
    let data = request(UNITS_API + '?album_id=' + id + '&page=' + page + '&num=200&order=1');
    let units = data.list || [];
    while (positive(data.current_page, page) < positive(data.last_page, 1) && page < 100) {
        page += 1;
        data = request(UNITS_API + '?album_id=' + id + '&page=' + page + '&num=200&order=1');
        units = units.concat(data.list || []);
    }
    if (!units.length) throw new Error('專輯沒有集數資料');
    const first = units[0];
    // units 端點不含專輯名稱；取第一集標題裡的《》，取不到才退回第一集的 ID（與既有來源行為一致）。
    const match = String(first.title || '').match(/《([^《》]+)》/);
    return JSON.stringify({
        list: [{
            vod_id: id,
            vod_name: match ? match[1] : String(first.id),
            vod_actor: '▶️创建于' + (first.created_at || ''),
            vod_year: String(first.created_at || '').split('-')[0],
            vod_director: '▶️更新于' + (first.updated_at || ''),
            vod_play_from: 'bookan',
            // 集數標題若含 # 會與分隔符衝突，換成全形字元。
            vod_play_url: units.map(it => String(it.title || '').replace(/#/g, '＃') + '$' + it.file).join('#')
        }]
    });
}

function search(wd, quick, pg) {
    const page = positive(pg, 1);
    // 關鍵字先經框架繁轉簡；站端 ES 不保證能自認繁體，故不再疊加候選。
    const query = String(wd == null ? '' : wd).trim().replace(/\s+/g, ' ');
    if (!query || query.length > 200) return JSON.stringify({page: page, pagecount: 1, total: 0, list: []});
    const data = request(SEARCH_API + '?instanceId=' + INSTANCE + '&keyword=' + encodeURIComponent(query) + '&pageNum=' + page + '&limitNum=20');
    return JSON.stringify(listing(data, page));
}

function play(flag, id) {
    const url = String(id == null ? '' : id).trim();
    if (!/^https?:\/\/[^\s]+$/i.test(url)) throw new Error('博看播放網址無效');
    // 集數檔為直連音訊（m4a 等），伺服器回傳 audio MIME 且支援 range，直接播放。
    return JSON.stringify({parse: 0, url: url, header: HEADERS});
}

export default {init: function () {}, home: home, homeVod: homeVod, category: category,
    detail: detail, search: search, play: play};

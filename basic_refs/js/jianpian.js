// 薦片兩版功能整合；直接 JSON API，無外部 JS／JAR 依賴。
const UA = 'Mozilla/5.0 (Linux; Android 7.1.2; wv) AppleWebKit/537.36 Version/4.0 Chrome/81.0.4044.117 Mobile Safari/537.36;appVersion:422;packageName:com.jp3.xg3';
let bases = ['https://www.zxfmj.com', 'http://fan123.zxfmj.com'];
let base = '';
function init(ext) {
    if (typeof ext === 'string' && ext.trim().startsWith('{')) ext = JSON.parse(ext);
    if (ext && Array.isArray(ext.site) && ext.site.length) bases = ext.site.filter(x => /^https?:\/\//.test(x)).map(x => x.replace(/\/$/, ''));
    base = '';
}
function request(path, params) {
    const query = Object.keys(params || {}).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&');
    let last;
    const candidates = base ? [base].concat(bases.filter(x => x !== base)) : bases;
    for (const host of candidates) {
        try {
            const r = req(host + path + '?' + query, {headers: {'User-Agent': UA}, timeout: 12000});
            if (!r || Number(r.code) !== 200) throw new Error('HTTP ' + (r ? r.code : '無回應'));
            const d = JSON.parse(r.content);
            if (Number(d.code) !== 1 || d.data == null) throw new Error('缺少有效 data');
            base = host;
            return d.data;
        } catch (e) { last = e; }
    }
    throw new Error('薦片 API 請求失敗：' + String(last));
}
const classes = [['1', '電影'], ['2', '電視劇'], ['3', '動漫'], ['4', '綜藝'], ['50', '紀錄片'], ['99', 'Netflix'], ['67', '短劇']];
function choice(key, name, values) {
    return {key, name, value: values.map(x => ({n: x[0], v: x[1]}))};
}
function filters() {
    const common = [choice('area', '地區', [['全部', ''], ['國產', '1'], ['中國香港', '3'], ['中國台灣', '6'], ['美國', '5'], ['韓國', '18'], ['日本', '2']]),
        choice('year', '年份', [['全部', ''], ['2026', '162'], ['2025', '107'], ['2024', '119'], ['2023', '153'], ['2022', '101'], ['2021', '118'], ['2020', '16'], ['2019', '7'], ['2018', '2'], ['2017', '3'], ['2016', '22']]),
        choice('sort', '排序', [['熱門', 'hot'], ['更新', 'update'], ['評分', 'rating']])];
    const out = {};
    for (const id of ['1', '2', '3', '4', '50', '99']) out[id] = common;
    out['67'] = [choice('category_id', '類型', [['全部', ''], ['言情', '70'], ['愛情', '71'], ['戰神', '72'], ['古代', '73'], ['萌娃', '74'], ['神醫', '75'], ['玄幻', '76'], ['重生', '77'], ['激情', '79'], ['時尚', '82'], ['劇情演繹', '83'], ['影視', '84'], ['人文社科', '85'], ['二次元', '86'], ['明星八卦', '87'], ['隨拍', '88'], ['個人管理', '89'], ['音樂', '90'], ['汽車', '91'], ['休閒', '92'], ['校園教育', '93'], ['遊戲', '94'], ['科普', '95'], ['科技', '96'], ['時政社會', '97'], ['萌寵', '98'], ['體育', '99'], ['穿越', '80'], ['閃婚', '112']])];
    return out;
}
function image(s) { return s && s.startsWith('/') ? 'https://img.cqkgy.com' + s : (s || ''); }
function video(v, tid) {
    const category = String(tid || (v.top_category || {}).id || '1');
    return {vod_id: category + ':' + String(v.id), vod_name: v.title || '', vod_pic: image(v.thumbnail || v.path || v.cover_image), vod_remarks: String(v.mask || v.score || '')};
}
function home() { return JSON.stringify({class: classes.map(x => ({type_id: x[0], type_name: x[1]})), filters: filters()}); }
function homeVod() {
    const data = request('/api/dyTag/list', {category_id: 88});
    if (!Array.isArray(data)) throw new Error('薦片推薦不是清單');
    const seen = new Set();
    const list = [];
    for (const group of data) for (const v of group.dataList || []) {
        if (!v.id || seen.has(String(v.id))) continue;
        seen.add(String(v.id)); list.push(video(v));
    }
    return JSON.stringify({list});
}
function category(tid, pg, filter, extend) {
    tid = String(tid);
    if (!classes.some(x => x[0] === tid)) throw new Error('無效的薦片分類');
    const page = Math.max(1, Math.floor(Number(pg) || 1));
    const e = extend || {};
    const params = {fcate_pid: tid, category_id: e.category_id || '', area: e.area || '', year: e.year || '', type: '', sort: e.sort || '', page};
    if (tid === '67') params.sort = 'update';
    const data = request(tid === '67' ? '/api/crumb/shortList' : '/api/crumb/list', params);
    if (!Array.isArray(data)) throw new Error('薦片分類不是清單');
    // API 未提供總數；不偽造總筆數，只提供下一頁探測。
    return JSON.stringify({page, pagecount: data.length ? page + 1 : page, limit: 15, list: data.map(v => video(v, tid))});
}
function detail(ids) {
    const id = String(Array.isArray(ids) ? ids[0] : ids);
    if (!/^\d+:\d+$/.test(id)) throw new Error('無效的薦片影片 ID');
    const [tid, vid] = id.split(':');
    const d = request(tid === '67' ? '/api/detail' : '/api/video/detailv2', tid === '67' ? {vid} : {id: vid});
    const sources = tid === '67' ? [{name: '短劇', source_list: (d.playlist || []).map(e => ({source_name: e.title, url: e.url}))}] : (d.source_list_source || []);
    const lines = [];
    for (const source of sources) {
        const episodes = (source.source_list || []).filter(e => e.url).map(e => ({name: String(e.source_name || '播放').replace(/[$#]/g, ' '), url: /^ftp/i.test(e.url) ? 'tvbox-xg:' + e.url : e.url}));
        // 已確認失效的 CDN 不放預設；仍保留線路供站方恢復後使用。
        const dead = episodes.length && episodes.every(e => /^https?:\/\/mv\.gzlcl\.com\//i.test(e.url));
        if (episodes.length) lines.push({name: String(source.name || '線路').replace(/[$#]/g, ' '), episodes, dead});
    }
    lines.sort((a, b) => Number(a.dead) - Number(b.dead));
    const names = values => (values || []).map(x => typeof x === 'string' ? x : x.name || '').filter(Boolean).join('/');
    return JSON.stringify({list: [{vod_id: id, vod_name: d.title || '', vod_pic: image(d.thumbnail || d.cover_image), vod_content: d.description || '', vod_year: String(d.year || ''), vod_area: d.area || '', vod_actor: names(d.actors), vod_director: names(d.directors),
        vod_play_from: lines.map(x => x.name).join('$$$'), vod_play_url: lines.map(x => x.episodes.map(e => e.name + '$' + e.url).join('#')).join('$$$')}]});
}
function search(wd, quick, pg) {
    wd = String(wd || '').trim();
    if (!wd) return JSON.stringify({list: []});
    const data = request('/api/v2/search/videoV2', {key: wd, category_id: 88, page: Math.max(1, Number(pg) || 1), pageSize: 20});
    if (!Array.isArray(data)) throw new Error('薦片搜尋不是清單');
    // 上游按別名／模糊條件搜尋；不可僅憑標題不含關鍵字就刪除外語匹配。
    return JSON.stringify({list: data.map(v => video(v))});
}
function play(flag, id) {
    const url = String(id);
    const vip = /^https?:\/\/(?:[^/]+\.)?(?:iqiyi\.com|v\.qq\.com|youku\.com|mgtv\.com|bilibili\.com)\//i.test(url);
    return JSON.stringify({parse: vip ? 1 : 0, jx: vip ? 1 : 0, url, header: {'User-Agent': UA, Referer: (base || bases[0]) + '/'}});
}
export default {init, home, homeVod, category, detail, search, play};

// 王子专属爬虫；无外部 JS／JAR 依赖。
// 由 spider.qist_tvbox.jar 的 AppGet 移植而来。
//
// 所有业务请求发往 <base>/api.php/<path>；base 取自站点 ext 的 url，
//   若 url 为空则向 ext 的 site 发 GET 拉取候选 URL 列表，取首个通过 HEAD 校验的项，
//   皆无效时回退为整段文本。
// 回应体 data 欄位为 AES/CBC 加密后的 Base64，密钥／IV 来自 ext 的 dataKey／dataIv（各 16 字元）。
// 播放依 URL 形态分流：
//   1) http 且含 ?url=／?key= → GET 後从回应体抽 url（JSON 或正则），url 再含 url= 则标 parse=1；
//   2) 直接媒体连结（m3u8／mp4／mkv）→ 原样回传；
//   3) 非 http 但含 ?url=／?key=，或含 html → 先 AES 解码 &url= 段，再试 parse_api 的 GET；
//   4) 回退 → 对原始串做 vodParse（url= 段 URL 编码），失败再取 Location 重定向。
// 弹幕 URL 指向本機伺服器 /proxy?do=appdanmu，埠取自 getPort()。

let base = '';
let dataKey = '';
let dataIv = '';
let deviceId = '';
let version = '';
let ua = '';
let token = '';

const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36';
// ext 加密档的解密密钥／IV（对应 merge.A.a.j），仅当 ext 不是 {／http 开头时启用。
const EXT_AES_KEY = 'CatVodAppGet2024';
const EXT_AES_IV = 'SpiderExtConfig!';

// ---------------- UTF-8 编码（供 javaUrlEncode 取 UTF-8 位元组；QuickJS 不保证有 TextEncoder） ----------------
function utf8Encode(str) {
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
        let code = str.charCodeAt(i);
        if (code >= 0xD800 && code <= 0xDBFF && i + 1 < str.length) {
            const low = str.charCodeAt(i + 1);
            if (low >= 0xDC00 && low <= 0xDFFF) {
                code = 0x10000 + ((code - 0xD800) << 10) + (low - 0xDC00);
                i++;
            }
        }
        if (code < 0x80) {
            bytes.push(code);
        } else if (code < 0x800) {
            bytes.push(0xC0 | (code >> 6), 0x80 | (code & 0x3F));
        } else if (code < 0x10000) {
            bytes.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
        } else {
            bytes.push(0xF0 | (code >> 18), 0x80 | ((code >> 12) & 0x3F), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
        }
    }
    return bytes;
}

// ---------------- ext 解析（{／http 原样，否则 Base64+AES/CBC 解密；对应 merge.A.a.j） ----------------
function parseExt(ext) {
    if (ext && typeof ext === 'object') return ext;
    if (typeof ext !== 'string') return null;
    let s = ext.trim();
    if (s === '') return null;
    if (s.charAt(0) !== '{' && s.indexOf('http') !== 0) {
        const dec = aesX('AES/CBC/PKCS5', false, s, true, EXT_AES_KEY, EXT_AES_IV, false);
        if (dec !== '') s = dec;
    }
    try { return JSON.parse(s); } catch (e) { return null; }
}

// ---------------- 请求头 ----------------
// 对应 AppGet.b()：只有 User-Agent，缺省时 okhttp/3.14.9。
function baseHeaders() {
    return {'User-Agent': (ua === '') ? 'okhttp/3.14.9' : ua};
}
// 播放用的 Chrome 标头：在 baseHeaders 基础上把 User-Agent 换成桌面 Chrome。
function chromeHeaders() {
    return {'User-Agent': CHROME_UA};
}

// ---------------- AES 加／解密（密钥／IV 来自 ext 的 dataKey／dataIv） ----------------
// 对应 merge.m.a.a：AES/CBC 解密，Base64 入、明文出。
function aesDecrypt(b64) {
    return aesX('AES/CBC/PKCS7', false, String(b64 == null ? '' : b64), true, dataKey, dataIv, false);
}
// 对应 merge.m.a.l：AES/CBC 加密，明文入、Base64 出（NO_WRAP）。
function aesEncryptB64(str) {
    return aesX('AES/CBC/PKCS7', true, String(str == null ? '' : str), false, dataKey, dataIv, true);
}

// ---------------- 主 API：POST 到 /api.php/<path>，解密回应 data（对应 AppGet.a） ----------------
function api(path, bodyJson) {
    try {
        const ts = Math.floor(Date.now() / 1000);
        const headers = baseHeaders();
        headers['Content-Type'] = 'application/x-www-form-urlencoded';
        headers['app-user-device-id'] = deviceId;
        headers['app-version-code'] = version;
        if (token !== '') headers['app-user-token'] = token;
        headers['app-api-verify-time'] = String(ts);
        headers['app-ui-mode'] = 'light';
        const url = base + '/api.php' + path;
        const resp = req(url, {method: 'post', body: bodyJson, headers: headers, timeout: 30000});
        if (!resp || resp.content == null) return '';
        const parsed = JSON.parse(String(resp.content));
        const data = parsed.data;
        if (data == null) return '';
        return aesDecrypt(data);
    } catch (e) {
        return '';
    }
}

// ---------------- vodParse 接口（带 verify-sign；对应 AppGet.c） ----------------
function vodParse(body) {
    try {
        const ts = String(Math.floor(Date.now() / 1000));
        const sign = aesEncryptB64(ts);
        const url = base + '/api.php/getappapi.index/vodParse';
        const headers = {};
        headers['User-Agent'] = ua;
        headers['Connection'] = 'Keep-Alive';
        headers['Content-Type'] = 'application/x-www-form-urlencoded';
        headers['app-version-code'] = version;
        if (token !== '') headers['app-user-token'] = token;
        headers['app-ui-mode'] = 'light';
        headers['app-user-device-id'] = deviceId;
        headers['app-api-verify-time'] = ts;
        headers['app-api-verify-sign'] = sign;
        const resp = req(url, {method: 'post', body: body, headers: headers, timeout: 30000});
        if (!resp || resp.content == null) return '';
        const parsed = JSON.parse(String(resp.content));
        const data = parsed.data;
        if (data == null) return '';
        const decrypted = aesDecrypt(data);
        if (decrypted === '') return '';
        const map = JSON.parse(decrypted);
        if (map == null || map.json == null) return '';
        const inner = JSON.parse(String(map.json));
        return (inner && inner.url != null) ? String(inner.url) : '';
    } catch (e) {
        return '';
    }
}

// ---------------- HTTP：GET 跟随重定向（对应 merge.k.b.l），回传 body 字串 ----------------
function httpGet(url, headers) {
    const u = String(url == null ? '' : url);
    if (u.indexOf('http') !== 0) return '';
    const resp = req(u, {headers: headers || {}, timeout: 30000});
    if (!resp || resp.content == null) return '';
    return String(resp.content);
}

// ---------------- HTTP：GET 不跟随重定向（对应 merge.k.b.b），回传 Location 标头 ----------------
function locationGet(url, headers) {
    const u = String(url == null ? '' : url);
    if (u.indexOf('http') !== 0) return '';
    const resp = req(u, {headers: headers || {}, redirect: 0, timeout: 30000});
    if (!resp || resp.headers == null) return '';
    const h = resp.headers;
    if (h['location'] != null) return String(h['location']);
    if (h['Location'] != null) return String(h['Location']);
    for (const k of Object.keys(h)) {
        if (String(k).toLowerCase() === 'location') return String(h[k]);
    }
    return '';
}

// ---------------- URL 有效性检查（HEAD、跟随重定向、10s，接受 200／301／302；对应 AppGet.isUrlValid） ----------------
function isUrlValid(url) {
    const u = String(url == null ? '' : url);
    if (u === '') return false;
    try {
        const resp = req(u, {method: 'header', redirect: 1, timeout: 10000});
        if (!resp) return false;
        const code = Number(resp.code);
        return code === 200 || code === 301 || code === 302;
    } catch (e) {
        return false;
    }
}

// ---------------- 播放串变换 ----------------
// 与 java.net.URLEncoder.encode(s, "UTF-8") 一致：保留 a-zA-Z0-9 . - * _，空格转 +，其余按 UTF-8 百分号编码。
function javaUrlEncode(s) {
    const bytes = utf8Encode(String(s));
    let out = '';
    for (const b of bytes) {
        const c = String.fromCharCode(b);
        if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') ||
            c === '.' || c === '-' || c === '*' || c === '_') {
            out += c;
        } else if (b === 32) {
            out += '+';
        } else {
            out += '%' + ((b < 16 ? '0' : '') + b.toString(16).toUpperCase());
        }
    }
    return out;
}

// 对应 AppGet.edu：将 url=<v>&token 中的 <v> 做 URL 编码。
function edu(s) {
    return String(s == null ? '' : s).replace(/(url=)(.*?)(?=&token)(&token)/g, function (m, g1, g2, g3) {
        return g1 + javaUrlEncode(g2) + g3;
    });
}

// 对应 AppGet.eduAesDecode：将 &url=<v>&token 中的 <v> 做 AES 解密。
function eduAesDecode(s) {
    return String(s == null ? '' : s).replace(/(&url=)(.*?)(?=&token)(&token)/g, function (m, g1, g2, g3) {
        return g1 + aesDecrypt(g2) + g3;
    });
}

// ---------------- 影片／筛选解析 ----------------
// 对应 AppGet.parseVodList：每项取 vod_id／vod_name／vod_pic／vod_remarks。
function parseVodList(arr) {
    const out = [];
    const list = Array.isArray(arr) ? arr : [];
    for (const item of list) {
        if (!item || typeof item !== 'object') continue;
        out.push({
            vod_id: item.vod_id != null ? String(item.vod_id) : '',
            vod_name: item.vod_name != null ? String(item.vod_name) : '',
            vod_pic: item.vod_pic != null ? String(item.vod_pic) : '',
            vod_remarks: item.vod_remarks != null ? String(item.vod_remarks) : ''
        });
    }
    return out;
}

// 对应 AppGet.createFilterItem：sort 的 key 转为 by；name 给中文标签；value 每项 n=v=原字串。
function buildFilterItem(name, list) {
    const values = [];
    const arr = Array.isArray(list) ? list : [];
    for (const s of arr) {
        const v = s != null ? String(s) : '';
        values.push({n: v, v: v});
    }
    const key = (name === 'sort') ? 'by' : name;
    let label = '';
    if (name === 'class') label = '类型';
    else if (name === 'lang') label = '语言';
    else if (name === 'area') label = '地区';
    else if (name === 'year') label = '年份';
    else if (name === 'sort') label = '排序';
    return {key: key, name: label, value: values};
}

// ---------------- 爬蟲方法 ----------------
// 对应 AppGet.init：url 优先；否则向 site 拉候选列表，取首个有效项，皆无效则用整段文本。
function init(ext) {
    const cfg = parseExt(ext) || {};
    let resolved = '';
    const url = cfg.url != null ? String(cfg.url) : '';
    const site = cfg.site != null ? String(cfg.site) : '';
    if (url !== '') {
        resolved = url;
    } else if (site !== '') {
        let text = '';
        if (site.indexOf('http') === 0) {
            const resp = req(site, {timeout: 30000});
            if (resp && resp.content != null) text = String(resp.content);
        }
        if (text !== '') {
            const lines = text.split('\n');
            let found = '';
            for (const line of lines) {
                const t = line.trim();
                if (t !== '' && isUrlValid(t)) { found = t; break; }
            }
            resolved = (found !== '') ? found : text;
        } else {
            resolved = '';
        }
    }
    base = resolved;
    dataKey = cfg.dataKey != null ? String(cfg.dataKey) : '';
    dataIv = cfg.dataIv != null ? String(cfg.dataIv) : '';
    deviceId = cfg.deviceId != null ? String(cfg.deviceId) : '';
    version = cfg.version != null ? String(cfg.version) : '';
    ua = cfg.ua != null ? String(cfg.ua) : '';
    token = cfg.token != null ? String(cfg.token) : '';
}

// 对应 AppGet.homeContent：initV119 → 分类（过滤特定栏位）＋筛选＋推荐片单。
function home() {
    const decrypted = api('/getappapi.index/initV119', '{}');
    let j = {};
    try { j = JSON.parse(decrypted || '{}'); } catch (e) { j = {}; }
    const classes = [];
    const filters = {};
    const typeList = Array.isArray(j.type_list) ? j.type_list : [];
    for (const t of typeList) {
        if (!t || typeof t !== 'object') continue;
        const typeId = t.type_id != null ? String(t.type_id) : '';
        const typeName = t.type_name != null ? String(t.type_name) : '';
        if (typeName.indexOf('正版QQ群') >= 0 || typeName === '伦理' || typeName === '福利' || typeName === '小影院') continue;
        classes.push({type_id: typeId, type_name: typeName});
        const ftlRaw = t.filter_type_list;
        const ftl = Array.isArray(ftlRaw) ? ftlRaw : null;
        if (ftl == null) continue;
        const items = [];
        for (const ft of ftl) {
            if (!ft || typeof ft !== 'object') continue;
            const fname = ft.name != null ? String(ft.name) : '';
            if (fname !== 'class' && fname !== 'area' && fname !== 'lang' && fname !== 'year' && fname !== 'sort') continue;
            if (ft.list == null) continue;
            items.push(buildFilterItem(fname, ft.list));
        }
        filters[typeId] = items;
    }
    const vods = parseVodList(Array.isArray(j.recommend_list) ? j.recommend_list : []);
    return JSON.stringify({class: classes, list: vods, filters: filters, parse: 0, jx: 0});
}

function homeVod() {
    return JSON.stringify({list: []});
}

// 对应 AppGet.categoryContent：typeFilterVodList?page=，筛选 class／lang／area／year／sort（by 转 sort）。
function category(tid, pg, filter, extend) {
    const body = {type_id: String(tid == null ? '' : tid)};
    if (filter && typeof filter === 'object') {
        for (const k of ['class', 'lang', 'area', 'year']) {
            if (filter[k] != null && String(filter[k]) !== '') body[k] = String(filter[k]);
        }
        if (filter.by != null && String(filter.by) !== '') body.sort = String(filter.by);
    }
    const page = String(pg == null ? '1' : pg);
    body.page = page;
    const path = '/getappapi.index/typeFilterVodList?page=' + page;
    const decrypted = api(path, JSON.stringify(body));
    let j = {};
    try { j = JSON.parse(decrypted || '{}'); } catch (e) { j = {}; }
    const vods = parseVodList(Array.isArray(j.recommend_list) ? j.recommend_list : []);
    return JSON.stringify({list: vods, parse: 0, jx: 0});
}

// 对应 AppGet.searchContent：searchList，type_id 固定 0、page 固定 1。
function search(key, quick, pg) {
    const body = {type_id: 0, keywords: String(key == null ? '' : key), page: 1};
    const decrypted = api('/getappapi.index/searchList', JSON.stringify(body));
    let j = {};
    try { j = JSON.parse(decrypted || '{}'); } catch (e) { j = {}; }
    const vods = parseVodList(Array.isArray(j.search_list) ? j.search_list : []);
    return JSON.stringify({list: vods, parse: 0, jx: 0});
}

// 对应 AppGet.detailContent：vodDetail → 各欄位＋播放组（$$$ 连接），播放串按 parse_api_url 是否 http 分流。
function detail(ids) {
    const values = Array.isArray(ids) ? ids : String(ids).split(',');
    const id = String(values[0] || '').trim();
    if (!id) throw new Error('无效的王子影片 ID');
    const body = {vod_id: id};
    const decrypted = api('/getappapi.index/vodDetail', JSON.stringify(body));
    let j = {};
    try { j = JSON.parse(decrypted || '{}'); } catch (e) { j = {}; }
    const vodObj = (j.vod && typeof j.vod === 'object') ? j.vod : {};
    const vodName = vodObj.vod_name != null ? String(vodObj.vod_name) : '';
    const vod = {
        vod_id: id,
        vod_name: vodName,
        vod_pic: vodObj.vod_pic != null ? String(vodObj.vod_pic) : '',
        vod_remarks: vodObj.vod_remarks != null ? String(vodObj.vod_remarks) : '',
        vod_content: vodObj.vod_content != null ? String(vodObj.vod_content) : '',
        vod_actor: vodObj.vod_actor != null ? String(vodObj.vod_actor) : '',
        vod_director: vodObj.vod_director != null ? String(vodObj.vod_director) : '',
        type_name: vodObj.vod_class != null ? String(vodObj.vod_class) : ''
    };
    const playList = Array.isArray(j.vod_play_list) ? j.vod_play_list : [];
    const shows = [];
    const groups = [];
    for (const pl of playList) {
        if (!pl || typeof pl !== 'object') continue;
        const pi = (pl.player_info && typeof pl.player_info === 'object') ? pl.player_info : {};
        const show = pi.show != null ? String(pi.show) : '';
        const parse = pi.parse != null ? String(pi.parse) : '';
        const urls = Array.isArray(pl.urls) ? pl.urls : [];
        const entries = [];
        for (const u of urls) {
            if (!u || typeof u !== 'object') continue;
            const uUrl = u.url != null ? String(u.url) : '';
            const parseApiUrl = u.parse_api_url != null ? String(u.parse_api_url) : '';
            const uToken = u.token != null ? String(u.token) : '';
            const name = u.name != null ? String(u.name) : '';
            const nid = u.nid != null ? String(u.nid) : '';
            if (/^https?:\/\//.test(parseApiUrl)) {
                entries.push(name + '$' + parseApiUrl + '|' + vodName + '|' + nid);
            } else {
                entries.push(name + '$parse_api=' + parse + '&url=' + aesEncryptB64(uUrl) + '&token=' + uToken + '|' + vodName + '|' + nid);
            }
        }
        shows.push(show);
        groups.push(entries.join('#'));
    }
    if (shows.length > 0) {
        vod.vod_play_from = shows.join('$$$');
        vod.vod_play_url = groups.join('$$$');
    }
    return JSON.stringify({list: [vod], parse: 0, jx: 0});
}

// 对应 AppGet.playerContent：五分支播放解析（详见档头说明）。
function play(flag, id) {
    try {
        let parts = String(id == null ? '' : id).split('|');
        if (parts.length === 4) parts = [parts[0], parts[2], parts[3]];
        const target = parts[0] != null ? String(parts[0]) : '';
        const name = parts[1] != null ? String(parts[1]) : '';
        const idx = parts[2] != null ? String(parts[2]) : '';
        let port = 9978;
        try { port = getPort(); } catch (e) {}
        if (port == null || port === '' || port <= 0) port = 9978;
        const danmaku = 'http://127.0.0.1:' + port + '/proxy?do=appdanmu&vodName=' + name + '&vodIndex=' + idx;
        const baseH = baseHeaders();
        const chromeH = chromeHeaders();
        const hasUrlOrKey = target.indexOf('?url=') >= 0 || target.indexOf('?key=') >= 0;
        const isHttp = /^https?:\/\//.test(target);

        // 分支一：http 且含 ?url=／?key= → GET 後从回应体抽 url。
        if (isHttp && hasUrlOrKey) {
            const content = httpGet(target, baseH);
            let url = '';
            if (content.indexOf('{') === 0) {
                try { const o = JSON.parse(content); url = o.url != null ? String(o.url) : ''; } catch (e) { url = ''; }
            } else {
                const m = /"url"\s*:\s*"([^"]+)"/.exec(content);
                if (m) url = m[1];
            }
            const result = {url: url, danmaku: danmaku, header: chromeH, jx: 0};
            if (url.indexOf('url=') >= 0) result.parse = 1; else result.parse = 0;
            return JSON.stringify(result);
        }
        // 分支二：直接媒体连结。
        if (/(m3u8|mp4|mkv)/.test(target)) {
            return JSON.stringify({url: target, danmaku: danmaku, header: baseH, parse: 0, jx: 0});
        }
        // 決定回退用的原始值 s：含 ?url=／?key= 或 html 时先 AES 解码。
        let s;
        if (hasUrlOrKey || target.indexOf('html') >= 0) {
            s = eduAesDecode(target);
            // parse_api 分支：对解码後的 parse_api 值发 GET。
            const m = /(parse_api=)(.*?)(?=&token)(&token)/.exec(s);
            if (m) {
                const content = httpGet(m[2], null);
                let url = '';
                try {
                    const bodyObj = JSON.parse(content);
                    const dataObj = bodyObj && bodyObj.data;
                    url = (dataObj && typeof dataObj === 'object' && dataObj.url != null) ? String(dataObj.url) : '';
                } catch (e) { url = ''; }
                if (url !== '') {
                    return JSON.stringify({url: url, danmaku: danmaku, header: chromeH, parse: 0, jx: 0});
                }
                const loc = locationGet(url, baseH);
                return JSON.stringify({url: loc, danmaku: danmaku, header: chromeH, parse: 0, jx: 0});
            }
        } else {
            s = target;
        }
        // 回退：先 vodParse（url= 段 URL 编码），失败再取原始串 s 的 Location 重定向。
        const parsed = vodParse(edu(s));
        if (parsed !== '') {
            return JSON.stringify({url: parsed, danmaku: danmaku, header: chromeH, parse: 0, jx: 0});
        }
        const loc = locationGet(s, baseH);
        return JSON.stringify({url: loc, danmaku: danmaku, header: chromeH, parse: 0, jx: 0});
    } catch (e) {
        return '';
    }
}

export default {init: init, home: home, homeVod: homeVod, category: category, detail: detail, search: search, play: play};

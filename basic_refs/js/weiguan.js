// 围观短剧专属爬虫；无外部 JS／JAR 依赖。
// 由 spider.qist_tvbox.jar 的 ShortWeiguan 移植而来。
const BASE = 'https://api.drama.9ddm.com/drama/home/';
const HEADERS = {
    'User-Agent': 'okhttp/5.1.0'
};

// 原 JAR 用 Build.MODEL／Build.BRAND 填 device_name／device_owning_firm。
// 纯 JS 环境无法读 Build，改用合理预设值，并允许用 ext 覆盖（deviceName／deviceBrand）。
let deviceName = 'SM-G9910';
let deviceBrand = 'samsung';
let clientInfo = '';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

// ---------------- UTF-8 编解码（QuickJS 不保证有 TextEncoder，自带实现） ----------------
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

function utf8Decode(bytes) {
    let out = '';
    let i = 0;
    while (i < bytes.length) {
        const b0 = bytes[i];
        let code;
        if (b0 < 0x80) {
            code = b0;
            i += 1;
        } else if (b0 < 0xE0) {
            code = ((b0 & 0x1F) << 6) | (bytes[i + 1] & 0x3F);
            i += 2;
        } else if (b0 < 0xF0) {
            code = ((b0 & 0x0F) << 12) | ((bytes[i + 1] & 0x3F) << 6) | (bytes[i + 2] & 0x3F);
            i += 3;
        } else {
            code = ((b0 & 0x07) << 18) | ((bytes[i + 1] & 0x3F) << 12) | ((bytes[i + 2] & 0x3F) << 6) | (bytes[i + 3] & 0x3F);
            i += 4;
            if (code > 0xFFFF) {
                code -= 0x10000;
                out += String.fromCharCode(0xD800 + (code >> 10), 0xDC00 + (code & 0x3FF));
                continue;
            }
        }
        out += String.fromCharCode(code);
    }
    return out;
}

// ---------------- Base64（与 Android Base64 NO_WRAP／DEFAULT 一致，标准 +／／ 与 = 填充） ----------------
const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function base64Encode(str) {
    const bytes = utf8Encode(str);
    let out = '';
    for (let i = 0; i < bytes.length; i += 3) {
        const b0 = bytes[i];
        const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
        const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
        out += B64_CHARS[b0 >> 2];
        out += B64_CHARS[((b0 & 3) << 4) | (b1 >> 4)];
        out += (i + 1 < bytes.length) ? B64_CHARS[((b1 & 15) << 2) | (b2 >> 6)] : '=';
        out += (i + 2 < bytes.length) ? B64_CHARS[b2 & 63] : '=';
    }
    return out;
}

function base64Decode(str) {
    const table = {};
    for (let i = 0; i < B64_CHARS.length; i++) table[B64_CHARS[i]] = i;
    str = String(str == null ? '' : str).replace(/=+$/, '');
    const bytes = [];
    let buffer = 0;
    let bits = 0;
    for (let i = 0; i < str.length; i++) {
        const val = table[str[i]];
        if (val === undefined) continue;
        buffer = (buffer << 6) | val;
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            bytes.push((buffer >> bits) & 255);
        }
    }
    return utf8Decode(bytes);
}

// ---------------- 初始化与查询串 ----------------
function random10() {
    let s = '';
    for (let i = 0; i < 10; i++) s += ALPHABET.charAt(Math.floor(Math.random() * 62));
    return s;
}

function ensureClientInfo() {
    if (!clientInfo) clientInfo = md5X(random10());
    return clientInfo;
}

function init(ext) {
    let cfg = null;
    if (typeof ext === 'string' && ext) {
        try { cfg = JSON.parse(ext); } catch (e) { cfg = null; }
    } else if (ext && typeof ext === 'object') {
        cfg = ext;
    }
    if (cfg) {
        if (cfg.deviceName != null) deviceName = String(cfg.deviceName);
        if (cfg.deviceBrand != null) deviceBrand = String(cfg.deviceBrand);
    }
    clientInfo = md5X(random10());
}

// 回傳不含前置分隔符的查詢串；get／postJson 依 path 是否已含 '?' 決定用 '?' 或 '&' 接上。
function query() {
    ensureClientInfo();
    return 'version_code=1600&version_name=1.6.0&device_name=' + deviceName +
        '&device_type=phone&is_first_day=true&is_first_24h=true&app_launch_way=icon' +
        '&default_homepage=homepage_interaction&device_owning_firm=' + deviceBrand +
        '&font_scale=default&os_type=1&clientInfo=' + clientInfo;
}

// ---------------- 请求与解析 ----------------
function get(path) {
    const sep = path.indexOf('?') >= 0 ? '&' : '?';
    const response = req(BASE + path + sep + query(), {headers: HEADERS, timeout: 30000});
    return parseBody(response, '围观短剧');
}

function postJson(path, data) {
    const sep = path.indexOf('?') >= 0 ? '&' : '?';
    const response = req(BASE + path + sep + query(), {method: 'post', postType: 'json', data: data, headers: HEADERS, timeout: 30000});
    return parseBody(response, '围观短剧');
}

function parseBody(response, label) {
    if (!response || Number(response.code) !== 200) throw new Error(label + ' API HTTP 错误：' + (response ? response.code : '无响应'));
    let body;
    try { body = JSON.parse(response.content); }
    catch (e) { throw new Error(label + ' API 未回传有效 JSON'); }
    return body;
}

function parseExt(ext) {
    if (typeof ext === 'string' && ext) {
        try { return JSON.parse(ext); } catch (e) { return null; }
    }
    return (ext && typeof ext === 'object') ? ext : null;
}

function positive(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? Math.floor(number) : fallback;
}

function video(id, name, pic, remarks) {
    return {
        vod_id: String(id == null ? '' : id),
        vod_name: name == null ? '' : String(name),
        vod_pic: pic == null ? '' : String(pic),
        vod_remarks: remarks == null ? '' : String(remarks)
    };
}

// ---------------- 爬蟲方法 ----------------
function home() {
    const body = get('shortVideoTags');
    const tags = Array.isArray(body.tags) ? body.tags : [];
    const classes = tags.map(tag => ({type_id: String(tag), type_name: String(tag)}));
    return JSON.stringify({class: classes, filters: {}});
}

function homeVod() {
    return JSON.stringify({list: []});
}

function category(tid, pg, filter, extend) {
    const ext = parseExt(extend);
    let subject = String(tid);
    if (ext && ext.cateId != null) subject = String(ext.cateId);
    const page = positive(pg, 1);
    const body = postJson('search', {
        audience: '全部',
        order: '最新',
        page: page,
        pageSize: 30,
        searchWord: '',
        subject: subject
    });
    const data = Array.isArray(body.data) ? body.data : [];
    const videos = data.map(item => video(item.oneId, item.title, item.horzPoster, item.episodeCount));
    const pagecount = videos.length < 30 ? page : page + 1;
    return JSON.stringify({list: videos, page: page, pagecount: pagecount, limit: 30, total: 2147483647});
}

function detail(ids) {
    const values = Array.isArray(ids) ? ids : String(ids).split(',');
    const id = String(values[0] || '').trim();
    if (!id) throw new Error('无效的围观短剧影片 ID');
    const body = get('shortVideoDetail?oneId=' + id + '&page=1&pageSize=1000&userId=0&queryAll=true');
    const vod = {
        vod_id: id,
        vod_name: body.title == null ? '' : String(body.title),
        vod_pic: body.vertPoster == null ? '' : String(body.vertPoster),
        vod_remarks: '短剧',
        vod_content: body.description == null ? '' : String(body.description)
    };
    const episodes = [];
    const list = Array.isArray(body.data) ? body.data : [];
    for (const item of list) {
        const order = item.playOrder == null ? '' : String(item.playOrder);
        const clarity = Array.isArray(item.videoClarityList) ? item.videoClarityList : [];
        episodes.push(order + '$' + base64Encode(JSON.stringify(clarity)));
    }
    if (episodes.length) {
        vod.vod_play_from = '短剧';
        vod.vod_play_url = episodes.join('#');
    }
    return JSON.stringify({list: [vod]});
}

function play(flag, id) {
    const raw = base64Decode(id);
    let items;
    try { items = JSON.parse(raw); }
    catch (e) { throw new Error('围观短剧播放 ID 解码失败'); }
    if (!Array.isArray(items)) items = [];
    const urlList = [];
    for (const item of items) {
        urlList.push(item.name == null ? '' : String(item.name));
        urlList.push(item.url == null ? '' : String(item.url));
    }
    return JSON.stringify({parse: 0, jx: 0, url: urlList, header: HEADERS});
}

function search(key, quick, pg) {
    const word = String(key == null ? '' : key).trim();
    const body = postJson('search', {
        audience: '',
        order: '',
        page: 1,
        pageSize: 30,
        searchWord: word,
        subject: ''
    });
    const data = Array.isArray(body.data) ? body.data : [];
    const videos = data.map(item => video(item.oneId, item.title, item.horzPoster, item.episodeCount));
    return JSON.stringify({list: videos});
}

export default {init: init, home: home, homeVod: homeVod, category: category,
    detail: detail, search: search, play: play};

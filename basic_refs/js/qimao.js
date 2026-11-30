// 七猫短剧专属爬虫；无外部 JS／JAR 依赖。
// 由 spider.qist_tvbox.jar 的 ShortQimao 移植而来。
// 原 JAR 在 init 时从 neptune.qmplaylet.com 拉取实际域名（bc／ks），失败则用预设值。
let baseStore = 'https://api-store.qmplaylet.com';
let baseRead = 'https://api-read.qmplaylet.com';

const SALT = 'd3dGiJc651gSQ8w1';
// 标准 Base64 字符 → 七猫自定义字符集（+→P、/→X、数字与字母各映射到一张 10／26 字表）。
const DIGIT_MAP = 'MUlErYWbdJ';
const UPPER_MAP = '9saI0oy_HGitgNA8Fk3hfRqC4p';
const LOWER_MAP = 'mBOuc6Kx5T-2zSZ1VvjQ7DwnLe';

// ---------------- UTF-8 编码（QuickJS 不保证有 TextEncoder，自带实现） ----------------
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

// ---------------- 标准 Base64（与 Android Base64 NO_WRAP 一致） ----------------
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

// 将标准 Base64 逐字替换为七猫自定义字符集（= 等其它字符保持原样）。
function qmSubstitute(b64) {
    let out = '';
    for (let i = 0; i < b64.length; i++) {
        const c = b64[i];
        if (c === '+') out += 'P';
        else if (c === '/') out += 'X';
        else if (c >= '0' && c <= '9') out += DIGIT_MAP[c.charCodeAt(0) - 48];
        else if (c >= 'A' && c <= 'Z') out += UPPER_MAP[c.charCodeAt(0) - 65];
        else if (c >= 'a' && c <= 'z') out += LOWER_MAP[c.charCodeAt(0) - 97];
        else out += c;
    }
    return out;
}

// ---------------- 初始化（拉取实际域名） ----------------
function init(ext) {
    const response = req('https://neptune.qmplaylet.com/playlet-domain-android.json', {
        headers: {'User-Agent': 'okhttp/4.10.0'}, timeout: 30000
    });
    if (response && Number(response.code) === 200) {
        let body = null;
        try { body = JSON.parse(response.content); } catch (e) { body = null; }
        const data = body && body.data;
        if (data) {
            if (data.bc) baseStore = String(data.bc).replace(/\/+$/, '');
            if (data.ks) baseRead = String(data.ks).replace(/\/+$/, '');
        }
    }
}

// ---------------- 请求签名 ----------------
// 查询串：按参数原始插入顺序拼接 key=value&，去掉末尾 &（与原 JAR 的 LinkedHashMap 一致）。
function buildQuery(params) {
    let q = '';
    for (const k of Object.keys(params)) {
        const v = params[k];
        q += k + '=' + (v == null ? '' : String(v)) + '&';
    }
    return q.replace(/&$/, '');
}

// sign1（查询串）：将参数按 key 排序后拼 key=value，再追加盐值，取 MD5。
function computeSign1(params) {
    const keys = Object.keys(params).sort();
    let s = '';
    for (const k of keys) {
        const v = params[k];
        s += k + '=' + (v == null ? '' : String(v));
    }
    s += SALT;
    return md5X(s);
}

// 设备信息（与 JAR 内 LinkedHashMap 相同字段与顺序），序列化后 Base64 再替换字符集。
function buildQmParams() {
    const deviceInfo = {
        static_score: '0.8',
        uuid: '00000000-6f7c-e347-0000-000000000000',
        'device-id': '202504012213236fa2ed536aed584e0cc8a6a09fe2f2d5f',
        mac: '',
        sourceuid: '9494817a02a93435',
        'refresh-type': '0',
        model: 'M2012K10C',
        'wlb-imei': '',
        AUTHORIZATION: '6bcc46919d10d06a',
        brand: 'Redmi',
        oaid: '',
        'oaid-no-cache': '',
        'sys-ver': '11',
        'trusted-id': '',
        'phone-level': 'H',
        imei: '',
        'wlb-uid': '6bcc46919d10d06a',
        'session-id': String(Date.now())
    };
    return qmSubstitute(base64Encode(JSON.stringify(deviceInfo)));
}

// 发起一次签名后的 GET 请求，回传解析后的 JSON 物件。
function qmGet(base, path, params) {
    const qmParams = buildQmParams();
    const sign1 = computeSign1(params);
    const query = {};
    for (const k of Object.keys(params)) query[k] = params[k];
    query.sign = sign1;
    const sign2 = md5X('AUTHORIZATION=app-version=10001application-id=com.duoduo.readchannel=va-vivo_lfis-white=net-env=1platform=androidqm-params=' + qmParams + 'reg=' + SALT);
    const headers = {
        'authorization': '',
        'reg': '',
        'is-white': '',
        'user-agent': 'webviewversion/0',
        'net-env': '1',
        'channel': 'va-vivo_lf',
        'platform': 'android',
        'application-id': 'com.duoduo.read',
        'app-version': '10001',
        'qm-params': qmParams,
        'no-permiss': '3',
        'sign': sign2
    };
    const url = base + path + '?' + buildQuery(query);
    const response = req(url, {headers: headers, timeout: 30000});
    if (!response || Number(response.code) !== 200) throw new Error('七猫短剧 API HTTP 错误：' + (response ? response.code : '无响应'));
    let body;
    try { body = JSON.parse(response.content); }
    catch (e) { throw new Error('七猫短剧 API 未回传有效 JSON'); }
    return body;
}

// ---------------- 影片资料解析 ----------------
function firstNonEmpty(values) {
    for (const v of values) {
        if (v != null && String(v) !== '') return String(v);
    }
    return '';
}

function video(id, name, pic, remarks) {
    return {
        vod_id: String(id == null ? '' : id),
        vod_name: name == null ? '' : String(name),
        vod_pic: pic == null ? '' : String(pic),
        vod_remarks: remarks == null ? '' : String(remarks)
    };
}

// 将回传影片数组转换为 vod 列表：ID 取 playlet_id／id，标题去 HTML 标签，
// 海报取多个候选字段第一个非空值，备注取集数／副标题。
function qimaoVideos(arr) {
    const list = Array.isArray(arr) ? arr : [];
    const out = [];
    for (const item of list) {
        if (!item || typeof item !== 'object') continue;
        const id = firstNonEmpty([item.playlet_id, item.id]);
        if (id === '') continue;
        let title = item.title;
        title = (title == null || String(title) === '') ? '' : String(title).replace(/<[^>]+>/g, '');
        const pic = firstNonEmpty([item.image_link, item.image, item.cover, item.vertical_cover, item.playlet_cover]);
        const remarks = firstNonEmpty([item.total_episode_num, item.total_num, item.sub_title]);
        out.push(video(id, title, pic, remarks));
    }
    return out;
}

// ---------------- 爬蟲方法 ----------------
function home() {
    const body = qmGet(baseStore, '/api/v1/playlet/index', {
        tag_id: '0',
        playlet_privacy: '1',
        operation: '1'
    });
    const items = (body && body.data && Array.isArray(body.data.tag_items)) ? body.data.tag_items : [];
    const classes = [];
    for (const item of items) {
        if (!item) continue;
        const id = item.tag_id;
        if (id == null || String(id) === '') continue;
        classes.push({type_id: String(id), type_name: item.tag_name == null ? '' : String(item.tag_name)});
    }
    return JSON.stringify({class: classes, filters: {}});
}

function homeVod() {
    return JSON.stringify({list: []});
}

function category(tid, pg, filter, extend) {
    const pageRaw = String(pg == null ? '' : pg);
    const nextId = pageRaw === '' ? '1' : pageRaw;
    const playletPrivacy = String(tid) === '0' ? '0' : '1';
    const body = qmGet(baseStore, '/api/v1/playlet/index', {
        tag_id: String(tid),
        next_id: nextId,
        playlet_privacy: playletPrivacy
    });
    const data = (body && body.data) || {};
    const videos = qimaoVideos(Array.isArray(data.list) ? data.list : []);
    const n = Number(pageRaw);
    const page = (Number.isFinite(n) && n > 0) ? Math.floor(n) : 1;
    const pagecount = videos.length === 0 ? page : page + 1;
    return JSON.stringify({list: videos, page: page, pagecount: pagecount, limit: 20, total: videos.length});
}

function detail(ids) {
    const values = Array.isArray(ids) ? ids : String(ids).split(',');
    const id = String(values[0] || '').trim();
    if (!id) throw new Error('无效的七猫短剧影片 ID');
    const body = qmGet(baseRead, '/player/api/v1/playlet/info', {playlet_id: id});
    const data = (body && body.data) || null;
    if (!data) {
        return JSON.stringify({list: [video(id, id, '', '')]});
    }
    const title = data.title == null ? '' : String(data.title);
    const pic = firstNonEmpty([data.image_link, data.image, data.cover]);
    const vod = {
        vod_id: id,
        vod_name: title,
        vod_pic: pic,
        vod_remarks: '',
        vod_content: data.intro == null ? '' : String(data.intro)
    };
    const playList = Array.isArray(data.play_list) ? data.play_list : [];
    const episodes = [];
    for (let i = 0; i < playList.length; i++) {
        const item = playList[i];
        if (!item) continue;
        let sort = item.sort;
        if (sort == null || String(sort) === '') sort = String(i + 1);
        const url = item.video_url;
        if (url == null || String(url) === '') continue;
        episodes.push('第' + String(sort) + '集$' + String(url));
    }
    if (episodes.length) {
        vod.vod_play_from = '七猫';
        vod.vod_play_url = episodes.join('#');
    }
    return JSON.stringify({list: [vod]});
}

function play(flag, id) {
    const url = String(id == null ? '' : id);
    if (url === '') {
        return JSON.stringify({parse: 0, url: ''});
    }
    const headers = {
        'User-Agent': 'webviewversion/0',
        'Referer': 'Dalvik/2.1.0 (Linux; U; Android 11; M2012K10C Build/RP1A.200720.011)'
    };
    return JSON.stringify({parse: 0, url: url, header: headers});
}

function search(key, quick, pg) {
    const word = String(key == null ? '' : key).trim();
    if (word === '') return JSON.stringify({list: []});
    const body = qmGet(baseStore, '/api/v1/playlet/search', {
        extend: '',
        page: '1',
        wd: word,
        read_preference: '0',
        '0': '6bcc46919d10d06a' + String(Date.now())
    });
    const data = (body && body.data) || {};
    const videos = qimaoVideos(Array.isArray(data.list) ? data.list : []);
    return JSON.stringify({list: videos, page: 1, pagecount: 2, limit: 20, total: videos.length});
}

export default {init: init, home: home, homeVod: homeVod, category: category,
    detail: detail, search: search, play: play};

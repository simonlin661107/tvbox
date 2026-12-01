// 河马短剧专属爬虫；无外部 JS／JAR 依赖。
// 由 spider.qist_tvbox.jar 的 ShortHema 移植而来。
//
// 该站所有请求／回应皆经 AES/CBC/PKCS5 加密：
//   请求体 = AES 加密后的 Base64（key=dzkjgfyxgshylgzm, iv=apiupdownedcrypt）
//   回应的 data／datas 欄位 = 另一段 AES 加密的 Base64，解密後才是 JSON。
// 另以一份缓存的「启动资讯」（同样 AES 加密）填入 datas 请求头；code==8 时重算重试。

const BASE = 'https://freevideo.zqqds.cn';
const AES_KEY = 'dzkjgfyxgshylgzm';
const AES_IV = 'apiupdownedcrypt';
// 原 JAR 播放标头使用 Build.MODEL；纯 JS 环境无法读取 Build，沿用 JAR 启动资讯里的装置型号。
const MODEL = 'M2012K10C';

// ---------------- 通用工具 ----------------
function pad2(n) { return n < 10 ? '0' + n : '' + n; }

// 与 java.util.UUID.randomUUID() 同格式的 v4 UUID（8-4-4-4-12 十六进制）。
function uuid() {
    const c = '0123456789abcdef';
    let s = '';
    for (let i = 0; i < 32; i++) s += c.charAt(Math.floor(Math.random() * 16));
    s = s.slice(0, 12) + '4' + s.slice(13);                                  // version 固定 4
    s = s.slice(0, 16) + ['8', '9', 'a', 'b'][Math.floor(Math.random() * 4)] + s.slice(17); // variant
    return s.slice(0, 8) + '-' + s.slice(8, 12) + '-' + s.slice(12, 16) + '-' + s.slice(16, 20) + '-' + s.slice(20, 32);
}

// 模拟 org.json 的取值语义（缺失／null 时回传预設值）。
function hasKey(obj, key) {
    return obj != null && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key);
}
function optInt(obj, key, def) {
    if (!hasKey(obj, key)) return def == null ? 0 : def;
    const v = Number(obj[key]);
    return Number.isFinite(v) ? v : (def == null ? 0 : def);
}
function optStr(obj, key) {
    if (!hasKey(obj, key) || obj[key] == null) return '';
    return String(obj[key]);
}
function optBool(obj, key, def) {
    if (!hasKey(obj, key) || obj[key] == null) return def;
    const v = obj[key];
    if (typeof v === 'boolean') return v;
    if (typeof v === 'string') return v === 'true';
    return def;
}

// ---------------- AES 加／解密 ----------------
// 与原 JAR 的 a3 相同：先压缩 JSON（去掉 ", " 与 ": " 的空格），
// 再 AES/CBC/PKCS5 加密，Base64 输出（aesX 内部即 NO_WRAP，与 JAR 一致）。
function encryptBody(object) {
    const compact = JSON.stringify(object).replace(/, /g, ',').replace(/: /g, ':');
    return aesX('AES/CBC/PKCS7', true, compact, false, AES_KEY, AES_IV, true);
}

function decryptData(base64Str) {
    return aesX('AES/CBC/PKCS7', false, String(base64Str == null ? '' : base64Str), true, AES_KEY, AES_IV, false);
}

// ---------------- 启动资讯（datas 请求头，缓存） ----------------
let datas = '';

// 与原 JAR 的 l() 相同字段的「启动资讯」，AES 加密後填入 datas 请求头。
function computeLaunchInfo() {
    const d = new Date();
    const ts = '' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) +
        pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds());
    // 原 JAR 只产生一个 UUID 同时填入 session1 与 session2。
    const session = uuid();
    return encryptBody({
        version: '3.6.0',
        pname: 'com.dz.hmjc',
        channelCode: 'HMJC1000001',
        utdidTmp: 'A' + ts + 'TVBX',
        token: '',
        utdid: '7d2e96f3ed64e228ef1b337de386cdce',
        os: 'android',
        osv: 30,
        brand: 'Redmi',
        model: 'M2012K10C',
        manu: 'Xiaomi',
        userId: '',
        launch: 'shortcut',
        mchid: 'HMJC1000001',
        nchid: 'HMJC1000004',
        session1: session,
        session2: session,
        startScene: 'shortcut',
        recSwitch: true,
        installTime: Date.now(),
        p: 36
    });
}

function ensureDatas() {
    if (datas) return datas;
    datas = computeLaunchInfo();
    return datas;
}

// ---------------- 加密 POST（对应原 JAR 的 b1） ----------------
function rawPost(path, bodyObj) {
    const encrypted = encryptBody(bodyObj);
    ensureDatas();
    const headers = {
        'User-Agent': 'okhttp/4.10.0',
        'Content-Type': 'application/json; charset=utf-8',
        'alg': 'HG45LKBS',
        'datas': datas,
        'x-request-id': uuid()
    };
    const response = req(BASE + path, {method: 'post', body: encrypted, headers: headers, timeout: 30000});
    if (!response) throw new Error('河马短剧 API 无响应');
    const content = response.content == null ? '' : String(response.content);
    if (content === '') throw new Error('河马短剧 API 未回传内容');
    let resp;
    try { resp = JSON.parse(content); }
    catch (e) { throw new Error('河马短剧 API 未回传有效 JSON'); }
    return resp;
}

// 对应原 JAR 的 b.b1：加密 POST→解析→code==8 重算 datas 重试→解密 data／datas。
function b1(path, body, retry) {
    const resp = rawPost(path, body);
    const code = optInt(resp, 'code', 0);
    const hasData = hasKey(resp, 'data');
    const hasDatas = hasKey(resp, 'datas');
    if (hasKey(resp, 'code') && code !== 0 && !hasData && !hasDatas) {
        if (code === 8 && !retry) {
            datas = ''; // 对应 b.Z()：重算启动资讯
            return b1(path, body, true);
        }
        throw new Error('hema api code=' + code + ' msg=' + optStr(resp, 'msg'));
    }
    let payload = optStr(resp, 'data');
    if (payload === '') payload = optStr(resp, 'datas');
    if (payload === '') return resp;
    const decrypted = decryptData(payload);
    if (decrypted === '') return resp;
    try { return JSON.parse(decrypted); }
    catch (e) { return resp; }
}

// ---------------- 影片资料解析 ----------------
// 对应原 JAR 的 ShortHema.b：bookId/bookName/coverWap/finishStatusCn；
// updateNum 非空时备注为「完成状态/更新集数」，videoStarsNum 非空时写入 vod_year（原 JAR 即如此）。
function vodList(arr) {
    const list = Array.isArray(arr) ? arr : [];
    const out = [];
    for (const item of list) {
        if (!item || typeof item !== 'object') continue;
        const bookId = optStr(item, 'bookId');
        const bookName = optStr(item, 'bookName');
        const coverWap = optStr(item, 'coverWap');
        const finishStatusCn = optStr(item, 'finishStatusCn');
        const updateNum = optStr(item, 'updateNum');
        const videoStarsNum = optStr(item, 'videoStarsNum');
        let remarks = finishStatusCn;
        if (updateNum !== '') remarks = finishStatusCn + '/' + updateNum + '集';
        const vod = {
            vod_id: bookId,
            vod_name: bookName,
            vod_pic: coverWap,
            vod_remarks: remarks
        };
        if (videoStarsNum !== '') vod.vod_year = videoStarsNum + '分';
        out.push(vod);
    }
    return out;
}

// 对应原 JAR 的 ShortHema.c：先取 columnData[].videoData[]，若无再取顶层 videoData[]。
function extractVods(resp) {
    let vods = [];
    const columnData = resp && resp.columnData;
    if (Array.isArray(columnData)) {
        for (const col of columnData) {
            if (!col || typeof col !== 'object') continue;
            if (!Array.isArray(col.videoData)) continue;
            vods = vods.concat(vodList(col.videoData));
        }
    }
    if (vods.length === 0 && resp && Array.isArray(resp.videoData)) {
        vods = vods.concat(vodList(resp.videoData));
    }
    return vods;
}

// ---------------- 播放连结抽取（对应原 JAR 的 a／d） ----------------
// a(obj)：String 需以 http 开头；JSONArray 取第一个 http 值。
function firstHttpUrl(obj) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj.indexOf('http') === 0 ? obj : '';
    if (Array.isArray(obj)) {
        for (const u of obj) {
            const s = String(u == null ? '' : u);
            if (s.indexOf('http') === 0) return s;
        }
    }
    return '';
}

// d(obj, flag)：优先 flag 指定欄位，其次 mp4Url，再 mp4SwitchUrl[]，最后遍历所有欄位找 http 值。
function extractUrl(obj, flag) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj.indexOf('http') === 0 ? obj : '';
    if (typeof obj !== 'object') return '';
    if (flag && hasKey(obj, flag)) {
        const u = firstHttpUrl(obj[flag]);
        if (u !== '') return u;
    }
    const mp4 = obj.mp4Url == null ? '' : String(obj.mp4Url);
    if (mp4.indexOf('http') === 0) return mp4;
    if (Array.isArray(obj.mp4SwitchUrl)) {
        for (const u of obj.mp4SwitchUrl) {
            const s = String(u == null ? '' : u);
            if (s.indexOf('http') === 0) return s;
        }
    }
    for (const key of Object.keys(obj)) {
        const u = firstHttpUrl(obj[key]);
        if (u !== '') return u;
    }
    return '';
}

// 从 mp4SwitchUrl[] 选取 host 含 hostKey 的连结（h264／narrowv3 優先）。
function pickSwitchUrl(content, hostKey) {
    if (content == null || !Array.isArray(content.mp4SwitchUrl)) return '';
    for (const pass of [true, false]) {
        for (const u of content.mp4SwitchUrl) {
            const s = String(u == null ? '' : u);
            if (s.indexOf('http') !== 0 || s.indexOf(hostKey) < 0) continue;
            if (pass && s.indexOf('narrowv3') < 0) continue;
            return s;
        }
    }
    return '';
}

// ---------------- 爬蟲方法 ----------------
function init(ext) {
    // 原 JAR 仅调用 super.init，无自定义初始化。
}

function home() {
    const body = {recSwitch: true, pageFlag: '', theaterSubscriptSwitch: true};
    const resp = b1('/free-video-portal/portal/1125', body, false);
    const classes = [];
    const filters = {};
    const channelGroupData = resp && resp.channelGroupData;
    if (Array.isArray(channelGroupData)) {
        for (const group of channelGroupData) {
            if (!group || typeof group !== 'object') continue;
            const typeId = String(optInt(group, 'channelGroupId', 0));
            let name = optStr(group, 'channelGroupName');
            if (name === '全部') name = '推荐';
            classes.push({type_id: typeId, type_name: name});
            const channelData = group.channelData;
            if (!Array.isArray(channelData) || channelData.length === 0) continue;
            const items = [];
            for (const ch of channelData) {
                if (!ch || typeof ch !== 'object') continue;
                const channelId = optInt(ch, 'channelId', 0);
                const channelName = optStr(ch, 'channelName');
                items.push({n: channelName, v: channelId + '@' + channelName});
            }
            if (items.length === 0) continue;
            filters[typeId] = [{key: 'class', name: '类型', value: items}];
        }
    }
    const vods = extractVods(resp);
    return JSON.stringify({class: classes, list: vods, filters: filters});
}

function homeVod() {
    return JSON.stringify({list: []});
}

function category(tid, pg, filter, extend) {
    const channelGroupId = optInt({v: tid}, 'v', 0);
    let channelId = 0;
    if (filter && typeof filter === 'object' && hasKey(filter, 'class')) {
        const classVal = filter.class == null ? '' : String(filter.class);
        if (classVal !== '' && classVal.indexOf('@') >= 0) {
            channelId = parseInt(classVal.split('@')[0]) || 0;
        }
    }
    const page = optInt({v: pg}, 'v', 0);
    const body = {
        recSwitch: true,
        pageFlag: page > 1 ? String(page - 1) : '',
        theaterSubscriptSwitch: true,
        channelGroupId: channelGroupId
    };
    if (channelId > 0) body.channelId = channelId;
    const resp = b1('/free-video-portal/portal/1125', body, false);
    const vods = extractVods(resp);
    const hasMore = optBool(resp, 'hasMore', vods.length >= 18);
    const pagecount = hasMore ? page + 1 : page;
    return JSON.stringify({
        list: vods,
        page: page,
        pagecount: pagecount,
        limit: 18,
        total: pagecount * 18
    });
}

function detail(ids) {
    const values = Array.isArray(ids) ? ids : String(ids).split(',');
    const id = String(values[0] || '').trim();
    if (!id) throw new Error('无效的河马短剧影片 ID');
    const body = {
        bookId: id,
        needNextChapter: 0,
        isNeedAlias: '',
        bookAlias: '',
        resolutionRate: '1080P'
    };
    const resp = b1('/free-video-portal/portal/1131', body, false);
    const videoInfo = (resp && resp.videoInfo != null && typeof resp.videoInfo === 'object') ? resp.videoInfo : resp;
    const vod = {
        vod_id: id,
        vod_name: optStr(videoInfo, 'bookName'),
        vod_pic: optStr(videoInfo, 'coverWap'),
        vod_remarks: optStr(videoInfo, 'finishStatusCn'),
        vod_content: optStr(videoInfo, 'introduction'),
        vod_actor: optStr(videoInfo, 'protagonist')
    };
    let chapterList = (resp && Array.isArray(resp.chapterList)) ? resp.chapterList : null;
    if (chapterList == null && videoInfo && Array.isArray(videoInfo.chapterList)) chapterList = videoInfo.chapterList;
    if (chapterList == null) {
        return JSON.stringify({list: [vod]});
    }
    const entries = [];
    for (const ch of chapterList) {
        if (!ch || typeof ch !== 'object') continue;
        const chapterName = optStr(ch, 'chapterName');
        const chapterId = optStr(ch, 'chapterId');
        entries.push(chapterName + '$' + id + '@' + chapterId);
    }
    const eps = entries.join('#');
    // 同一串集数列表以 $$$ 连接三次，但三条线路分别指向不同 CDN／编码（见 play()）：
    // 河马=默认（mp4Url）、河马2、河马3，让播放器可在 mfvideo 与 txonlmfvideo 间切换备援。
    // 默认线路行为与原 JAR 一致（原 JAR 三条同为 mp4Url）。
    vod.vod_play_from = '河马$$$河马2$$$河马3';
    vod.vod_play_url = eps + '$$$' + eps + '$$$' + eps;
    return JSON.stringify({list: [vod]});
}

function play(flag, id) {
    const idStr = String(id == null ? '' : id);
    const n = idStr.indexOf('@');
    if (!(n > 0 && n < idStr.length - 1)) {
        return JSON.stringify({parse: 0, url: ''});
    }
    const bookId = idStr.substring(0, n);
    const chapterId = idStr.substring(n + 1);
    const body = {
        bookId: bookId,
        chapterId: chapterId,
        unClockType: 'load',
        tierPlaySource: null,
        chapterIds: [chapterId],
        omap: {
            expId: null,
            logId: null,
            originName: 'bigdata_rec',
            recId: null,
            scene: 'dzmf_video_sc_reco',
            sceneId: 'dzmf_video_sc_reco',
            strategyId: 'godum7go',
            strategyName: 'omap'
        }
    };
    const resp = b1('/free-video-portal/portal/1139', body, false);
    let url = '';
    if (resp != null) {
        const ciRaw = resp.chapterInfo;
        let ci = null;
        if (Array.isArray(ciRaw) && ciRaw.length > 0) {
            ci = ciRaw[0];
        } else if (ciRaw != null && typeof ciRaw === 'object' && !Array.isArray(ciRaw)) {
            ci = ciRaw;
        }
        if (ci != null) {
            const content = ci.content;
            // 線路備援：河马2 優先异 CDN（txonlmfvideo）、河马3 優先 mfvideo，皆 h264 優先；
            // 預設「河马」仍走 extractUrl（mp4Url＝hevc/mfvideo），與原 JAR 行為一致。
            if (flag === '河马2') url = pickSwitchUrl(content, '://txonlmfvideo.');
            else if (flag === '河马3') url = pickSwitchUrl(content, '://mfvideo.');
            if (url === '') url = extractUrl(content, flag);
        }
        if (url === '' && hasKey(resp, 'ad')) {
            const ad = resp.ad;
            if (ad != null && typeof ad === 'object') url = extractUrl(ad.content, flag);
        }
    }
    const headers = {
        'User-Agent': 'aliplayer(appv=2.7.1&av=7.1.0&av2=7.1.0_46933858&os=android&ov=11&dm=' + MODEL + ')'
    };
    return JSON.stringify({parse: 0, url: url, header: headers});
}

function search(key, quick, pg) {
    const word = String(key == null ? '' : key).trim();
    const body = {keyword: word, page: 1, size: 15, hotWordType: 2};
    const resp = b1('/free-video-portal/portal/1803', body, false);
    let arr = resp && resp.searchVos;
    if (arr == null) arr = resp && resp.content;
    const vods = vodList(arr);
    return JSON.stringify({list: vods});
}

export default {init: init, home: home, homeVod: homeVod, category: category,
    detail: detail, search: search, play: play};

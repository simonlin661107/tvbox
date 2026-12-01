// 咕噜（gulu）专属爬虫；无外部 JS／JAR 依赖。
// 由 spider.qist_tvbox.jar 的 Gulu 移植而来。
//
// 协议为自製二进位 API，端点固定 http://103.45.132.22:19987/app/bn/v2：
//   1) handshake：ECDH secp256r1(P-256) 交换。客户端产生 EC 密钥对，
//      把 65 字节未压缩公钥 + "1.0.0" + 内层 pb 打包成 protobuf，
//      以 zlib(含 0x78 0x9C 头 + adler32)压缩後用 AES-256-CBC 加密
//      （密钥为随机 32 字元 hex，经 X-Handshake-Key 标头送出），
//      iv(16)||密文 做 Base64 送出去。回应同理（AES-CBC 加密的 zlib pb），
//      解出 sessionId 与伺服器 65 字节公钥。
//      会话 AES 密钥 = HMAC-SHA256(key=HMAC-SHA256(sessionId, shared32), msg="v2-session\x01")，
//      其中 shared32 = ECDH 共享点的 X 座标。
//   2) boot：callApi(1,0,…) 注册装置，回传模板覆盖（name→value 之 map）。
//   3) callApi(type, subType, payload)：所有内容呼叫。payload 为 protobuf，
//      以 raw deflate 压缩後用 AES-256-GCM(128-bit tag, 12-byte nonce) 加密，
//      包成 (1,ts),(2,nonce||密文) 的 protobuf 信封，POST 为 application/x-protobuf。
//
// QuickJS 没有 crypto／zlib 全域，故 SHA-256、HMAC、AES-256(CBC/GCM)、
// ECDH P-256(BigInt)、zlib deflate/inflate 与 protobuf 皆内联於此。
//
// 方法：
//   home()     → 12 个分类 + 每类年份／排序筛选
//   homeVod()  → 电视剧分类(9) 第 1 页 24 条
//   category() → callApi(3,66,{typeId,page,[year],[sort]})
//   detail()   → callApi(3,62,{id,"APP_PLATFORM_ANDROID_TV"})
//   search()   → callApi(3,61,{key,page,sort})，最多 3 次重試
//   play()     → http 直通 或 前缀→第三方模板 API 解析
// 弹幕 URL 指向本機伺服器 /proxy?do=diydanmu，埠取自 getPort()。

// ============================ 模块状态 ============================
let sessionId = '';
let aesKey = null;       // Uint8Array(32)
let deviceId = '';       // 16 个 hex 字元
let booted = false;
let bootTemplates = {};  // boot() 回传的模板覆盖 map

const API_URL = 'http://103.45.132.22:19987/app/bn/v2';
const UA = 'Dalvik/2.1.0 (Linux; U; Android 11; Pixel 4)';

// 分类 name → id
const TYPE_MAP = {movie: 8, tv: 9, variety: 10, anime: 11, short: 12, doc: 6, cn: 34, hk: 41, tw: 42, us: 35, kr: 36, jp: 38, th: 39, uk: 37, ru: 45};
// 前缀 → API name
const PREFIX_API = {CO4K_: '咖啡4K', rose_: '咖啡4K', 'NBY-': '蚂蚁', 'qsvip-': '熊出没', 'qingshan-': '熊出没', 'JP-': '旋风金牌', 'xfy-': '新咕噜4K'};
const PREFIX_KEYS = Object.keys(PREFIX_API);
// API name → 模板 URL
const API_TEMPLATE = {
    '咖啡4K': 'https://co4k.1ljx.com:32010/api/?key=6db7285d-c228-4cee-918e-67a01ef7c3f8&url=',
    '蚂蚁': 'https://api.nbyjson.top:7788/api/?key=8LJohkjTZHC2F9ct48&url=',
    '熊出没': 'https://jf.hxx2023.cc/api?key=Uw5rZokFSAywqcLN&url=',
    '旋风金牌': 'http://111.170.58.215:4470/api.php?id=',
    '咕噜金牌': 'http://111.170.58.215:4470/api.php?id=',
    '新咕噜4K': 'http://172.247.189.48:7788/dsxt/api.php?user=xt&key=969632c8da19b3ef8c56e5b51011d5e0&j=19227eae77225a30&url=',
    '咕噜4K': 'http://172.247.189.48:7788/dsxt/api.php?user=xt&key=e1234a9df0358c6d78f20721a1b7b055&j=b8582063bca37121&url='
};
// 资源 key → 显示名
const SOURCE_NAME = {dyttm3u8: '电影天堂', bfzym3u8: '暴风资源', lzm3u8: '量子资源', ffm3u8: '非凡资源', qq: '腾讯视频', qiyi: '爱奇艺', youku: '优酷', newxfyun: '咕噜4K', xfyun: '咕噜4K二线', CO4K: '咖啡4K超清', jplink: '金牌极速', rose: '玫瑰4K', NBY: '蚂蚁资源', qsvip: '旋风VIP', qingshan: '青山资源'};

// ============================ 基础工具 ============================
function utf8Encode(str) {
    const bytes = [];
    const s = String(str == null ? '' : str);
    for (let i = 0; i < s.length; i++) {
        let code = s.charCodeAt(i);
        if (code >= 0xD800 && code <= 0xDBFF && i + 1 < s.length) {
            const low = s.charCodeAt(i + 1);
            if (low >= 0xDC00 && low <= 0xDFFF) {
                code = 0x10000 + ((code - 0xD800) << 10) + (low - 0xDC00);
                i++;
            }
        }
        if (code < 0x80) bytes.push(code);
        else if (code < 0x800) bytes.push(0xC0 | (code >> 6), 0x80 | (code & 0x3F));
        else if (code < 0x10000) bytes.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
        else bytes.push(0xF0 | (code >> 18), 0x80 | ((code >> 12) & 0x3F), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
    }
    return bytes;
}

function utf8Decode(bytes) {
    if (!bytes || bytes.length === 0) return '';
    let out = '';
    let i = 0;
    while (i < bytes.length) {
        const b = bytes[i];
        let code;
        if (b < 0x80) { code = b; i += 1; }
        else if (b < 0xE0) { code = ((b & 0x1F) << 6) | (bytes[i + 1] & 0x3F); i += 2; }
        else if (b < 0xF0) { code = ((b & 0x0F) << 12) | ((bytes[i + 1] & 0x3F) << 6) | (bytes[i + 2] & 0x3F); i += 3; }
        else { code = ((b & 0x07) << 18) | ((bytes[i + 1] & 0x3F) << 12) | ((bytes[i + 2] & 0x3F) << 6) | (bytes[i + 3] & 0x3F); i += 4; }
        out += String.fromCodePoint(code);
    }
    return out;
}

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function base64Encode(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i += 3) {
        const b0 = bytes[i];
        const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
        const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
        const n = (b0 << 16) | (b1 << 8) | b2;
        out += B64_CHARS[(n >> 18) & 63];
        out += B64_CHARS[(n >> 12) & 63];
        out += (i + 1 < bytes.length) ? B64_CHARS[(n >> 6) & 63] : '=';
        out += (i + 2 < bytes.length) ? B64_CHARS[n & 63] : '=';
    }
    return out;
}
function base64Decode(str) {
    const s = String(str == null ? '' : str).replace(/[^A-Za-z0-9+/]/g, '');
    const out = [];
    let buf = 0, bits = 0;
    for (let i = 0; i < s.length; i++) {
        let c = s.charAt(i);
        if (c === '=') break;
        let v = B64_CHARS.indexOf(c);
        if (v < 0) continue;
        buf = (buf << 6) | v;
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            out.push((buf >> bits) & 0xFF);
        }
    }
    return Uint8Array.from(out);
}

function concatBytes() {
    const parts = arguments;
    let total = 0;
    for (const p of parts) total += (p || []).length;
    const out = new Array(total);
    let off = 0;
    for (const p of parts) {
        const arr = p || [];
        for (let i = 0; i < arr.length; i++) out[off++] = arr[i];
    }
    return Uint8Array.from(out);
}

function randBytes(n) {
    const out = new Array(n);
    for (let i = 0; i < n; i++) out[i] = Math.floor(Math.random() * 256);
    return Uint8Array.from(out);
}
function randHex(n) {
    const bytes = randBytes(n >> 1);
    let s = '';
    for (const b of bytes) s += (b < 16 ? '0' : '') + b.toString(16);
    return s;
}
function sleepMs(ms) {
    const end = Date.now() + ms;
    while (Date.now() < end) { /* 自旋等待（QuickJS 无阻塞 sleep） */ }
}

// bytes → 每字节一 char（charCode 0-255），供 req 以 charset=ISO-8859-1 传输二进位。
function bytesToLatin1(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return s;
}

// ============================ SHA-256 / HMAC ============================
const SHA_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
];
function sha256(bytes) {
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const len = bytes.length;
    const bitLen = len * 8;
    const pad = [];
    for (let i = 0; i < len; i++) pad.push(bytes[i]);
    pad.push(0x80);
    while (pad.length % 64 !== 56) pad.push(0);
    // 64-bit 长度（big-endian）
    for (let i = 7; i >= 0; i--) pad.push((bitLen / Math.pow(2, i * 8)) & 0xFF);
    const rotr = (x, n) => ((x >>> n) | (x << (32 - n))) >>> 0;
    for (let off = 0; off < pad.length; off += 64) {
        const w = new Array(64);
        for (let i = 0; i < 16; i++) {
            w[i] = ((pad[off + i * 4] << 24) | (pad[off + i * 4 + 1] << 16) | (pad[off + i * 4 + 2] << 8) | pad[off + i * 4 + 3]) >>> 0;
        }
        for (let i = 16; i < 64; i++) {
            const s0 = (rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)) >>> 0;
            const s1 = (rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)) >>> 0;
            w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
        }
        let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
        for (let i = 0; i < 64; i++) {
            const S1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
            const ch = ((e & f) ^ (~e & g)) >>> 0;
            const t1 = (h + S1 + ch + SHA_K[i] + w[i]) >>> 0;
            const S0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
            const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
            const t2 = (S0 + maj) >>> 0;
            h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
        }
        H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
        H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    const out = new Array(32);
    for (let i = 0; i < 8; i++) {
        out[i * 4] = (H[i] >>> 24) & 0xFF;
        out[i * 4 + 1] = (H[i] >>> 16) & 0xFF;
        out[i * 4 + 2] = (H[i] >>> 8) & 0xFF;
        out[i * 4 + 3] = H[i] & 0xFF;
    }
    return Uint8Array.from(out);
}
function hmacSha256(key, msg) {
    let k = key;
    if (k.length > 64) k = sha256(k);
    const ipad = new Array(64).fill(0x36);
    const opad = new Array(64).fill(0x5c);
    for (let i = 0; i < 64; i++) {
        ipad[i] ^= k[i] || 0;
        opad[i] ^= k[i] || 0;
    }
    const inner = sha256(concatBytes(Uint8Array.from(ipad), msg));
    return sha256(concatBytes(Uint8Array.from(opad), inner));
}

// ============================ AES-256 ============================
const SBOX = [
    0x63, 0x7c, 0x77, 0x7b, 0xf2, 0x6b, 0x6f, 0xc5, 0x30, 0x01, 0x67, 0x2b, 0xfe, 0xd7, 0xab, 0x76,
    0xca, 0x82, 0xc9, 0x7d, 0xfa, 0x59, 0x47, 0xf0, 0xad, 0xd4, 0xa2, 0xaf, 0x9c, 0xa4, 0x72, 0xc0,
    0xb7, 0xfd, 0x93, 0x26, 0x36, 0x3f, 0xf7, 0xcc, 0x34, 0xa5, 0xe5, 0xf1, 0x71, 0xd8, 0x31, 0x15,
    0x04, 0xc7, 0x23, 0xc3, 0x18, 0x96, 0x05, 0x9a, 0x07, 0x12, 0x80, 0xe2, 0xeb, 0x27, 0xb2, 0x75,
    0x09, 0x83, 0x2c, 0x1a, 0x1b, 0x6e, 0x5a, 0xa0, 0x52, 0x3b, 0xd6, 0xb3, 0x29, 0xe3, 0x2f, 0x84,
    0x53, 0xd1, 0x00, 0xed, 0x20, 0xfc, 0xb1, 0x5b, 0x6a, 0xcb, 0xbe, 0x39, 0x4a, 0x4c, 0x58, 0xcf,
    0xd0, 0xef, 0xaa, 0xfb, 0x43, 0x4d, 0x33, 0x85, 0x45, 0xf9, 0x02, 0x7f, 0x50, 0x3c, 0x9f, 0xa8,
    0x51, 0xa3, 0x40, 0x8f, 0x92, 0x9d, 0x38, 0xf5, 0xbc, 0xb6, 0xda, 0x21, 0x10, 0xff, 0xf3, 0xd2,
    0xcd, 0x0c, 0x13, 0xec, 0x5f, 0x97, 0x44, 0x17, 0xc4, 0xa7, 0x7e, 0x3d, 0x64, 0x5d, 0x19, 0x73,
    0x60, 0x81, 0x4f, 0xdc, 0x22, 0x2a, 0x90, 0x88, 0x46, 0xee, 0xb8, 0x14, 0xde, 0x5e, 0x0b, 0xdb,
    0xe0, 0x32, 0x3a, 0x0a, 0x49, 0x06, 0x24, 0x5c, 0xc2, 0xd3, 0xac, 0x62, 0x91, 0x95, 0xe4, 0x79,
    0xe7, 0xc8, 0x37, 0x6d, 0x8d, 0xd5, 0x4e, 0xa9, 0x6c, 0x56, 0xf4, 0xea, 0x65, 0x7a, 0xae, 0x08,
    0xba, 0x78, 0x25, 0x2e, 0x1c, 0xa6, 0xb4, 0xc6, 0xe8, 0xdd, 0x74, 0x1f, 0x4b, 0xbd, 0x8b, 0x8a,
    0x70, 0x3e, 0xb5, 0x66, 0x48, 0x03, 0xf6, 0x0e, 0x61, 0x35, 0x57, 0xb9, 0x86, 0xc1, 0x1d, 0x9e,
    0xe1, 0xf8, 0x98, 0x11, 0x69, 0xd9, 0x8e, 0x94, 0x9b, 0x1e, 0x87, 0xe9, 0xce, 0x55, 0x28, 0xdf,
    0x8c, 0xa1, 0x89, 0x0d, 0xbf, 0xe6, 0x42, 0x68, 0x41, 0x99, 0x2d, 0x0f, 0xb0, 0x54, 0xbb, 0x16
];
const RCON = [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36, 0x6c, 0xd8, 0xab, 0x4d, 0x9a];

function xtime(x) { return ((x << 1) ^ (((x >> 7) & 1) * 0x1b)) & 0xFF; }
function gmul(a, b) {
    let p = 0;
    for (let i = 0; i < 8; i++) {
        if (b & (1 << i)) p ^= a;
        a = xtime(a);
    }
    return p;
}
function aesKeySchedule(key) {
    // key: 32 bytes -> 44 words（每 word 4 bytes）
    const Nk = 8, Nr = 14;
    const w = new Array(Nk + 4 * Nr);
    for (let i = 0; i < Nk; i++) w[i] = [key[i * 4], key[i * 4 + 1], key[i * 4 + 2], key[i * 4 + 3]];
    for (let i = Nk; i < Nk + 4 * Nr; i++) {
        let t = w[i - 1].slice();
        if (i % Nk === 0) {
            const tmp = t[0];
            t[0] = SBOX[t[1]] ^ (RCON[i / Nk - 1]);
            t[1] = SBOX[t[2]];
            t[2] = SBOX[t[3]];
            t[3] = SBOX[tmp];
        } else if (i % Nk === 4) {
            t[0] = SBOX[t[0]];
            t[1] = SBOX[t[1]];
            t[2] = SBOX[t[2]];
            t[3] = SBOX[t[3]];
        }
        const prev = w[i - Nk];
        w[i] = [
            (prev[0] ^ t[0]) & 0xFF,
            (prev[1] ^ t[1]) & 0xFF,
            (prev[2] ^ t[2]) & 0xFF,
            (prev[3] ^ t[3]) & 0xFF
        ];
    }
    return w;
}
function aesBlockEncrypt(block, w) {
    // 16 bytes in/out，w 为轮密钥
    const s = block.slice(0, 16);
    // 以 16 元素数组按列主序处理：state[r + 4c]
    const stt = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) stt[r + 4 * c] = s[c * 4 + r];
    const addRoundKey = (rk) => {
        for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) stt[r + 4 * c] ^= w[rk * 4 + c][r];
    };
    const subBytes = () => { for (let i = 0; i < 16; i++) stt[i] = SBOX[stt[i]]; };
    const shiftRows = () => {
        const n = stt.slice();
        for (let c = 0; c < 4; c++) {
            n[0 + 4 * c] = stt[0 + 4 * c];
            n[1 + 4 * c] = stt[1 + 4 * ((c + 1) & 3)];
            n[2 + 4 * c] = stt[2 + 4 * ((c + 2) & 3)];
            n[3 + 4 * c] = stt[3 + 4 * ((c + 3) & 3)];
        }
        for (let i = 0; i < 16; i++) stt[i] = n[i];
    };
    const mixCols = () => {
        for (let c = 0; c < 4; c++) {
            const a0 = stt[0 + 4 * c], a1 = stt[1 + 4 * c], a2 = stt[2 + 4 * c], a3 = stt[3 + 4 * c];
            stt[0 + 4 * c] = gmul(a0, 2) ^ gmul(a1, 3) ^ a2 ^ a3;
            stt[1 + 4 * c] = a0 ^ gmul(a1, 2) ^ gmul(a2, 3) ^ a3;
            stt[2 + 4 * c] = a0 ^ a1 ^ gmul(a2, 2) ^ gmul(a3, 3);
            stt[3 + 4 * c] = gmul(a0, 3) ^ a1 ^ a2 ^ gmul(a3, 2);
        }
    };
    addRoundKey(0);
    for (let round = 1; round <= 13; round++) {
        subBytes(); shiftRows(); mixCols(); addRoundKey(round);
    }
    subBytes(); shiftRows(); addRoundKey(14);
    const out = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) out[c * 4 + r] = stt[r + 4 * c];
    return Uint8Array.from(out);
}
function aesBlockDecrypt(block, w) {
    // 反向轮密钥顺序
    const invW = [];
    for (let i = 14; i >= 0; i--) for (let c = 0; c < 4; c++) invW.push(w[i * 4 + c]);
    const stt = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) stt[r + 4 * c] = block[c * 4 + r];
    const addRoundKey = (rk) => {
        for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) stt[r + 4 * c] ^= invW[rk * 4 + c][r];
    };
    const invSubBytes = () => { for (let i = 0; i < 16; i++) stt[i] = INV_SBOX[stt[i]]; };
    const invShiftRows = () => {
        const n = stt.slice();
        for (let c = 0; c < 4; c++) {
            n[0 + 4 * c] = stt[0 + 4 * c];
            n[1 + 4 * c] = stt[1 + 4 * ((c + 3) & 3)];
            n[2 + 4 * c] = stt[2 + 4 * ((c + 2) & 3)];
            n[3 + 4 * c] = stt[3 + 4 * ((c + 1) & 3)];
        }
        for (let i = 0; i < 16; i++) stt[i] = n[i];
    };
    const invMixCols = () => {
        for (let c = 0; c < 4; c++) {
            const a0 = stt[0 + 4 * c], a1 = stt[1 + 4 * c], a2 = stt[2 + 4 * c], a3 = stt[3 + 4 * c];
            stt[0 + 4 * c] = gmul(a0, 14) ^ gmul(a1, 11) ^ gmul(a2, 13) ^ gmul(a3, 9);
            stt[1 + 4 * c] = gmul(a0, 9) ^ gmul(a1, 14) ^ gmul(a2, 11) ^ gmul(a3, 13);
            stt[2 + 4 * c] = gmul(a0, 13) ^ gmul(a1, 9) ^ gmul(a2, 14) ^ gmul(a3, 11);
            stt[3 + 4 * c] = gmul(a0, 11) ^ gmul(a1, 13) ^ gmul(a2, 9) ^ gmul(a3, 14);
        }
    };
    addRoundKey(0);
    for (let round = 1; round <= 13; round++) {
        invShiftRows(); invSubBytes(); addRoundKey(round); invMixCols();
    }
    invShiftRows(); invSubBytes(); addRoundKey(14);
    const out = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) out[c * 4 + r] = stt[r + 4 * c];
    return Uint8Array.from(out);
}
const INV_SBOX = (() => {
    const inv = new Array(256);
    for (let i = 0; i < 256; i++) inv[SBOX[i]] = i;
    return inv;
})();

function pkcs7Pad(data) {
    const p = 16 - (data.length % 16);
    if (p === 0) p = 16;
    const out = Array.from(data);
    for (let i = 0; i < p; i++) out.push(p);
    return Uint8Array.from(out);
}
function pkcs7Unpad(data) {
    if (data.length === 0 || data.length % 16 !== 0) return null;
    const p = data[data.length - 1];
    if (p === 0 || p > 16) return null;
    for (let i = data.length - p; i < data.length; i++) if (data[i] !== p) return null;
    return data.slice(0, data.length - p);
}
function aesCbcEncrypt(key, iv, data) {
    const w = aesKeySchedule(key);
    const padded = pkcs7Pad(data);
    const out = [];
    let prev = iv.slice(0);
    for (let i = 0; i < padded.length; i += 16) {
        const block = padded.slice(i, i + 16);
        const x = new Array(16);
        for (let j = 0; j < 16; j++) x[j] = block[j] ^ prev[j];
        const ct = aesBlockEncrypt(x, w);
        for (let j = 0; j < 16; j++) out.push(ct[j]);
        prev = ct;
    }
    return Uint8Array.from(out);
}
function aesCbcDecrypt(key, iv, data) {
    if (data.length === 0 || data.length % 16 !== 0) return null;
    const w = aesKeySchedule(key);
    const out = [];
    let prev = iv.slice(0);
    for (let i = 0; i < data.length; i += 16) {
        const ct = data.slice(i, i + 16);
        const pt = aesBlockDecrypt(ct, w);
        for (let j = 0; j < 16; j++) out.push(pt[j] ^ prev[j]);
        prev = ct;
    }
    return pkcs7Unpad(out);
}

// ---- AES-GCM（128-bit tag，12-byte nonce） ----
function gctr(key, w, ctr, data) {
    // CTR 模式（ctr 为 16 字节计数器）
    const out = [];
    const c = ctr.slice(0);
    for (let i = 0; i < data.length; i += 16) {
        const ks = aesBlockEncrypt(c, w);
        const chunk = data.slice(i, i + 16);
        for (let j = 0; j < chunk.length; j++) out.push(chunk[j] ^ ks[j]);
        // 计数器 +1（低 32 位 big-endian）
        for (let j = 15; j >= 12; j--) {
            c[j] = (c[j] + 1) & 0xFF;
            if (c[j] !== 0) break;
        }
    }
    return Uint8Array.from(out);
}
function ghash(H, y0, data) {
    // GHASH over GF(2^128)，data 可为 16 倍数
    let x = y0.slice(0);
    for (let i = 0; i < data.length; i += 16) {
        const block = data.slice(i, i + 16);
        // 补零到 16
        const b = Array.from(block);
        while (b.length < 16) b.push(0);
        // x = (x ^ b) * H
        for (let j = 0; j < 16; j++) x[j] ^= b[j];
        x = ghashMul(x, H);
    }
    return x;
}
function ghashMul(x, y) {
    // NIST GCM 域乘法：v 右移一位，被移出的最低位为 1 时 XOR R；R = 0xE1·2^120 只作用于首字节
    const v = Uint8Array.from(x);
    const z = new Array(16).fill(0);
    for (let i = 0; i < 128; i++) {
        const ybit = (y[i >> 3] >> (7 - (i & 7))) & 1;
        if (ybit) for (let j = 0; j < 16; j++) z[j] ^= v[j];
        const last = v[15] & 1;
        for (let j = 15; j > 0; j--) v[j] = (v[j] >> 1) | (v[j - 1] << 7);
        v[0] >>= 1;
        if (last) v[0] ^= 0xE1;
    }
    return Uint8Array.from(z);
}
function ctrInc16(j0) {
    const c = j0.slice(0);
    for (let j = 15; j >= 12; j--) { c[j] = (c[j] + 1) & 0xFF; if (c[j] !== 0) break; }
    return c;
}
function gcmLenBlock(len) {
    const bits = len * 8;
    const b = new Array(16).fill(0);
    b[12] = (bits >>> 24) & 0xFF; b[13] = (bits >>> 16) & 0xFF; b[14] = (bits >>> 8) & 0xFF; b[15] = bits & 0xFF;
    return b;
}
function gcmPad16(u8) {
    // GHASH 輸入的 C 需補零到 16 的倍數
    const out = Array.from(u8);
    while (out.length % 16 !== 0) out.push(0);
    return Uint8Array.from(out);
}
function aesGcmEncrypt(key, nonce, data) {
    // H = E_K(0^128)；J0 = nonce(12) || 0^31 || 1；数据用 J0+1 加密，tag = E_K(J0) XOR S
    const w = aesKeySchedule(key);
    const H = aesBlockEncrypt(Uint8Array.from(new Array(16).fill(0)), w);
    const j0 = concatBytes(nonce.slice(0, 12), [0, 0, 0, 1]);
    const ct = gctr(key, w, ctrInc16(j0), data);
    const s = ghash(H, new Array(16).fill(0), concatBytes(gcmPad16(ct), Uint8Array.from(gcmLenBlock(data.length))));
    const ej0 = aesBlockEncrypt(Uint8Array.from(j0), w);
    const tag = new Array(16);
    for (let i = 0; i < 16; i++) tag[i] = ej0[i] ^ s[i];
    return concatBytes(ct, Uint8Array.from(tag));
}
function aesGcmDecrypt(key, nonce, data) {
    if (data.length < 16) return null;
    const ct = data.slice(0, data.length - 16);
    const tag = data.slice(data.length - 16);
    const w = aesKeySchedule(key);
    const H = aesBlockEncrypt(Uint8Array.from(new Array(16).fill(0)), w);
    const j0 = concatBytes(nonce.slice(0, 12), [0, 0, 0, 1]);
    const s = ghash(H, new Array(16).fill(0), concatBytes(gcmPad16(ct), Uint8Array.from(gcmLenBlock(ct.length))));
    const ej0 = aesBlockEncrypt(Uint8Array.from(j0), w);
    let diff = 0;
    for (let i = 0; i < 16; i++) diff |= tag[i] ^ (ej0[i] ^ s[i]);
    if (diff !== 0) return null;
    return gctr(key, w, ctrInc16(j0), ct);
}

// ============================ ECDH P-256 (secp256r1) ============================
const P = 0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFFn;
const A = P - 3n;
const B = 0x5AC635D8AA3A93E7B3EBBD55769886BC651D06B0CC53B0F63BCE3C3E27D2604Bn;
const Gx = 0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296n;
const Gy = 0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5n;
const N = 0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551n;
function bmod(a, m) { const r = a % m; return r >= 0n ? r : r + m; }
function bmodInv(a, m) {
    a = bmod(a, m);
    let old_r = a, r = m;
    let old_s = 1n, s = 0n;
    while (r !== 0n) {
        const q = old_r / r;
        const nr = old_r - q * r; old_r = r; r = nr;
        const ns = old_s - q * s; old_s = s; s = ns;
    }
    return bmod(old_s, m);
}
function ptAdd(p1, p2) {
    if (p1 === null) return p2;
    if (p2 === null) return p1;
    if (p1.x === p2.x && bmod(p1.y + p2.y, P) === 0n) return null;
    if (p1.x === p2.x && p1.y === p2.y) return ptDouble(p1);
    const lambda = bmod(bmod(p2.y - p1.y, P) * bmodInv(bmod(p2.x - p1.x, P), P), P);
    const x = bmod(lambda * lambda - p1.x - p2.x, P);
    const y = bmod(lambda * bmod(p1.x - x, P) - p1.y, P);
    return { x, y };
}
function ptDouble(p) {
    if (p === null) return null;
    if (p.y === 0n) return null;
    const lambda = bmod(bmod(3n * p.x * p.x + A, P) * bmodInv(2n * p.y, P), P);
    const x = bmod(lambda * lambda - 2n * p.x, P);
    const y = bmod(lambda * bmod(p.x - x, P) - p.y, P);
    return { x, y };
}
function ptMul(k, p) {
    let result = null;
    let addend = p;
    k = bmod(k, N);
    while (k > 0n) {
        if (k & 1n) result = ptAdd(result, addend);
        addend = ptDouble(addend);
        k >>= 1n;
    }
    return result;
}
function bytesToBigInt(bytes) {
    let v = 0n;
    for (const b of bytes) v = (v << 8n) | BigInt(b);
    return v;
}
function bigIntTo32(big) {
    const out = new Array(32).fill(0);
    let v = big;
    for (let i = 31; i >= 0; i--) { out[i] = Number(v & 0xffn); v >>= 8n; }
    return Uint8Array.from(out);
}
function genECPair() {
    let d;
    for (;;) {
        d = bytesToBigInt(randBytes(32));
        if (d >= 1n && d < N) break;
    }
    return { priv: d, pub: ptMul(d, { x: Gx, y: Gy }) };
}

// ============================ zlib ============================
function adler32(data) {
    let a = 1, b = 0;
    const MOD = 65521;
    for (let i = 0; i < data.length; i++) {
        a = (a + data[i]) % MOD;
        b = (b + a) % MOD;
    }
    return ((b << 16) | a) >>> 0;
}
function deflateStored(data) {
    const out = [];
    const MAX = 65535;
    let i = 0;
    if (data.length === 0) {
        out.push(0x01, 0x00, 0x00, 0xff, 0xff);
        return Uint8Array.from(out);
    }
    while (i < data.length) {
        const end = Math.min(i + MAX, data.length);
        const isLast = end >= data.length;
        const len = end - i;
        const nlen = (~len) & 0xffff;
        out.push(isLast ? 0x01 : 0x00);
        out.push(len & 0xff, (len >> 8) & 0xff);
        out.push(nlen & 0xff, (nlen >> 8) & 0xff);
        for (let j = i; j < end; j++) out.push(data[j]);
        i = end;
    }
    return Uint8Array.from(out);
}
function deflateRaw(data) { return deflateStored(data); }
function deflateZlib(data) {
    const stored = deflateStored(data);
    const out = [0x78, 0x9C];
    for (const x of stored) out.push(x);
    const ad = adler32(data);
    out.push((ad >>> 24) & 0xff, (ad >>> 16) & 0xff, (ad >>> 8) & 0xff, ad & 0xff);
    return Uint8Array.from(out);
}

// ---- 完整 inflate（stored / fixed-Huffman / dynamic-Huffman） ----
function buildTree(lengths) {
    // 正规 Huffman：计算每 symbol 的 code，并构造二叉树
    const counts = new Array(16).fill(0);
    for (const l of lengths) if (l > 0 && l < 16) counts[l]++;
    const codes = new Array(lengths.length).fill(0);
    let code = 0;
    for (let len = 1; len <= 15; len++) {
        for (let sym = 0; sym < lengths.length; sym++) {
            if (lengths[sym] === len) { codes[sym] = code; code++; }
        }
        code <<= 1;
    }
    let root = {};
    for (let sym = 0; sym < lengths.length; sym++) {
        const l = lengths[sym];
        if (l === 0) continue;
        const c = codes[sym];
        let node = root;
        for (let i = l - 1; i >= 0; i--) {
            const bit = (c >> i) & 1;
            if (bit === 0) { if (!node.left) node.left = {}; node = node.left; }
            else { if (!node.right) node.right = {}; node = node.right; }
        }
        node.sym = sym;
    }
    return root;
}
function inflate(data) {
    let pos = 0, bitBuf = 0, bitCnt = 0;
    function ensure(n) {
        while (bitCnt < n) {
            if (pos >= data.length) throw new Error('inflate: EOF');
            bitBuf |= data[pos++] << bitCnt;
            bitCnt += 8;
        }
    }
    function readBit() {
        ensure(1);
        const b = bitBuf & 1;
        bitBuf >>>= 1;
        bitCnt--;
        return b;
    }
    function read(n) {
        ensure(n);
        const v = bitBuf & ((1 << n) - 1);
        bitBuf >>>= n;
        bitCnt -= n;
        return v;
    }
    function byteAlign() {
        // stored block：丟棄 header 字節剩餘位元，對齊到位元組邊界
        const rem = bitCnt & 7;
        if (rem) { bitBuf >>>= rem; bitCnt -= rem; }
    }
    const out = [];
    function decodeSym(tree) {
        let node = tree;
        while (node.sym === undefined) {
            const bit = readBit();
            node = bit === 0 ? node.left : node.right;
            if (!node) throw new Error('inflate: bad huffman');
        }
        return node.sym;
    }
    function copyBlock() {
        byteAlign();
        const len = read(16);
        const nlen = read(16);
        if (((~len) & 0xffff) !== nlen) throw new Error('inflate: NLEN');
        for (let i = 0; i < len; i++) out.push(read(8));
    }
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
    const LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
    const DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    function fixedTrees() {
        const ll = [];
        for (let i = 0; i <= 143; i++) ll.push(8);
        for (let i = 144; i <= 255; i++) ll.push(9);
        for (let i = 256; i <= 279; i++) ll.push(7);
        for (let i = 280; i <= 287; i++) ll.push(8);
        const dl = new Array(30).fill(5);
        return [buildTree(ll), buildTree(dl)];
    }
    function block(litTree, distTree) {
        for (;;) {
            const sym = decodeSym(litTree);
            if (sym === 256) break;
            if (sym < 256) {
                out.push(sym);
            } else {
                let len = LB[sym - 257] + (LX[sym - 257] ? read(LX[sym - 257]) : 0);
                const dsym = decodeSym(distTree);
                const dist = DB[dsym] + (DX[dsym] ? read(DX[dsym]) : 0);
                if (dist > out.length) throw new Error('inflate: dist');
                for (let i = 0; i < len; i++) out.push(out[out.length - dist]);
            }
        }
    }
    function dynamicTrees() {
        const hlit = read(5) + 257;
        const hdist = read(5) + 1;
        const hclen = read(4) + 4;
        const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
        const cl = new Array(19).fill(0);
        for (let i = 0; i < hclen; i++) cl[ORDER[i]] = read(3);
        const clTree = buildTree(cl);
        const lens = [];
        for (let i = 0; i < hlit + hdist; ) {
            const sym = decodeSym(clTree);
            if (sym < 16) { lens.push(sym); i++; }
            else if (sym === 16) { const rep = read(2) + 3; const pv = lens.length ? lens[lens.length - 1] : 0; for (let j = 0; j < rep; j++) { lens.push(pv); i++; } }
            else if (sym === 17) { const rep = read(3) + 3; for (let j = 0; j < rep; j++) { lens.push(0); i++; } }
            else { const rep = read(7) + 11; for (let j = 0; j < rep; j++) { lens.push(0); i++; } }
        }
        return [buildTree(lens.slice(0, hlit)), buildTree(lens.slice(hlit, hlit + hdist))];
    }
    for (;;) {
        const bfinal = readBit();
        const btype = read(2);
        if (btype === 0) copyBlock();
        else if (btype === 1) { const ft = fixedTrees(); block(ft[0], ft[1]); }
        else if (btype === 2) { const t = dynamicTrees(); block(t[0], t[1]); }
        else throw new Error('inflate: reserved');
        if (bfinal) break;
    }
    return Uint8Array.from(out);
}

// ============================ protobuf ============================
function PbEncoder() { this.buf = []; }
PbEncoder.prototype.writeVarint = function (v) {
    let n = BigInt(v);
    for (;;) {
        const b = Number(n & 0x7fn);
        n >>= 7n;
        if (n === 0n) { this.buf.push(b); break; }
        this.buf.push(b | 0x80);
    }
    return this;
};
PbEncoder.prototype.writeTag = function (n, wire) { return this.writeVarint((n << 3) | wire); };
PbEncoder.prototype.writeVar = function (n, v) { return this.writeTag(n, 0).writeVarint(v); };
PbEncoder.prototype.writeBytes = function (n, bytes) {
    const b = bytes || [];
    this.writeTag(n, 2).writeVarint(b.length);
    for (const x of b) this.buf.push(x);
    return this;
};
PbEncoder.prototype.writeStr = function (n, s) { return this.writeBytes(n, utf8Encode(s)); };
PbEncoder.prototype.toBytes = function () { return Uint8Array.from(this.buf); };

function decodePb(data) {
    const out = [];
    if (!data || data.length === 0) return out;
    let pos = 0;
    function readVarint() {
        let v = 0n, shift = 0n;
        for (;;) {
            if (pos >= data.length) throw new Error('varint EOF');
            const b = data[pos++] & 0xff;
            v |= BigInt(b & 0x7f) << shift;
            if ((b & 0x80) === 0) break;
            shift += 7n;
            if (shift > 63n) throw new Error('varint long');
        }
        return v;
    }
    while (pos < data.length) {
        try {
            const tag = readVarint();
            const n = Number(tag >> 3n);
            const wire = Number(tag & 0x7n);
            if (wire === 0) {
                out.push({ n, wire: 0, value: readVarint() });
            } else if (wire === 2) {
                const len = Number(readVarint());
                if (pos + len > data.length) break;
                out.push({ n, wire: 2, value: Uint8Array.from(data.slice(pos, pos + len)) });
                pos += len;
            } else if (wire === 1) {
                pos += 8;
            } else if (wire === 5) {
                pos += 4;
            } else {
                break;
            }
        } catch (e) {
            break;
        }
    }
    return out;
}

// ============================ GuluCrypto ============================
function pad32(bytes) {
    const out = new Array(32).fill(0);
    if (bytes.length === 32) return Uint8Array.from(bytes);
    if (bytes.length > 32) { for (let i = 0; i < 32; i++) out[i] = bytes[bytes.length - 32 + i]; }
    else { for (let i = 0; i < bytes.length; i++) out[32 - bytes.length + i] = bytes[i]; }
    return Uint8Array.from(out);
}

function handshake() {
    try {
        const kp = genECPair();
        const pubX = bigIntTo32(kp.pub.x);
        const pubY = bigIntTo32(kp.pub.y);
        const pubkey65 = concatBytes([4], pubX, pubY);
        const innerPb = new PbEncoder().writeVar(1, 1).writeVar(2, 1).writeVar(3, 1).toBytes();
        const pbReq = new PbEncoder().writeBytes(1, pubkey65).writeStr(2, '1.0.0').writeBytes(3, innerPb).toBytes();
        const zlibData = deflateZlib(pbReq);
        const aesKeyHex = randHex(32);
        const iv = randBytes(16);
        const key = Uint8Array.from(utf8Encode(aesKeyHex)); // 32 字节（AES-256）
        const ct = aesCbcEncrypt(key, iv, zlibData);
        const send = concatBytes(iv, ct);
        const sendB64 = base64Encode(send);
        const headers = {
            'Content-Type': 'application/x-protobuf',
            'User-Agent': UA,
            'X-Player-Page-Protection': '1',
            'X-Handshake-Key': aesKeyHex
        };
        const resp = req(API_URL, {method: 'post', body: sendB64, headers: headers, buffer: 0, timeout: 10000});
        if (!resp || resp.code === '' || resp.content == null) return false;
        const respBytes = base64Decode(String(resp.content));
        if (respBytes.length < 32) return false;
        const respIv = respBytes.slice(0, 16);
        const respCt = respBytes.slice(16);
        const plain = aesCbcDecrypt(key, respIv, respCt);
        if (plain == null || plain.length < 6) return false;
        const zlibData2 = plain.slice(2, plain.length - 4); // 去 0x78 0x9C 头与 4 字节 adler32
        let decoded;
        try { decoded = inflate(zlibData2); } catch (e) { return false; }
        let sid = '';
        let serverPub = null;
        for (const f of decodePb(decoded)) {
            if (f.n === 1 && f.wire === 2) sid = utf8Decode(f.value);
            else if (f.n === 2 && f.wire === 2) serverPub = f.value;
        }
        if (sid === '' || serverPub == null || serverPub.length < 65) return false;
        const X = bytesToBigInt(serverPub.slice(1, 33));
        const Y = bytesToBigInt(serverPub.slice(33, 65));
        const shared = ptMul(kp.priv, { x: X, y: Y });
        if (shared === null) return false;
        const shared32 = bigIntTo32(shared.x);
        const mac1 = hmacSha256(Uint8Array.from(utf8Encode(sid)), shared32);
        const v2msg = Uint8Array.from([118, 50, 45, 115, 101, 115, 115, 105, 111, 110, 1]);
        const derived = hmacSha256(mac1, v2msg);
        sessionId = sid;
        aesKey = Uint8Array.from(derived);
        return true;
    } catch (e) {
        return false;
    }
}

function callApi(type, subType, payload) {
    if (aesKey == null) return null;
    try {
        const ts = Date.now();
        const inner = new PbEncoder()
            .writeVar(1, ts).writeVar(2, type).writeVar(3, subType)
            .writeStr(4, deviceId).writeBytes(5, []).writeBytes(6, payload).writeVar(7, ts)
            .toBytes();
        const compressed = deflateRaw(inner);
        const nonce = randBytes(12);
        const enc = aesGcmEncrypt(aesKey, nonce, compressed);
        const wrapped = concatBytes(nonce, enc);
        const outer = new PbEncoder().writeVar(1, ts).writeBytes(2, wrapped).toBytes();
        const headers = {
            'Content-Type': 'application/x-protobuf; charset=ISO-8859-1',
            'User-Agent': UA,
            'X-Player-Page-Protection': '1',
            'X-Session-Id': sessionId
        };
        const resp = req(API_URL, {method: 'post', body: bytesToLatin1(outer), headers: headers, buffer: 2, timeout: 10000});
        if (!resp || resp.code === '' || resp.content == null) return null;
        const respBytes = base64Decode(String(resp.content));
        let wrapped2 = null;
        for (const f of decodePb(respBytes)) {
            if (f.n === 2 && f.wire === 2) { wrapped2 = f.value; break; }
        }
        if (wrapped2 == null || wrapped2.length < 28) return null;
        const nonce2 = wrapped2.slice(0, 12);
        const ct = wrapped2.slice(12);
        const plain = aesGcmDecrypt(aesKey, nonce2, ct);
        if (plain == null) return null;
        let innerPlain;
        try { innerPlain = inflate(plain); } catch (e) { return null; }
        let result = null;
        for (const f of decodePb(innerPlain)) {
            if (f.n === 4 && f.wire === 2) result = f.value;
        }
        return result;
    } catch (e) {
        return null;
    }
}

function boot() {
    try {
        // 版本門檻（2026-12-01 主機端矩陣）：伺服器端按登記版本放行內容請求；
        // 2.1.2 已停用（內容請求回「当前客户端版本已停用或未登记」、f4 空），
        // 2.1.9 為已登記版本（同批通過的还有 1.0.0、2.3.0、9.9.9），取最接近的正式版本。
        const pb1 = new PbEncoder().writeStr(1, '咕噜咕噜').writeStr(2, '2.1.9').writeStr(3, 'com.jymqfh.xee').writeStr(4, deviceId).writeStr(5, '219').toBytes();
        const pb2 = new PbEncoder()
            .writeStr(1, deviceId).writeVar(2, 0).writeStr(3, '11').writeStr(4, 'Pixel 4')
            .writeStr(5, 'google/redfin/redfin:11/RQ3A.211001.001').writeStr(6, 'google').writeStr(7, 'redfin')
            .writeVar(8, 0).writeStr(9, 'unknown').writeStr(10, 'unknown').writeVar(11, 0).writeVar(12, 30)
            .toBytes();
        const payload = new PbEncoder().writeStr(1, 'v1').writeStr(2, 'Android 11').writeStr(3, 'gulu').writeBytes(4, pb1).writeBytes(5, pb2).toBytes();
        const resp = callApi(1, 0, payload);
        if (resp == null) { booted = false; return false; }
        booted = true;
        bootTemplates = {};
        for (const f of decodePb(resp)) {
            if (f.n !== 7 || f.wire !== 2) continue;
            let name = '', value = '';
            for (const nf of decodePb(f.value)) {
                if (nf.n === 2 && nf.wire === 2) name = utf8Decode(nf.value);
                else if (nf.n === 3 && nf.wire === 2) value = utf8Decode(nf.value);
            }
            if (name !== '' && value !== '') bootTemplates[name] = value;
        }
        return true;
    } catch (e) {
        return false;
    }
}

function ensureBoot() {
    if (booted && aesKey != null) return;
    if (handshake()) boot();
}
function isBooted() { return booted && aesKey != null; }

// ============================ 影片解码 ============================
function decodeVod(bytes) {
    let id = '', year = '', name = '', pic = '', remarks = '';
    for (const f of decodePb(bytes)) {
        if (f.wire === 0) {
            if (f.n === 1) id = String(f.value);
            else if (f.n === 2) year = String(f.value);
        } else if (f.wire === 2) {
            if (f.n === 3) name = utf8Decode(f.value);
            else if (f.n === 6) pic = utf8Decode(f.value);
            else if (f.n === 11) remarks = utf8Decode(f.value);
            else if (f.n === 9 && remarks === '') remarks = utf8Decode(f.value);
        }
    }
    if (id === '' || name === '') return null;
    return {vod_id: id, vod_name: name, vod_pic: pic, vod_remarks: remarks, vod_year: year};
}

function decodeList(bytes, limit) {
    const out = [];
    if (bytes == null) return out;
    const top = decodePb(bytes);
    for (const t of top) {
        if (t.wire !== 2 || t.value.length < 30) continue;
        try {
            const nested = decodePb(t.value);
            let has66 = false;
            for (const nf of nested) {
                if (nf.n === 66 && nf.wire === 2) {
                    const vod = decodeVod(nf.value);
                    if (vod) out.push(vod);
                    has66 = true;
                }
            }
            if (has66) continue;
            let has20 = false;
            for (const nf of nested) {
                if (nf.n === 2 && nf.wire === 0) { has20 = true; break; }
            }
            if (has20) {
                const vod = decodeVod(t.value);
                if (vod) out.push(vod);
                break;
            }
            for (const nf of nested) {
                if (nf.n === 3 && nf.wire === 2 && nf.value.length > 30) {
                    const vod = decodeVod(nf.value);
                    if (vod) out.push(vod);
                }
            }
        } catch (e) { /* 忽略个别项 */ }
        if (out.length >= limit) break;
    }
    return out.slice(0, limit);
}

// ============================ 播放串变换 ============================
// 对应 Gulu.i：m3u8 品质提升替换。
function upQuality(url) {
    let s = String(url == null ? '' : url);
    if (s === '') return s;
    if (s.indexOf('.m3u8') >= 0) {
        s = s.replace(/\/\d{3,4}k[bB]?\//g, '/2000k/');
        s = s.replace(/index_\d+k/g, 'index_2000k');
        s = s.replace(/\/720[pP]\//g, '/1080p/');
    }
    return s;
}
// 对应 Gulu.e：依前缀匹配第三方 API。
function matchPrefix(s) {
    for (const key of PREFIX_KEYS) {
        if (String(s == null ? '' : s).startsWith(key)) return key;
    }
    return null;
}
// 与 java.net.URLEncoder.encode(s,"UTF-8") 一致：保留 a-zA-Z0-9 . - * _，空格转 +，其余按 UTF-8 百分号编码。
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

// ============================ 爬蟲方法 ============================
function init(ext) {
    deviceId = randHex(16);
    sessionId = '';
    aesKey = null;
    booted = false;
    bootTemplates = {};
    ensureBoot(); // 预热：与 JAR 的后台 Thread 相当
}

function home() {
    ensureBoot();
    const classes = [];
    const filters = {};
    const pairs = [
        ['movie', '电影'], ['tv', '电视剧'], ['variety', '综艺'], ['anime', '动漫'],
        ['short', '短剧'], ['doc', '纪录片'], ['cn', '大陆剧'], ['hk', '港剧'],
        ['tw', '台剧'], ['us', '美剧'], ['kr', '韩剧'], ['jp', '日剧']
    ];
    // 年份筛选值
    const yearValues = [{n: '全部', v: ''}];
    for (let y = 2026; y >= 2010; y--) yearValues.push({n: String(y), v: String(y)});
    yearValues.push({n: '更早', v: '2009'});
    const sortValues = [{n: '最热', v: 'vod_hits_week'}, {n: '最新', v: 'vod_time'}, {n: '评分', v: 'vod_score'}];
    for (const p of pairs) {
        classes.push({type_id: p[0], type_name: p[1]});
        filters[p[0]] = [
            {key: 'year', name: '年份', init: '', value: yearValues},
            {key: 'sort', name: '排序', init: 'vod_hits_week', value: sortValues}
        ];
    }
    return JSON.stringify({class: classes, list: [], filters: filters});
}

function homeVod() {
    ensureBoot();
    const payload = new PbEncoder().writeVar(1, 9).writeVar(2, 1).toBytes();
    const resp = callApi(3, 66, payload);
    if (resp == null || resp.length <= 0) return JSON.stringify({list: []});
    const vods = decodeList(resp, 24);
    return JSON.stringify({list: vods});
}

function category(tid, pg, filter, extend) {
    ensureBoot();
    let page = 1;
    const pgNum = Number(pg);
    if (!isNaN(pgNum) && String(pg) !== '') page = Math.floor(pgNum);
    const key = String(tid == null ? '' : tid);
    const typeId = TYPE_MAP[key] != null ? TYPE_MAP[key] : 9;
    const enc = new PbEncoder().writeVar(1, typeId).writeVar(2, page);
    if (filter && typeof filter === 'object') {
        const year = filter.year != null ? String(filter.year) : '';
        if (year !== '') enc.writeStr(3, year);
        const sort = filter.sort != null ? String(filter.sort) : '';
        if (sort !== '') {
            const inner = new PbEncoder().writeVar(1, 1).writeVar(2, 0).writeStr(3, sort).toBytes();
            enc.writeBytes(5, inner);
        }
    }
    const payload = enc.toBytes();
    const resp = callApi(3, 66, payload);
    const vods = decodeList(resp, 100);
    let threshold = 2;
    if (typeId >= 8 && typeId <= 12) threshold = 10;
    else if (typeId === 6) threshold = 3;
    const hasMore = vods.length >= threshold;
    const next = hasMore ? page + 1 : page;
    return JSON.stringify({list: vods, page: page, pagecount: next, limit: Math.max(vods.length, 12), total: vods.length});
}

function search(key, quick, pg) {
    ensureBoot();
    let page = 1;
    const pgNum = Number(pg);
    if (!isNaN(pgNum) && String(pg) !== '') page = Math.floor(pgNum);
    const inner = new PbEncoder().writeVar(1, 1).writeVar(2, 0).writeStr(3, 'vod_hits_week').toBytes();
    const payload = new PbEncoder().writeStr(1, String(key == null ? '' : key)).writeVar(2, page).writeBytes(5, inner).toBytes();
    let resp = null;
    for (let n = 0; n < 3; n++) {
        resp = callApi(3, 61, payload);
        if (resp != null && resp.length > 200) break;
        sleepMs(500 * Math.pow(2, n));
    }
    if (resp != null && resp.length >= 200) {
        const vods = decodeList(resp, 100);
        const hasMore = vods.length >= 10;
        const next = hasMore ? page + 1 : page;
        return JSON.stringify({list: vods, page: page, pagecount: next, limit: Math.max(vods.length, 12), total: vods.length});
    }
    return JSON.stringify({list: []});
}

function detail(ids) {
    ensureBoot();
    const values = Array.isArray(ids) ? ids : String(ids == null ? '' : ids).split(',');
    const idStr = String(values[0] || '').trim();
    const id = Number(idStr);
    if (idStr === '' || isNaN(id)) return JSON.stringify({list: []});
    const payload = new PbEncoder().writeVar(1, id).writeStr(4, 'APP_PLATFORM_ANDROID_TV').writeVar(5, 0).toBytes();
    const resp = callApi(3, 62, payload);
    if (resp == null || resp.length === 0) return JSON.stringify({list: []});
    let name = '', pic = '', content = '', remarks = '', area = '', year = '';
    const actors = [];
    const list2 = [];
    const list3 = [];
    const groups = [];
    for (const f of decodePb(resp)) {
        if (f.wire !== 2) continue;
        if (f.n === 5) name = utf8Decode(f.value);
        else if (f.n === 13) pic = utf8Decode(f.value);
        else if (f.n === 17) actors.push(utf8Decode(f.value));
        else if (f.n === 18) list2.push(utf8Decode(f.value));
        else if (f.n === 12) list3.push(utf8Decode(f.value));
        else if (f.n === 21) content = utf8Decode(f.value);
        else if (f.n === 22) remarks = utf8Decode(f.value);
        else if (f.n === 28) area = utf8Decode(f.value);
        else if (f.n === 30) year = utf8Decode(f.value);
        else if (f.n === 75) {
            let sourceName = '';
            const eps = [];
            for (const gf of decodePb(f.value)) {
                if (gf.n === 1 && gf.wire === 2) sourceName = utf8Decode(gf.value);
                else if (gf.n === 2 && gf.wire === 2 && gf.value.length > 10) {
                    let epId = '', epUrl = '', epName = '';
                    for (const ef of decodePb(gf.value)) {
                        if (ef.wire === 0 && ef.n === 1) epId = String(ef.value);
                        else if (ef.wire === 2 && ef.n === 3) epUrl = utf8Decode(ef.value);
                        else if (ef.wire === 2 && ef.n === 4) epName = utf8Decode(ef.value);
                    }
                    if (epUrl !== '') {
                        if (epName === '') epName = '第' + epId + '集';
                        eps.push([epName, epUrl]);
                    }
                }
            }
            if (eps.length > 0) groups.push({name: sourceName, eps: eps});
        }
    }
    const vod = {
        vod_id: String(id),
        vod_name: name,
        vod_pic: pic,
        vod_remarks: remarks,
        vod_content: content,
        vod_actor: actors.slice(0, 12).join('、'),
        vod_director: list2.join('、'),
        type_name: list3.slice(0, 4).join('/'),
        vod_year: year,
        vod_area: area
    };
    const playFroms = [];
    const urlLists = [];
    const used = {};
    for (const g of groups) {
        const entries = [];
        for (const ep of g.eps) {
            const nm = ep[0], url = ep[1];
            if (url.startsWith('http') || matchPrefix(url) != null) entries.push(nm + '$' + url);
        }
        if (entries.length === 0) continue;
        let playFrom = SOURCE_NAME[g.name] != null ? SOURCE_NAME[g.name] : g.name;
        if (used[playFrom]) playFrom = playFrom + '2';
        used[playFrom] = 1;
        playFroms.push(playFrom);
        urlLists.push(entries.join('#'));
    }
    vod.vod_play_from = playFroms.join('$$$');
    vod.vod_play_url = urlLists.join('$$$');
    return JSON.stringify({list: [vod]});
}

function play(flag, id) {
    try {
        if (String(id == null ? '' : id) === '') return JSON.stringify({list: [], msg: 'Empty ID'});
        const playHeader = {'User-Agent': UA};
        let port = 9978;
        try { port = getPort(); } catch (e) { /* ignore */ }
        if (port == null || port === '' || port <= 0) port = 9978;
        const danmaku = 'http://127.0.0.1:' + port + '/proxy?do=diydanmu';

        const target = String(id == null ? '' : id);
        // 分支一：http 直通
        if (target.startsWith('http')) {
            const isM3u8 = target.indexOf('.m3u8') >= 0 || target.indexOf('m.php') >= 0;
            const parse = isM3u8 ? 0 : 1;
            return JSON.stringify({url: upQuality(target), parse: parse, header: playHeader, danmaku: danmaku, jx: 0});
        }
        // 分支二：前缀 → 第三方模板 API
        let value = target;
        if (target.startsWith('CO4K_') || target.startsWith('rose_')) {
            if (target.indexOf('+') >= 0 && target.indexOf('%2B') < 0) {
                value = javaUrlEncode(target.replace(' ', '+')).replace('%3A', ':').replace('%2C', ',').replace('%5F', '_').replace('%2D', '-');
            }
        }
        const prefix = matchPrefix(value);
        if (prefix == null) return JSON.stringify({list: [], msg: 'Unknown Prefix'});
        const apiName = PREFIX_API[prefix];
        const tmplMap = (bootTemplates[apiName] != null) ? bootTemplates : API_TEMPLATE;
        const template = tmplMap[apiName];
        if (template == null) return JSON.stringify({list: [], msg: 'Missing API Template'});
        for (let attempt = 0; attempt < 2; attempt++) {
            const url = template + javaUrlEncode(value);
            const resp = req(url, {headers: playHeader, timeout: 10000});
            let u = '';
            if (resp && resp.content != null) {
                const content = String(resp.content);
                try {
                    const o = JSON.parse(content);
                    u = (o && o.url != null) ? String(o.url).trim() : '';
                } catch (e) {
                    const m = /"url"\s*:\s*"([^"]+)"/.exec(content);
                    u = m ? m[1] : '';
                }
            }
            if (u !== '') {
                const finalUrl = upQuality(u.replace(/\\\//g, '/'));
                return JSON.stringify({url: finalUrl, parse: 0, header: playHeader, danmaku: danmaku, jx: 0});
            }
            if (attempt < 1) sleepMs(600);
        }
        return JSON.stringify({list: [], msg: 'Parse Failed'});
    } catch (e) {
        return JSON.stringify({list: [], msg: 'Error'});
    }
}

export default {init: init, home: home, homeVod: homeVod, category: category, detail: detail, search: search, play: play};

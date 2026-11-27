// ikun资源專屬爬蟲；無外部 JS／JAR 依賴。
const API = 'https://www.ikunzy.com/api.php/provide/vod/';
const HEADERS = {'User-Agent': 'Mozilla/5.0'};

function positive(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? Math.floor(number) : fallback;
}

function request(params) {
    const query = Object.keys(params).map(key => encodeURIComponent(key) + '=' + encodeURIComponent(params[key])).join('&');
    const response = req(API + '?' + query, {headers: HEADERS, timeout: 20000});
    if (!response || Number(response.code) !== 200) throw new Error('ikun API HTTP 錯誤：' + (response ? response.code : '無回應'));
    let data;
    try { data = JSON.parse(response.content); }
    catch (error) { throw new Error('ikun API 未回傳有效 JSON'); }
    if (Number(data.code) !== 1 || !Array.isArray(data.list)) throw new Error('ikun API 回應失敗或缺少影片清單');
    return data;
}

function video(item) {
    const vod = Object.assign({}, item);
    vod.vod_id = String(item.vod_id);
    return vod;
}

function listing(data, page) {
    const limit = positive(data.limit, 20);
    const total = Math.max(0, Number(data.total) || 0);
    return {page: positive(data.page, page), pagecount: positive(data.pagecount, Math.max(1, Math.ceil(total / limit))),
        limit: limit, total: total, list: data.list.map(video)};
}

function home() {
    // 此站僅預設 list 端點回傳 class；ac=detail 不含分類。
    const data = request({});
    if (!Array.isArray(data.class)) throw new Error('ikun API 缺少分類選單');
    // 只顯示葉分類：父分類不會彙整子分類影片；保留沒有子分類的獨立分類。
    // ID 統一為字串，兼容 API 的數字／字串層級欄位；不逐分類探測或增加請求。
    const parents = new Set(data.class.filter(item => item.type_pid != null && String(item.type_pid) !== '0')
        .map(item => String(item.type_pid)));
    const classes = data.class.filter(item => !parents.has(String(item.type_id)));
    return JSON.stringify({class: classes.map(item => ({type_id: String(item.type_id), type_name: item.type_name})),
        list: request({ac: 'detail', pg: 1}).list.map(video), filters: {}});
}

function homeVod() {
    return JSON.stringify(listing(request({ac: 'detail', pg: 1}), 1));
}

function category(tid, pg) {
    if (!/^\d+$/.test(String(tid))) throw new Error('無效的 ikun 分類 ID');
    const page = positive(pg, 1);
    return JSON.stringify(listing(request({ac: 'detail', t: String(tid), pg: page}), page));
}

function detail(ids) {
    const values = Array.isArray(ids) ? ids : String(ids).split(',');
    if (!values.length || values.some(id => !/^\d+$/.test(String(id)))) throw new Error('無效的 ikun 影片 ID');
    const data = request({ac: 'detail', ids: values.join(',')});
    if (!data.list.length) throw new Error('ikun 找不到影片詳情');
    return JSON.stringify({list: data.list.map(video)});
}

// 由系統 OpenCC t2s 字元資料擷取的有限常見片名字元，不是完整繁簡或跨語言翻譯。
const TRADITIONAL = '魷鬥羅陸進擊來魚遊戲龍馬門風雲國時間愛戀戰傳說劍俠夢殺機學園靈異驚懼懸記錄動畫劇場絕終無雙萬與為這個們會過還開關東華樂聲後發裡臺灣韓歐區線網見長歲頭體實際現變獵獄獨獎獲輕轉輪迴歸續緣練張葉劉陳楊黃趙吳鄭謝馮許孫賈賓陣陽陰險隱離難飛鳥貓貝寵寶貴財賊貨販賽車騎驅達遠選遺闖閃電鐵鋼銀鐘錢鏡鎮鎖錯鋒錦餘餓飯館飲飾飄騙駭驗獸獅豬環當畢盜盤盡監礙禮禍種稱窮競筆籃籠簡級紀紅約純紙緊細組結絡統絲經綠維綱緒編總績繞繪繼聖聞聯聰職腦腳膽臉臨舉艦藝節莊蓮藍藥蘭虛號蝦蟲補裝複襲覺觀規視親觸計訊訓訪設訴詞評詩話詳認語誠誤誰課調談請論諜諧諸謀謊謎講謠證識譜譯議護讀讓豔負貢貧責買費貼資賞賢賣質賭賴賺贈贏趕趨躍蹤軀軒軌軟轟辦辭邊遙遞鄉釋鈴鉤鑑鑰鑽閉閱隊階隨隻雜雞霧靜響頁頂項順須預領頻題額顏願類顧顯颱飆飢養騰騷髮鬆鬧鬱魯鮮鯊鯨鳳鳴鴉鴨鵝鵬鶴鷹鹽麗麥點黨齊齒齡審擔擇據擬擁擠擴攔攝攜敗數敵斷於曉暫曆曬書術權極樓樹樣標橫櫃橋檔檢櫻歡殘毀氣漢湯溝滅滿漁潔潛澤濃濟濤瀉濕燈燒營燦爛爭爺牆牽犧狀猶狹';
const SIMPLIFIED = '鱿斗罗陆进击来鱼游戏龙马门风云国时间爱恋战传说剑侠梦杀机学园灵异惊惧悬记录动画剧场绝终无双万与为这个们会过还开关东华乐声后发里台湾韩欧区线网见长岁头体实际现变猎狱独奖获轻转轮回归续缘练张叶刘陈杨黄赵吴郑谢冯许孙贾宾阵阳阴险隐离难飞鸟猫贝宠宝贵财贼货贩赛车骑驱达远选遗闯闪电铁钢银钟钱镜镇锁错锋锦余饿饭馆饮饰飘骗骇验兽狮猪环当毕盗盘尽监碍礼祸种称穷竞笔篮笼简级纪红约纯纸紧细组结络统丝经绿维纲绪编总绩绕绘继圣闻联聪职脑脚胆脸临举舰艺节庄莲蓝药兰虚号虾虫补装复袭觉观规视亲触计讯训访设诉词评诗话详认语诚误谁课调谈请论谍谐诸谋谎谜讲谣证识谱译议护读让艳负贡贫责买费贴资赏贤卖质赌赖赚赠赢赶趋跃踪躯轩轨软轰办辞边遥递乡释铃钩鉴钥钻闭阅队阶随只杂鸡雾静响页顶项顺须预领频题额颜愿类顾显台飙饥养腾骚发松闹郁鲁鲜鲨鲸凤鸣鸦鸭鹅鹏鹤鹰盐丽麦点党齐齿龄审担择据拟拥挤扩拦摄携败数敌断于晓暂历晒书术权极楼树样标横柜桥档检樱欢残毁气汉汤沟灭满渔洁潜泽浓济涛泻湿灯烧营灿烂争爷墙牵牺状犹狭';

function simplified(text) {
    return text.split('').map(char => {
        const index = TRADITIONAL.indexOf(char);
        return index < 0 ? char : SIMPLIFIED.charAt(index);
    }).join('');
}

function search(wd, quick, pg) {
    const page = positive(pg, 1);
    const query = String(wd == null ? '' : wd).trim().replace(/\s+/g, ' ');
    // 空白不可變成全站清單；拒絕超長輸入，避免不必要的 API 請求。
    if (!query || query.length > 200) return JSON.stringify(listing({list: [], total: 0}, page));
    const converted = simplified(query);
    const candidates = [query, converted, converted.replace(/\s/g, ''),
        converted.replace(/([a-z])([A-Z])/g, '$1 $2')].filter((value, index, all) => all.indexOf(value) === index).slice(0, 3);
    let data;
    for (const candidate of candidates) {
        // HTTP／JSON／API 失敗直接往上拋，不能偽裝成零結果再重試。
        data = request({ac: 'detail', wd: candidate, pg: page});
        // 不刪除詞彙、不拆分混合語言、不以短前綴冒充長片名。
        // 一旦站端有匹配就保留原始排序及分頁，不合併不同查詢的總數。
        if (data.list.length || Number(data.total) > 0) break;
    }
    return JSON.stringify(listing(data, page));
}

function play(flag, id) {
    const url = String(id || '').trim();
    if (!/^https?:\/\/[^\s]+$/i.test(url)) throw new Error('ikun 播放網址無效');
    // 非媒體網址交由 App 嗅探，不把網頁誤當成可直放的影片。
    const direct = /\.(m3u8|mp4|m4v|mkv|webm|flv|mp3|aac)(?:[?#]|$)/i.test(url);
    return JSON.stringify({parse: direct ? 0 : 1, url: url, header: HEADERS});
}

export default {init: function () {}, home: home, homeVod: homeVod, category: category,
    detail: detail, search: search, play: play};

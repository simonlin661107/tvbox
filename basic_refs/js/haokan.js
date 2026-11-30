// 好看短剧专属爬虫；无外部 JS／JAR 依赖。
const BASE = 'https://sv.baidu.com';
const UA = 'Mozilla/5.0 (Linux; Android 11; M2012K10C Build/RP1A.200720.011; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/87.0.4280.141 Mobile Safari/537.36 haokan/7.80.0.18 (Baidu; P1 11)/imoaiX_03_11_C01K2102M/1043677m/5ACDB023CFB9D64743B08E51953F7C76%7CVSAJ32AVA/1/7.80.0.18/780001/1/immersiveMode/modeV4PlusWhite/isFirstInstall/bbqMode/bbqModeV2/blackStyle/isPlaylet Talos/1.8.7';
const HEADERS = {
    'User-Agent': UA,
    'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8',
    'Cookie': 'BAIDUCUID=giHCu0azv80G8SfQ0avU8gaaH8jfiv86ju2MugiR2i8-k3a35avAa1_mA',
    'Talos-Module-Version': '1.0.71.1',
    'Talos-Module-Name': 'shortDrama'
};

function positive(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? Math.floor(number) : fallback;
}

function post(path, data) {
    const response = req(BASE + path, {method: 'post', postType: 'form', data: data, headers: HEADERS, timeout: 30000});
    if (!response || Number(response.code) !== 200) throw new Error('好看短剧 API HTTP 错误：' + (response ? response.code : '无响应'));
    let body;
    try { body = JSON.parse(response.content); }
    catch (error) { throw new Error('好看短剧 API 未回传有效 JSON'); }
    return body;
}

function video(id, name, pic, remarks) {
    return {
        vod_id: String(id == null ? '' : id),
        vod_name: name == null ? '' : String(name),
        vod_pic: pic == null ? '' : String(pic),
        vod_remarks: remarks == null ? '' : String(remarks)
    };
}

function home() {
    const body = post('/haokan/ui-feed/playletShelfFeed?osbranch=a0', {from: 'feed'});
    const panels = (body.data && body.data.playlet_shelf_filter_panel) || [];
    const classes = [];
    for (const panel of panels) {
        const tags = (panel && panel.tag_list) || [];
        for (const tag of tags) {
            classes.push({type_id: String(tag.tag_id), type_name: tag.name == null ? '' : String(tag.name)});
        }
    }
    return JSON.stringify({class: classes, filters: {}});
}

function homeVod() {
    return JSON.stringify({list: []});
}

function category(tid, pg, filter, extend) {
    let ext = extend;
    if (typeof ext === 'string' && ext) {
        try { ext = JSON.parse(ext); }
        catch (error) { ext = null; }
    }
    // 与原 JAR 相同：筛选或 ext 提供 cateId 时覆盖分类 ID。
    let tagId = String(tid);
    if (ext && ext.cateId != null) tagId = String(ext.cateId);
    const page = positive(pg, 1);
    const body = post('/haokan/ui-feed/playletTagsFeed?osbranch=a0', {tag_id: tagId, rn: '9', pn: String(page)});
    const list = (body.data && body.data.list) || [];
    const videos = list.map(item => video(item.playlet_id, item.playlet_title, item.playlet_poster, item.episodes_num_text));
    return JSON.stringify({
        list: videos,
        page: page,
        pagecount: 238609295,
        limit: 9,
        total: 2147483647
    });
}

function detail(ids) {
    const values = Array.isArray(ids) ? ids : String(ids).split(',');
    const id = String(values[0] || '').trim();
    if (!id) throw new Error('无效的好看短剧影片 ID');
    // 先向 appui/api 的 video/commonlist 换取影片 vid，再查询单集列表。
    const common = 'enable_enter_playlet=0&seek_time=0&hotspot=0&auto_show_hot_point_panel=0&type=playlet&commonlist_id=' + Date.now() +
        '&scene=&vid=&enable_atlas=0&mark_pn=&uk=&ctime=0&from=playlet_new&id=' + id + '&rn=10&pn=1&direction=3';
    const appBody = post('/appui/api?osbranch=a0', {'video/commonlist': common});
    const results = appBody['video/commonlist'] && appBody['video/commonlist'].data && appBody['video/commonlist'].data.results;
    const vid = (results && results[0] && results[0].content && results[0].content.vid) || '';
    const body = post('/haokan/ui-video/playlet/rec/detail?osbranch=a0', {vid: String(vid), playlet_id: id});
    const data = body.data || {};
    const vod = {
        vod_id: id,
        vod_name: data.playlet_title == null ? '' : String(data.playlet_title),
        vod_pic: data.playlet_poster == null ? '' : String(data.playlet_poster),
        vod_content: data.description == null ? '' : String(data.description),
        vod_actor: '',
        vod_director: ''
    };
    // 单集 ID 格式：第N集$vid|||playlet_id，供播放阶段拆分。
    const episodes = [];
    const vidList = data.vid_list || [];
    for (let i = 0; i < vidList.length; i++) {
        episodes.push('第' + (i + 1) + '集$' + vidList[i] + '|||' + id);
    }
    if (episodes.length) {
        vod.vod_play_from = '短剧';
        vod.vod_play_url = episodes.join('#');
    }
    return JSON.stringify({list: [vod]});
}

// 清晰度优先 1080p，其次 sc，最后取第一个可用连结。
function clarityUrl(urls) {
    for (const item of urls) if (item.key === '1080p') return item.url;
    for (const item of urls) if (item.key === 'sc') return item.url;
    return urls.length ? urls[0].url : '';
}

function play(flag, id) {
    const parts = String(id || '').split('|||');
    const vid = parts[0] || '';
    const playletId = parts[1] || '';
    const relate = 'method=post&vid=' + vid + '&immersive_mode=v4_5&tplname=feed_small_video&tag=playlet_talos&tab=detail&external_from=&is_dp_video=0' +
        '&immersive_square_type=3&video_set_id=' + playletId + '&play_screen_type=1&play_volume_type=2&play_external_device_type=1';
    const body = post('/appui/api?osbranch=a0', {'video/relate': relate});
    const cur = body['video/relate'] && body['video/relate'].data && body['video/relate'].data.cur_video;
    const urls = (cur && cur.clarityUrl) || [];
    const url = clarityUrl(urls);
    if (!url) throw new Error('好看短剧找不到播放连结');
    return JSON.stringify({parse: 0, url: url, header: {'User-Agent': UA}});
}

function search(key, quick, pg) {
    const word = String(key == null ? '' : key).trim();
    if (!word) return JSON.stringify({list: []});
    const body = post('/haokan/ui-interact/playlet/search/sugs?osbranch=a0', {search_word: word});
    const list = (body.data && Array.isArray(body.data)) ? body.data : [];
    const videos = list.map(item => video(item.id, item.title, item.cover_url, item.tag));
    return JSON.stringify({list: videos});
}

export default {init: function () {}, home: home, homeVod: homeVod, category: category,
    detail: detail, search: search, play: play};

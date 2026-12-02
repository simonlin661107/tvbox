/*
* @File     : jable.js
* @Author   : jade
* @Date     : 2024/3/4 9:44
* @Email    : jadehh@1ive.com
* @Software : Samples
* @Desc     :
*/
import {_, load} from '../lib/cat.js';
import {VodDetail, VodShort} from "../lib/vod.js"
import * as Utils from "../lib/utils.js";
import {Spider} from "./spider.js";

class JableTVSpider extends Spider {
    constructor() {
        super();
        this.siteUrl = "https://jable.tv"
        this.cookie = ""

    }

    async spiderInit(inReq = null) {
        if (inReq !== null) {
            this.jsBase = await js2Proxy(inReq, "img", this.getImgHeaders());
        } else {
            this.jsBase = await js2Proxy(true, this.siteType, this.siteKey, 'img/', this.getImgHeaders());
        }
    }

    getImgHeaders(){
        return {
            "User-Agent": "PostmanRuntime/7.37.3",
            "Postman-Token": "c2602692-1a05-4bb0-93cd-270afad97e87",
            "Host": "assets-cdn.jable.tv",
            "Proxy": true
        }
    }

    async init(cfg) {
        await super.init(cfg);
        await this.spiderInit(null)
    }

    getAppName() {
        return "Jable"
    }

    getName() {
        return "🔞┃Jable┃🔞"
    }

    getJSName() {
        return "jable"
    }

    getType() {
        return 3
    }

    getHeader() {
        // let header = super.getHeader()
        let header = {}
        header["User-Agent"] = "PostmanRuntime/7.36.3"
        header["Host"] = "jable.tv"
        header["Postman-Token"] = "33290483-3c8d-413f-a160-0d3aea9e6f95"
        return header
    }

    async getHtml(url = this.siteUrl, proxy = false, headers = this.getHeader()) {
        return super.getHtml(url, true, headers);
    }

    async setClasses() {
        let $ = await this.getHtml(this.siteUrl)
        // ① 顶部導航中只保留兩個「影片清單」頁（最近更新、熱門）；
        //    原先的 categories／models／tags 是索引頁（影片為 0），改為下列真實子分類。
        let rows = $("div.row")
        if (rows.length) {
            for (const navElement of $(rows[0]).find("a")) {
                let type_name = $(navElement).text()
                let type_id = navElement.attribs.href || ""
                if (type_id.indexOf("latest-updates") > -1 || type_id.indexOf("/hot") > -1) {
                    this.classes.push(this.getTypeDic(type_name, type_id))
                }
            }
        }
        // ② 抓取 /categories/ 索引頁，把其中每個真實子分類（影片清單）加入分類選單。
        let cat$ = await this.getHtml(this.siteUrl + "/categories/")
        let seen = {}
        for (const element of cat$("a")) {
            let href = element.attribs.href || ""
            let m = href.match(/\/categories\/([a-z0-9-]+)\/?$/)
            // 略過純數字 slug（/categories/2/ 等索引分頁），只保留真正的子分類
            if (!m || /^\d+$/.test(m[1]) || seen[m[1]]) continue
            seen[m[1]] = 1
            let name = cat$(element).find("h4").text().trim()
            if (_.isEmpty(name)) name = m[1]
            this.classes.push(this.getTypeDic(name, this.siteUrl + "/categories/" + m[1]))
        }
    }

    async getSortFilter($) {
        let sortElements = $("[class=\"sorting-nav\"]").find("a")
        let extend_dic = {"name": "排序", "key": "sort", "value": []}
        for (const sortElement of sortElements) {
            let typeId = sortElement.attribs["data-parameters"].split("sort_by:")[1]
            let typeName = $(sortElement).text()
            extend_dic["value"].push({"n": typeName, "v": typeId})
        }
        return extend_dic
    }

    async getFilter($, index, type_id, type_name) {
        // 每個分類頁自帶 sorting-nav（排序選項）；此處依該分類實際清單頁讀取。
        let page$ = null
        try {
            if (type_id.indexOf("latest-updates") > -1) {
                page$ = await this.getHtml(this.siteUrl + "/latest-updates/?mode=async&function=get_block&block_id=list_videos_latest_videos_list&sort_by=post_date&from=1&_=1709730132217")
            } else {
                page$ = await this.getHtml(type_id + "/1/?mode=async&function=get_block&block_id=list_videos_common_videos_list&sort_by=video_viewed&_=" + new Date().getTime())
            }
        } catch (e) {
            return []
        }
        let sort_extend_dic = await this.getSortFilter(page$)
        if (sort_extend_dic.value.length > 0) {
            return [sort_extend_dic]
        }
        return []
    }

    async setFilterObj() {
        // 所有「一般影片清單」分類共用同一套排序選項；最新清單頁另有其排序。
        // 每類只抓一次清單頁（共 2 個請求），結果套用到各自分類，避免對每個分類重複請求。
        let common = null
        let latest = null
        for (let i = 0; i < this.classes.length; i++) {
            let type_id = this.classes[i].type_id
            if (type_id === "最近更新") continue
            if (type_id.indexOf("latest-updates") > -1) {
                if (latest === null) latest = await this.getFilter(null, i, type_id, this.classes[i].type_name)
                this.filterObj[type_id] = latest
            } else {
                if (common === null) common = await this.getFilter(null, i, type_id, this.classes[i].type_name)
                this.filterObj[type_id] = common
            }
        }
    }

    async parseVodShortListFromDoc($) {
        let vod_list = []
        let vodElements = $("div.video-img-box")
        for (const element of vodElements) {
            let vodShort = new VodShort()
            let vod_pic = $(element).find("img").attr("data-src")
            if (vod_pic !== undefined) {
                vodShort.vod_pic = vod_pic
                // if (this.catOpenStatus) {
                //     vodShort.vod_pic = this.jsBase + Utils.base64Encode(vod_pic)
                // } else {
                //     vodShort.vod_pic = vod_pic
                // }
                let url = $(element).find("a").attr("href");
                vodShort.vod_id = url.split("/")[4];
                let title = $(element).find("h6.title a").text().replace(/\s+/g, " ").trim();
                vodShort.vod_name = title || url.split("/")[4];
                let remarks_list = $($(element).find("[class=\"sub-title\"]")).text().split("\n")
                if (remarks_list.length > 1) {
                    vodShort.vod_remarks = remarks_list[1].replaceAll(" ", "").replaceAll("\t", "")
                } else {
                    vodShort.vod_remarks = "精选"
                }
                if (!_.isEmpty(vodShort.vod_pic) && vodShort.vod_remarks !== "[限時優惠]只需1元即可無限下載") {
                    vod_list.push(vodShort);
                }
            }

        }
        return vod_list
    }

    async parseVodDetailFromDoc($) {
        let vodDetail = new VodDetail();
        let leftElement = $("[class=\"header-left\"]")
        vodDetail.vod_name = $($(leftElement).find("h4")).text();
        let vod_pic = Utils.getStrByRegex(/<video poster="(.*?)" id=/, $.html())
        vodDetail.vod_pic = vod_pic
        // if (this.catOpenStatus) {
        //     vodDetail.vod_pic = this.jsBase + Utils.base64Encode(vod_pic)
        // } else {
        //     vodDetail.vod_pic = vod_pic
        // }
        vodDetail.vod_year = $($("[class=\"inactive-color\"]")).text()
        let episodeName = $($("[class=\"header-right d-none d-md-block\"] > h6")).text().replace(/\s+/g, " ").replace(/●/g, "").trim()
        let vodItems = []
        let episodeUrl = Utils.getStrByRegex(/var hlsUrl = '(.*?)';/, $.html())
        vodItems.push(episodeName + "$" + episodeUrl)
        let vod_play_list = []
        vod_play_list.push(vodItems.join("#"))
        let vod_play_from_list = ["Jable"]
        vodDetail.vod_play_from = vod_play_from_list.join("$$$")
        vodDetail.vod_play_url = vod_play_list.join("$$$")
        return vodDetail
    }

    async setHomeVod() {
        let $ = await this.getHtml(this.siteUrl)
        this.homeVodList = await this.parseVodShortListFromDoc($)
    }

    async setDetail(id) {
        let $ = await this.getHtml(this.siteUrl + "/videos/" + id + "/")
        this.vodDetail = await this.parseVodDetailFromDoc($)
    }

    async setCategory(tid, pg, filter, extend) {
        let extend_type = extend["type"] ?? tid
        let sort_by = extend["sort"] ?? "video_viewed"
        this.limit = 24
        let cateUrl;
        this.total = 0
        this.count = 0
        if (tid.indexOf("latest-updates") > 1) {
            cateUrl = `https://jable.tv/latest-updates/?mode=async&function=get_block&block_id=list_videos_latest_videos_list&sort_by=post_date&from=${pg}&_=1709730132217`
        } else {
            cateUrl = extend_type + `/${pg}/?mode=async&function=get_block&block_id=list_videos_common_videos_list&sort_by=${sort_by}&_=${new Date().getTime()}`
        }
        let $ = await this.getHtml(cateUrl);
        this.vodList = await this.parseVodShortListFromDoc($)
        let page = $($("[class=\"page-item\"]").slice(-1)[0]).text()
        if (page.indexOf("最後") > -1) {
        } else {
            if (parseInt(page) === this.page || _.isEmpty(page)) {
                await this.jadeLog.debug("分类页面到底了")
                this.total = this.page
                this.count = this.page
            }
        }
    }

    async parseVodShortListFromDocBySearch($) {
        let vod_list = []
        let seen = {}
        for (const element of $("div.video-img-box")) {
            let url = $(element).find("a").attr("href") || ""
            if (url.indexOf("/videos/") === -1) continue
            let id = url.split("/")[4]
            if (!id || seen[id]) continue
            seen[id] = 1
            let title = $(element).find("h6.title a").text().replace(/\s+/g, " ").trim()
            let pic = $(element).find("img").attr("data-src")
            let remarks = $(element).find("span.label").text().replace(/\s+/g, " ").trim()
            if (!remarks) remarks = $(element).find("[class=\"sub-title\"]").text().replace(/\s+/g, " ").trim()
            let vodShort = new VodShort()
            vodShort.vod_id = id
            vodShort.vod_name = title || id
            vodShort.vod_pic = pic
            vodShort.vod_remarks = remarks || "Jable"
            vod_list.push(vodShort)
        }
        return vod_list
    }

    async setSearch(wd, quick) {
        let tries = []
        let seenTry = {}
        function addTry(word) {
            word = (word || "").replace(/\s+/g, " ").trim()
            if (!word || seenTry[word]) return
            seenTry[word] = 1
            tries.push(word)
        }
        function addChineseSlices(word) {
            word = (word || "").replace(/\s+/g, "")
            let segs = word.match(/[㐀-鿿]{4,}/g) || []
            for (let i = 0; i < segs.length; i++) {
                let seg = segs[i]
                addTry(seg.slice(0, 3))
                addTry(seg.slice(-3))
                for (let j = 0; j + 3 <= seg.length; j++) {
                    addTry(seg.slice(j, j + 3))
                }
            }
        }
        let key = (wd || "").trim()
        addTry(key)
        let noSpace = key.replace(/\s+/g, "")
        if (noSpace !== key) addTry(noSpace)
        let codeMatch = key.match(/[A-Za-z]{2,10}[-_\s]?\d{2,6}/)
        if (codeMatch) {
            let code = codeMatch[0].toUpperCase().replace(/[_\s]+/g, "-")
            addTry(code)
            addTry(code.replace(/-/g, " "))
            addTry(code.replace(/-/g, ""))
        }
        let firstPart = key.split(/[。.!！?？]/)[0].trim()
        if (firstPart && firstPart !== key) addTry(firstPart)
        let actorMatch = key.match(/[㐀-鿿]{2,6}$/)
        if (actorMatch) addTry(actorMatch[0])
        addChineseSlices(key)
        addChineseSlices(firstPart)
        let finalList = []
        let merged = {}
        for (let i = 0; i < tries.length; i++) {
            let $ = null
            try {
                $ = await this.getHtml(this.siteUrl + "/search/" + encodeURIComponent(tries[i]) + "/")
            } catch (e) {
                $ = null
            }
            if (!$) continue
            let list = await this.parseVodShortListFromDocBySearch($)
            for (let j = 0; j < list.length; j++) {
                if (!merged[list[j].vod_id]) {
                    merged[list[j].vod_id] = 1
                    finalList.push(list[j])
                }
            }
            if (finalList.length > 0 && i > 0) break
        }
        this.vodList = finalList
    }
}

let spider = new JableTVSpider()

async function init(cfg) {
    await spider.init(cfg)
}

async function home(filter) {
    return await spider.home(filter)
}

async function homeVod() {
    return await spider.homeVod()
}

async function category(tid, pg, filter, extend) {
    return await spider.category(tid, pg, filter, extend)
}

async function detail(id) {
    return await spider.detail(id)
}

async function play(flag, id, flags) {
    return await spider.play(flag, id, flags)
}

async function search(wd, quick) {
    return await spider.search(wd, quick)
}

async function proxy(segments, headers) {
    return await spider.proxy(segments, headers)
}

export function __jsEvalReturn() {
    return {
        init: init,
        home: home,
        homeVod: homeVod,
        category: category,
        detail: detail,
        play: play,
        search: search,
        proxy: proxy
    };
}

export {spider}
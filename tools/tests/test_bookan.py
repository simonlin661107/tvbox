"""博看听书（basic_refs/js/bookan.js）固定 fixture 測試。

用 fixtures/bookan/ 錄取的真實 API 回應 mock App 同步 req，經 node 驅動執行
蜘蛛六項行為（home / homeVod / category / detail / search / play），比對回傳值與請求次數。
不需要裝置或網路。用法（在 tools/ 目錄下）：python3 tests/test_bookan.py
"""
import json, os, shutil, subprocess, sys, tempfile, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
SPIDER = os.path.normpath(os.path.join(HERE, '..', '..', 'basic_refs', 'js', 'bookan.js'))
DRIVER = os.path.join(HERE, 'bookan_driver.mjs')
FIX = os.path.join(HERE, 'fixtures', 'bookan')

LIST = 'https://api.bookan.com.cn/voice/book/list'
UNITS = 'https://api.bookan.com.cn/voice/album/units'
SEARCH = 'https://es.bookan.com.cn/api/v3/voice/book'
UA = 'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
BAD = 0

def norm(url):
    p = urllib.parse.urlsplit(url)
    q = sorted(urllib.parse.parse_qsl(p.query))
    return '%s://%s%s%s' % (p.scheme, p.netloc, p.path, ('?' + '&'.join(k + '=' + v for k, v in q)) if q else '')

def load(name):
    return json.load(open(os.path.join(FIX, name), encoding='utf-8'))

# fixture 欄位 → 蜘蛛 bookVod 映射（測試用的期望值來源，與 bookan.js 的 mapping 一緻）。
def vod(it):
    extra = it.get('extra') or {}
    return {
        'vod_id': str(it['id']),
        'vod_name': it.get('name') or '',
        'vod_pic': it.get('cover') or '',
        'vod_remarks': ('共' + str(it['total']) + '集') if it.get('total', 0) > 0 else '',
        'vod_actor': extra.get('author') or '',
        'vod_director': it.get('press') or '',
        'vod_content': it.get('intro') or ''
    }

def listing(fx, page):
    d = fx['data']
    return {'page': d.get('current_page') or page, 'pagecount': d.get('last_page') or 1,
            'total': d.get('total') or 0, 'list': [vod(i) for i in d['list']]}

def units_parts(fx):
    # 與書蟲一致：標題中的 # 換成全形，避免與集數分隔符衝突。
    return [u['title'].replace('#', '＃') + '$' + u['file'] for u in fx['data']['list']]

CASES = [
    ('init', 'init', ['']),
    ('home', 'home', [True]),
    ('homeVod', 'homeVod', []),
    ('cat1304p1', 'category', ['1304', '1', False, {}]),
    ('cat1304p2', 'category', ['1304', '2', False, {}]),
    ('catBad', 'category', ['9999', '1', False, {}]),
    ('cat500', 'category', ['1317', '1', False, {}]),
    ('detailMulti', 'detail', ['904452']),
    ('detailSingle', 'detail', ['903670']),
    ('detailBad', 'detail', ['abc']),
    ('searchP1', 'search', ['诗', False, '1']),
    ('searchP2', 'search', ['诗', False, '2']),
    ('search2arg', 'search', ['诗', False]),
    ('searchEmpty', 'search', ['', False, '1']),
    ('playOk', 'play', ['bookan', 'http://audio.bookan.com.cn/video1/audio/2021061114/aache64_16bbe0ec.m4a']),
    ('playBad', 'play', ['bookan', 'notaurl'])
]

def check(name, cond, msg):
    global BAD
    if cond: print('ok  ', name)
    else:
        print('FAIL', name, msg); BAD += 1

def main():
    node = shutil.which('node')
    if not node:
        print('SKIP 未找到 node，無法執行 JS 驅動'); return 2
    map_ = {
        norm(LIST + '?instance_id=25304&page=1&category_id=1305&num=24'): os.path.join(FIX, 'book_list_1305_p1.json'),
        norm(LIST + '?instance_id=25304&page=1&category_id=1304&num=24'): os.path.join(FIX, 'book_list_1304_p1.json'),
        norm(LIST + '?instance_id=25304&page=2&category_id=1304&num=24'): os.path.join(FIX, 'book_list_1304_p2.json'),
        norm(LIST + '?instance_id=25304&page=1&category_id=1317&num=24'): os.path.join(FIX, 'book_list_1317_p1.json'),
        norm(UNITS + '?album_id=904452&page=1&num=200&order=1'): os.path.join(FIX, 'units_904452_p1.json'),
        norm(UNITS + '?album_id=904452&page=2&num=200&order=1'): os.path.join(FIX, 'units_904452_p2.json'),
        norm(UNITS + '?album_id=903670&page=1&num=200&order=1'): os.path.join(FIX, 'units_903670_p1.json'),
        norm(SEARCH + '?instanceId=25304&keyword=%E8%AF%97&pageNum=1&limitNum=20'): os.path.join(FIX, 'search_shi_p1.json'),
        norm(SEARCH + '?instanceId=25304&keyword=%E8%AF%97&pageNum=2&limitNum=20'): os.path.join(FIX, 'search_shi_p2.json')
    }
    fd, mapFile = tempfile.mkstemp(suffix='.json'); os.close(fd)
    fd, caseFile = tempfile.mkstemp(suffix='.json'); os.close(fd)
    fd, outFile = tempfile.mkstemp(suffix='.json'); os.close(fd)
    json.dump(map_, open(mapFile, 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump(CASES, open(caseFile, 'w', encoding='utf-8'), ensure_ascii=False)
    try:
        r = subprocess.run([node, DRIVER, mapFile, caseFile, SPIDER, outFile],
                           capture_output=True, text=True, timeout=60)
        if r.returncode != 0:
            print('FAIL driver 退出碼', r.returncode, r.stderr.strip()[:400]); return 1
        results = {e['name']: e for e in json.load(open(outFile, encoding='utf-8'))}
    finally:
        for f in (mapFile, caseFile, outFile): os.unlink(f)

    check('init 不拋錯', not results['init'].get('threw'), repr(results['init'])[:120])

    # 首頁：11 個固定分類＋少年读物（1305）第一頁；homeVod 為同一頁含分頁欄位。
    f1305, f1304p1, f1304p2 = load('book_list_1305_p1.json'), load('book_list_1304_p1.json'), load('book_list_1304_p2.json')
    home = results['home']
    expect_classes = [{'type_id': i, 'type_name': n} for i, n in [
        ('1305', '少年读物'), ('1304', '儿童文学'), ('1320', '国学经典'), ('1306', '文艺少年'), ('1309', '育儿心经'),
        ('1310', '心理哲学'), ('1307', '青春励志'), ('1312', '历史小说'), ('1303', '故事会'), ('1317', '音乐戏剧'), ('1319', '相声评书')]]
    check('home 11 分類', home.get('ok', {}).get('class') == expect_classes, repr(home)[:200])
    check('home 推薦列表', home.get('ok', {}).get('list') == [vod(i) for i in f1305['data']['list']], repr(home.get('ok', {}).get('list'))[:200])
    check('home filters 空', home.get('ok', {}).get('filters') == {}, '')
    hv = results['homeVod']
    check('homeVod 分頁', hv.get('ok') == listing(f1305, 1), repr(hv.get('ok'))[:200])

    # 分類：1304 第 1／2 頁整頁比對；非法 ID 與站端 500 要丟錯而不是偽造空列表。
    c1, c2, cb, c5 = results['cat1304p1'], results['cat1304p2'], results['catBad'], results['cat500']
    check('category 1304 p1', c1.get('ok') == listing(f1304p1, 1) and c1['requested'] == [LIST + '?instance_id=25304&page=1&category_id=1304&num=24'], repr(c1.get('ok'))[:200])
    check('category 1304 p2', c2.get('ok') == listing(f1304p2, 2), repr(c2.get('ok'))[:200])
    check('category 非法 ID', '分類' in (cb.get('threw') or ''), repr(cb)[:120])
    check('category 站端 500', 'system error' in (c5.get('threw') or ''), repr(c5)[:120])

    # 詳情：904452 跨兩頁集數要全部取回；903670 單頁；集數名稱取標題《》，取不到退回第一集 ID。
    um1, um2, us1 = load('units_904452_p1.json'), load('units_904452_p2.json'), load('units_903670_p1.json')
    dm, ds, db = results['detailMulti'], results['detailSingle'], results['detailBad']
    u1, u2, s1 = um1['data']['list'][0], um2['data']['list'][0], us1['data']['list'][0]
    expect_dm = {'vod_id': '904452', 'vod_name': str(u1['id']),
                 'vod_actor': '▶️创建于' + u1['created_at'], 'vod_year': u1['created_at'].split('-')[0],
                 'vod_director': '▶️更新于' + u1['updated_at'], 'vod_play_from': 'bookan',
                 'vod_play_url': '#'.join(units_parts(um1) + units_parts(um2))}
    got_dm = (dm.get('ok') or {}).get('list', [{}])[0]
    check('detail 多頁全量集數', got_dm == expect_dm and len(got_dm.get('vod_play_url', '').split('#')) == 6
          and dm['requested'] == [UNITS + '?album_id=904452&page=1&num=200&order=1', UNITS + '?album_id=904452&page=2&num=200&order=1'], repr(got_dm)[:200])
    expect_ds = {'vod_id': '903670', 'vod_name': str(s1['id']),
                 'vod_actor': '▶️创建于' + s1['created_at'], 'vod_year': s1['created_at'].split('-')[0],
                 'vod_director': '▶️更新于' + s1['updated_at'], 'vod_play_from': 'bookan',
                 'vod_play_url': '#'.join(units_parts(us1))}
    check('detail 單頁', (ds.get('ok') or {}).get('list', [{}])[0] == expect_ds and len(ds['requested']) == 1, repr(ds.get('ok'))[:200])
    check('detail 非法 ID', '專輯' in (db.get('threw') or ''), repr(db)[:120])

    # 搜尋：ES 端點兩頁整頁比對（last_page 作 pagecount）；兩參呼叫等同第一頁；空關鍵字不發請求。
    s_p1, s_p2 = load('search_shi_p1.json'), load('search_shi_p2.json')
    sp1, sp2, s2, se = results['searchP1'], results['searchP2'], results['search2arg'], results['searchEmpty']
    check('search p1', sp1.get('ok') == listing(s_p1, 1), repr(sp1.get('ok'))[:200])
    check('search p2', sp2.get('ok') == listing(s_p2, 2), repr(sp2.get('ok'))[:200])
    check('search 兩參呼叫', s2.get('ok') == listing(s_p1, 1), repr(s2.get('ok'))[:200])
    check('search 空關鍵字', se.get('ok') == {'page': 1, 'pagecount': 1, 'total': 0, 'list': []} and not se['requested'], repr(se)[:120])

    # 播放：直連音訊 parse:0；無效網址丟錯。
    p1, p2 = results['playOk'], results['playBad']
    check('play 直連音訊', p1.get('ok') == {'parse': 0, 'url': 'http://audio.bookan.com.cn/video1/audio/2021061114/aache64_16bbe0ec.m4a', 'header': {'User-Agent': UA}}, repr(p1)[:200])
    check('play 無效網址', '播放網址無效' in (p2.get('threw') or ''), repr(p2)[:120])

    print('bad', BAD)
    return 1 if BAD else 0

if __name__ == '__main__':
    sys.exit(main())

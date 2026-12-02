// 博看 fixture 驅動：以錄取的 API 回應 mock App 同步 req，執行指定情境並把結果寫成 JSON。
// 用法：node bookan_driver.mjs <map.json> <scenarios.json> <bookan.js> <out.json>
// map.json：{正規化 URL: fixture 檔路徑}；scenarios.json：[{name, method, args}] 或 [[name, method, args]]
import {readFileSync, writeFileSync} from 'node:fs';

const [mapFile, scenariosFile, spiderFile, outFile] = process.argv.slice(2);
const map = JSON.parse(readFileSync(mapFile, 'utf8'));
// 情境可以是 {name, method, args} 或等值的 [name, method, args] 陣列。
const scenarios = JSON.parse(readFileSync(scenariosFile, 'utf8'))
    .map(sc => Array.isArray(sc) ? {name: sc[0], method: sc[1], args: sc[2]} : sc);

function normalize(url) {
  const u = new URL(url);
  const pairs = [...u.searchParams.entries()].map(([k, v]) => k + '=' + v).sort();
  return u.origin + u.pathname + (pairs.length ? '?' + pairs.join('&') : '');
}

const requested = [];
globalThis.req = (url) => {
  requested.push(url);
  const key = normalize(url);
  if (!(key in map)) throw new Error('mock: 沒有對應 fixture 的請求：' + key);
  return {code: 200, content: readFileSync(map[key], 'utf8'), headers: {}};
};

// 以 base64 data URL 當獨立 ESM 載入，不改動 bookan.js 的模組形式。
const src = readFileSync(spiderFile, 'utf8');
const spider = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;

const out = [];
for (const sc of scenarios) {
  requested.length = 0;
  const entry = {name: sc.name};
  try {
    const result = spider[sc.method](...sc.args);
    entry.ok = result == null ? null : JSON.parse(result);
  } catch (e) {
    entry.threw = String((e && e.message) || e);
  }
  entry.requested = requested.slice();
  out.push(entry);
}
writeFileSync(outFile, JSON.stringify(out, null, 1));

const CACHE = 'qiqu-v83';
// 音频单独一个缓存，且不跟版本号走：1296 条旁白 + 14 条动物叫声一共 27MB，
// 每次发版把 CACHE 顶一号就整批删掉，PWA 用户听过的每一句都要重新下。
const AUDIO_CACHE = 'qiqu-audio-v1';
const CORE = ['./', './index.html', './css/app.css',
  './js/core.js', './js/art.js', './js/sound.js', './js/ui.js', './js/home.js', './js/games.js',
  './js/story.js', './js/poem.js', './js/recordings.js', './js/rhyme.js', './js/hanzi.js', './js/meta.js', './js/app.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];

self.addEventListener('install', e => {
  // 不用 caches.addAll(CORE)：那是一把梭——CORE 里每一条文件任意一个 404/超时，整批缓存就一条都不存，
  // 离线能力静默归零（改名、少传一个图标都会踩到）。逐个存，坏一条还剩其余全部。
  // 实测（真 http 源 + 真 SW，故意让 icons/icon-192.png 回 404；那是 CORE 还是 18 条的那一版）：
  // addAll 写法存 0/18，逐文件写法存 17/18；什么都不挡时逐文件写法存 18/18。
  // 条数现在由 tools/_sw-check.mjs 从 CORE 现算（本批补进 maskable 图标后是 19 条），别照抄上面的数字。
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== AUDIO_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// 音频通常带 Range 头（边下边播、拖动进度）。缓存里是整条文件，这里按请求切一段 206 回去；
// 不处理的话，要么让请求绕过 SW（离线就播不了），要么回 200 全量（Safari 这类会不认）。
async function ranged(hit, req){
  const range = req.headers.get('range');
  if(!range) return hit;
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  if(!m) return hit;
  const buf = await hit.clone().arrayBuffer();
  const total = buf.byteLength;
  let start = m[1] ? parseInt(m[1], 10) : 0;
  let end = m[2] ? parseInt(m[2], 10) : total - 1;
  if(!m[1] && m[2]){ start = Math.max(0, total - parseInt(m[2], 10)); end = total - 1; }  // bytes=-N 取末尾 N 字节
  if(start >= total) return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + total}});
  end = Math.min(end, total - 1);
  // bytes=100-50 这种倒着写/被改坏的 Range：按 RFC 该回 416。照原样 slice(100,51)
  // 会得到空 body 却带着负数 Content-Length，部分播放器会当成文件坏了
  if(end < start) return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + total}});
  const headers = new Headers();
  // 真人演唱那批是 .ogg（第四十八批），兜底 MIME 不能一律写 audio/mpeg
  headers.set('Content-Type', hit.headers.get('Content-Type') || (/\.ogg(\?|$)/i.test(req.url) ? 'audio/ogg' : 'audio/mpeg'));
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Content-Length', String(end - start + 1));
  headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + total);
  return new Response(buf.slice(start, end + 1), {status: 206, statusText: 'Partial Content', headers});
}

// 重录过的音频必须能到孩子耳朵里。文件名是内容口径（audio/<key>.mp3），重录 = 同一路径换字节，
// 只靠「命中缓存就直接回」的话这台设备永远听不到新录的那一遍：实测（真 http 源 + 真 SW + 同一个
// 用户资料目录跑两个会话）改前第二次进来取到的仍是旧字节，且这一会话服务端一次都没被问到。
// 所以：命中缓存照样立刻回（不耽误播放、离线也照常），另外在后台带条件头复核一次，
// 下一条新字节到了就写回缓存 —— 同一次会话内自愈，代价是每条每会话多一个条件请求（304 才几百字节）。
// 服务端如果不理条件头（回 200 却带着和缓存里一模一样的 etag），说明这条路上没有可用的校验：
// 这一条照写（字节都拿到手了，不写才是丢掉重录），但随即停手，后面几条不再白下 —— 否则每播一条
// 就整库重下一遍（全库实测 23.6MB / 1310 条 / 平均 18.5KB，孩子一晚上能点几十条）。
const REV_DONE = new Set();
let REV_IGNORED = false;

async function revalidate(cache, url, hit){
  if(REV_IGNORED || REV_DONE.has(url)) return;
  REV_DONE.add(url);
  const et = hit.headers.get('etag'), lm = hit.headers.get('last-modified');
  const hd = {};
  if(et) hd['if-none-match'] = et; else if(lm) hd['if-modified-since'] = lm;
  try{
    // 必须不带 Range：带 Range 回来的是半条文件，写进缓存就等于把整条录音换成碎片
    const r = await fetch(new Request(url, { headers: hd, cache: 'no-cache' }));
    if(r.status === 304) return;                       // 没重录过，缓存里那条还是对的
    if(!r.ok) return;                                  // 拿不准就不动，别把好音频换成错误页
    if(et && r.headers.get('etag') === et){ REV_IGNORED = true; await cache.put(url, r); return; }
    await cache.put(url, r);                           // 重录过：新字节覆盖同一路径
  }catch(e){ /* 离线或超时：缓存里那条继续用，下次再试 */ }
}

async function audioResponse(req){
  const cache = await caches.open(AUDIO_CACHE);
  const hit = await cache.match(req.url);
  if(hit){ revalidate(cache, req.url, hit); return ranged(hit, req); }
  // 第一次播放通常就带 Range；去掉 Range 拿整条，存进缓存再按客户端要的那段回，
  // 否则缓存里永远只有半条文件，离线时还是播不了
  const net = await fetch(new Request(req.url, {method: 'GET', credentials: 'same-origin'}));
  if(!net.ok || net.status !== 200) return net;
  // 缓存写失败（配额满、文件被系统清掉）不该冒成未处理的 rejection：
  // 这一条音频照常播，下次再试缓存
  cache.put(req.url, net.clone()).catch(()=>{});
  return ranged(net, req);
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  const url = new URL(e.request.url);
  const isAudio = e.request.destination === 'audio' || /\/audio\//.test(url.pathname);
  if(isAudio){
    e.respondWith(audioResponse(e.request).catch(() => caches.match(e.request).then(hit => hit || Response.error())));
    return;
  }
  // 页面导航走网络优先，离线才回 index.html；音频/图片 404 时绝不能再被塞一页 HTML
  if(e.request.mode === 'navigate'){
    e.respondWith(fetch(e.request).then(res => {
      if(res.ok) caches.open(CACHE).then(c => c.put(e.request, res.clone()));
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html'))));
    return;
  }
  // 壳文件：先用缓存立刻出画面，后台再悄悄拿新版（stale-while-revalidate）
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(res => {
      if(res.ok) caches.open(CACHE).then(c => c.put(e.request, res.clone()));
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});

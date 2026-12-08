// 用法：node tools/_scene-check.mjs —— 把每首诗的「正文里点名的东西」和「画面里用的图形键」并排打出来
// 目的：找图文不符（比如写了莲花却画一朵普通花）。只读文件，不改东西。
//
// 判据（2026-12-07 改，经作者同意）：
//   1. 只看 lines:[...] 正文；标题、答题提示不算（避免「鹿柴」「画鸡」这种标题名误报）。
//   2. 背景自带的东西算「画面已有」：白天/水面/田地自带太阳；夜里自带月亮和星星；水面自带水。
//      但画面自己摆了太阳或月亮时，背景那颗会去掉，就不能再算。
//   3. 只在该词确实是「实物」时才算：序数「二月/九月」、地名「芙蓉山/燕山/海楼」、
//      比喻「雪白/沙如雪/千堆雪」、词素「风光/水晶/田田/黄鸡」等跳过，并打印跳过原因供复核。
import fs from 'fs';
import path from 'path';
const ROOT = path.join(import.meta.dirname, '..');
const s = fs.readFileSync(path.join(ROOT, 'js/poem.js'), 'utf8');

// 正文里出现这些词，画面就该有对应的东西；值是允许的图形键（第一个是首选）
const NOUN = {
  '莲': ['lotus'], '荷': ['lotus'], '芙蓉': ['lotus'], '菡萏': ['lotus'],
  '柳': ['willow'], '梅': ['plum'], '菊': ['chrys'], '桃花': ['peachblossom'], '杏': ['peachblossom'],
  '枫': ['maple'], '松': ['pine'], '柏': ['pine'], '苔': ['moss'], '兰': ['orchid'],
  '瀑布': ['waterfall'], '楼': ['tower'], '寺': ['tower'], '塔': ['tower'], '阁': ['tower'], '庙': ['tower'],
  '雪': ['snow'], '灯': ['lantern'], '烛': ['lantern'], '萤': ['firefly'],
  '莺': ['oriole'], '燕': ['swallow'], '鹤': ['crane'], '鹭': ['crane'], '雕': ['eagle'], '雁': ['goose'],
  '鹿': ['deer'], '蝉': ['cicada'], '蜂': ['bee'], '蝶': ['butterfly'], '鸡': ['rooster'], '犬': ['dog'], '狗': ['dog'],
  '牛': ['cow'], '马': ['horse'], '羊': ['sheep'], '鱼': ['fish'], '蛙': ['frog'], '虾': ['shrimp'], '鸭': ['duck'], '鹅': ['goose'],
  '竹': ['bamboo'], '船': ['boat'], '舟': ['boat'], '帆': ['boat'], '桥': ['bridge'], '酒': ['jar'], '茶': ['cup'],
  '日': ['sun'], '月': ['moon'], '星': ['star'], '山': ['mountain', 'hills'], '水': ['water'], '草': ['grass'], '田': ['paddy'],
  '花': ['flower', 'peachblossom', 'plum', 'lotus', 'chrys', 'orchid'], '云': ['cloud'], '雨': ['rain'], '风': ['wind'],
};
const HAS = new Set([...s.matchAll(/^  ([a-zA-Z0-9_]+)\(/gm)].map(m => m[1]));
// art.js 里的键也算进来（POEM 场景可能引用别的文件定义的）
const art = fs.readFileSync(path.join(ROOT, 'js/art.js'), 'utf8');
for(const m of art.matchAll(/^  ([a-zA-Z0-9_]+)\(/gm)) HAS.add(m[1]);

// —— 跳过规则：返回跳过原因；null 表示这是真东西 ——
const NUM = '一二三四五六七八九十百千万两';
function skipReason(w, t, i){
  const prev = t[i - 1] || '', next = t[i + 1] || '';
  const at = (k) => t.slice(i - k, i + 1);      // 含本词的左侧 k+1 字
  const from = (k) => t.slice(i, i + k);        // 从本词起的 k 字
  if(w === '月' && prev && NUM.includes(prev)) return '序数';
  if(w === '月' && from(2) === '月黑') return '无月（月黑）';
  if(w === '月' && t.slice(i - 2, i) === '云和') return '成语（云和月）';
  if(w === '日'){
    if(from(2) === '日暮' || at(1) === '落日' || from(2) === '日日') return '时日';
    if(['今', '来', '何', '一', '十', '九', '生'].some(x => at(1) === x + '日')) return '日期';
  }
  if(w === '风'){
    if(['风光', '风景', '风流'].includes(from(2))) return '词素';
    if(['无', '不', '没'].includes(prev)) return '否定';
  }
  if(w === '松' && at(1) === '放松') return '词素';
  if(w === '水' && ['水晶', '水沉'].includes(from(2))) return '词素';
  if(w === '花'){
    if(['浪花', '柳花', '稻花', '雪花', '灯花', '烟花'].includes(at(1))) return '词素';
    if(['如', '似', '胜', '比'].includes(prev)) return '比喻';
    if(/[一二三四五六七八九十]月$/.test(t.slice(0, i))) return '比喻（月份+花）';
  }
  if(w === '雪'){
    if(from(2) === '雪白' || from(2) === '雪耻') return '词素';
    if(['如', '似', '堆', '胜'].includes(prev)) return '比喻';
  }
  if(w === '萤' && ['点', '如', '似'].includes(prev)) return '词素';
  if(w === '鸡' && at(1) === '黄鸡') return '词素';
  if(w === '楼' && (at(1) === '海楼' || from(2) === '楼船')) return '词素/地名';
  if(w === '田' && (['田田', '田家'].includes(from(2)) || prev === '田')) return '词素/人家';
  if(w === '田' && prev === '桑') return '词素';
  if(w === '山'){
    if(['山寺', '山客', '燕山', '阴山'].includes(from(2)) || at(1) === '燕山') return '地名';
    if(['芙蓉'].includes(t.slice(i - 2, i))) return '地名（芙蓉山）';
  }
  if(w === '燕' && from(2) === '燕山') return '地名';
  if(w === '酒' && ['如', '似', '胜'].includes(prev)) return '比喻';
  if(w === '芙蓉' && next === '山') return '地名';
  return null;
}

// —— 背景提供了什么 ——
function bgHas(kind, keys, k){
  const own = keys.includes('sun') || keys.includes('moon');   // 自己摆了日月，背景那颗就不画
  if(k === 'sun') return keys.includes('sun') || (['day', 'water', 'field'].includes(kind) && !own);
  if(k === 'moon') return keys.includes('moon') || (kind === 'night' && !own);
  if(k === 'star') return keys.includes('star') || kind === 'night';   // 夜空固定缀三颗星
  if(k === 'water') return keys.includes('water') || kind === 'water';
  return false;
}

const blocks = [...s.matchAll(/\{id:'([a-zA-Z0-9_]+)',(?:\s*kind:'ci',)?\s*title:'([^']*)',\s*author:'([^']*)'/g)];
const rows = [], skips = [];
for(let i = 0; i < blocks.length; i++){
  const [, id, title, author] = blocks[i];
  const start = blocks[i].index;
  const next = blocks[i + 1] ? blocks[i + 1].index : s.length;
  const body = s.slice(start, next);

  // 只取正文数组，不碰标题/答案；最后一条词后面接着 POEM_TALK，这样也不会被算进来
  const lm = body.match(/lines:\s*\[([\s\S]*?)\]/);
  const lines = lm ? [...lm[1].matchAll(/'([^']*)'/g)].map(x => x[1]).join('') : '';
  const sm = body.match(/scene:\s*sceneSVG\('([a-zA-Z]+)',\s*\[([\s\S]*?)\]\)/);
  const kind = sm ? sm[1] : '';
  const keys = sm ? [...sm[2].matchAll(/k:'([a-zA-Z0-9_]+)'/g)].map(x => x[1]) : [];
  const cover = (body.match(/cover:'([a-zA-Z0-9_]+)'/) || [])[1];

  const want = [];
  for(const [w, alt] of Object.entries(NOUN)){
    let i2 = lines.indexOf(w), real = false;
    while(i2 >= 0){
      const r = skipReason(w, lines, i2);
      if(r) skips.push(id + ' ' + w + '（' + r + '：' + lines.slice(Math.max(0, i2 - 1), i2 + 2) + '）');
      else { real = true; break; }
      i2 = lines.indexOf(w, i2 + 1);
    }
    if(!real) continue;
    const ok = alt.some(k => keys.includes(k) || bgHas(kind, keys, k));
    want.push(w + '→' + alt[0] + (ok ? '' : ' ✗'));
  }
  rows.push({id, title, kind, keys, cover, want, lines});
}
const bad = rows.filter(r => r.want.some(x => x.endsWith('✗')));
const missing = new Set();
for(const r of bad) for(const x of r.want) if(x.endsWith('✗')) missing.add(x.split('→')[1].split(' ')[0]);

console.log('诗/词共', rows.length, '首，图文对不上的', bad.length, '首');
console.log('需要新画的图形：', [...missing].sort().join(' '), '（其中 art.js 已有：', [...missing].filter(k => HAS.has(k)).join(' '), '）');
if(skips.length) console.log('判据跳过', skips.length, '处（序数/地名/比喻/词素），明细见 _scene.txt');

fs.writeFileSync(path.join(ROOT, '_scene.txt'),
  bad.map(r => r.id + ' 《' + r.title + '》\n  要：' + r.want.join(' ') + '\n  画面(' + r.kind + ')：' + r.keys.join(' ') + '\n').join('\n')
  + '\n—— 判据跳过的词 ——\n' + skips.join('\n') + '\n', 'utf8');

for(const r of bad){
  const need = r.want.filter(x => x.endsWith('✗')).map(x => x.split('→')[1].split(' ')[0]);
  console.log(r.id + ' 《' + r.title + '》 缺 ' + need.join(',') + ' | 现用 ' + [...new Set(r.keys)].join(','));
}
console.log('明细 -> _scene.txt');

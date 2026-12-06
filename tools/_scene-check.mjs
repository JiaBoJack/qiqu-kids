// 用法：node tools/_scene-check.mjs —— 把每首诗的「正文里点名的东西」和「画面里用的图形键」并排打出来
// 目的：找图文不符（比如写了莲花却画一朵普通花）。只读文件，不改东西。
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
  '日': ['sun'], '月': ['moon'], '星': ['star'], '山': ['mountain'], '水': ['water'], '草': ['grass'], '田': ['paddy'],
  '花': ['flower'], '云': ['cloud'], '雨': ['rain'], '风': ['wind'], '雪2': ['snow']
};
const HAS = new Set([...s.matchAll(/^  ([a-zA-Z0-9_]+)\(/gm)].map(m => m[1]));
// art.js 里的键也算进来（POEM 场景可能引用别的文件定义的）
const art = fs.readFileSync(path.join(ROOT, 'js/art.js'), 'utf8');
for(const m of art.matchAll(/^  ([a-zA-Z0-9_]+)\(/gm)) HAS.add(m[1]);

const blocks = [...s.matchAll(/\{id:'([a-zA-Z0-9_]+)',(?:\s*kind:'ci',)?\s*title:'([^']*)',\s*author:'([^']*)'/g)];
const rows = [];
for(let i = 0; i < blocks.length; i++){
  const [, id, title, author] = blocks[i];
  const start = blocks[i].index;
  const next = s.indexOf("{id:'", start + 1);
  const body = s.slice(start, next < 0 ? s.length : next);
  const lines = [...body.matchAll(/'([^']*[，。？！、][^']*)'/g)].map(x => x[1]).join('');
  const keys = [...body.matchAll(/k:'([a-zA-Z0-9_]+)'/g)].map(x => x[1]);
  const cover = (body.match(/cover:'([a-zA-Z0-9_]+)'/) || [])[1];
  const want = [];
  for(const [w, alt] of Object.entries(NOUN)){
    if(w.endsWith('2')) continue;
    if(lines.includes(w) || title.includes(w)) want.push(w + '→' + alt[0] + (alt.some(k => keys.includes(k) || keys.includes(alt[0])) ? '' : ' ✗'));
  }
  rows.push({id, title, keys, cover, want});
}
const bad = rows.filter(r => r.want.some(x => x.endsWith('✗')));
const missing = new Set();
for(const r of bad) for(const x of r.want) if(x.endsWith('✗')) missing.add(x.split('→')[1].split(' ')[0]);
console.log('诗/词共', rows.length, '首，图文对不上的', bad.length, '首');
console.log('需要新画的图形：', [...missing].sort().join(' '), '（其中 art.js 已有：', [...missing].filter(k => HAS.has(k)).join(' '), '）');
fs.writeFileSync(path.join(ROOT, '_scene.txt'),
  bad.map(r => r.id + ' 《' + r.title + '》\n  要：' + r.want.join(' ') + '\n  画面：' + r.keys.join(' ') + '\n').join('\n'), 'utf8');
const SPECIFIC = ['lotus','willow','plum','chrys','peachblossom','maple','pine','waterfall','tower','snow','lantern','oriole','swallow','crane','cicada','deer','firefly','moss','rooster','bee','orchid','cup'];
for(const r of bad){
  const need = r.want.filter(x => x.endsWith('✗')).map(x => x.split('→')[1].split(' ')[0]).filter(k => SPECIFIC.includes(k));
  if(need.length) console.log(r.id + ' 《' + r.title + '》 缺 ' + need.join(',') + ' | 现用 ' + [...new Set(r.keys)].join(','));
}
console.log('明细 -> _scene.txt');

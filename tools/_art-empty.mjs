// 用法：node tools/_art-empty.mjs —— 找出所有「无参调用会画空」的 ART 图形（场景 key 只能无参调用）
import fs from 'fs';
import path from 'path';
import {createContext, Script} from 'vm';
const ROOT = path.join(import.meta.dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'js/art.js'), 'utf8');
const noop = () => {};
const fakeEl = () => ({style:{}, dataset:{}, classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},
  setAttribute:noop, appendChild:noop, addEventListener:noop, querySelector:()=>null, querySelectorAll:()=>[],
  getBoundingClientRect:()=>({left:0,top:0,width:0,height:0}), innerHTML:''});
const document = {querySelector:()=>null, querySelectorAll:()=>[], getElementById:()=>null,
  createElement:fakeEl, documentElement:fakeEl(), body:fakeEl(), addEventListener:noop,
  hidden:false, visibilityState:'visible', fonts:{ready:Promise.resolve()}};
const localStorage = {getItem:()=>null, setItem:noop, removeItem:noop};
const ctx = createContext({document, localStorage, window:{}, addEventListener:noop,
  requestAnimationFrame:noop, setTimeout, clearTimeout, navigator:{userAgent:'node'}, location:{href:''},
  matchMedia:()=>({matches:false, addEventListener:noop})});
new Script('const INK = \'#4A3B32\';\n' + src + '\n;globalThis.__ART = ART;').runInContext(ctx);
const ART = ctx.__ART;
const names = Object.keys(ART).filter(k => typeof ART[k] === 'function');
const empty = [], short = [];
for(const n of names){
  let s;
  try{ s = String(ART[n]()); }
  catch(e){ empty.push(n + '()  →  抛错：' + e.message); continue; }
  const inner = s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
  if(!inner) empty.push(n + '()  →  完全空白');
  else if(inner.length < 24) short.push(n + '()  →  ' + inner);
}
console.log('ART 图形方法 ' + names.length + ' 个');
console.log('无参画空的（sceneSVG 的 k 与 quiz 的 svg 都只能无参调，命中即不可见）：');
console.log(empty.length ? empty.map(x => '  ' + x).join('\n') : '  无');
if(short.length) console.log('内容异常短的：\n  ' + short.join('\n  '));

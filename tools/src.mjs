// 用法：其他工具里 import { allJs, fileOf, writeJs, inlinedHtml } from './src.mjs'
// 内容层从单文件 index.html 拆成了 js/*.js（加载顺序见 index.html 底部），老的正则解析脚本靠这里拼回一整段
import fs from 'fs';
import path from 'path';
const ROOT = path.join(import.meta.dirname, '..');
// 加载顺序必须和页面真跑的顺序一致，抄一份常量迟早对不上（顺序错了就是「工具过、真机炸」），
// 所以直接从 index.html 底部的 script 标签里读
export const JS_ORDER = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
  .split('\n').map(l => (l.match(/<script src="js\/([a-z]+)\.js"/) || [])[1]).filter(Boolean);
if(!JS_ORDER.length) throw new Error('index.html 里没读到任何 <script src="js/x.js">');
export const readJs = n => fs.readFileSync(path.join(ROOT, 'js', n + '.js'), 'utf8');
export function allJs(){ return JS_ORDER.map(readJs).join('\n'); }
// 'const POEMS = [' → 'poem'，用来决定该往哪个文件写
export function fileOf(decl){
  for(const n of JS_ORDER) if(readJs(n).includes(decl)) return n;
  return null;
}
export function writeJs(name, text){ fs.writeFileSync(path.join(ROOT, 'js', name + '.js'), text, 'utf8'); }
// 预录音频的文本必须和真正进引擎的那一份一致：纠音表只作用在 speakTts/speakSeq 之前，
// 生成清单时不过一遍，录出来的 mp3 就永远带着修表之前的错音（纠音改了也听不出来）
let _poly;
export function polyText(t){
  if(!_poly){
    const src = readJs('sound');
    const tbl = src.match(/const TTS_POLY = \[[\s\S]*?\n\];/);
    const fn = src.match(/function ttsPoly\(t\)\{[\s\S]*?\n\}/);
    if(!tbl || !fn) throw new Error('js/sound.js 里找不到 TTS_POLY / ttsPoly');
    _poly = new Function(tbl[0] + ';' + fn[0] + '; return ttsPoly;')();
  }
  return _poly(t);
}
// 把 js/*.js 合成一段内联脚本塞回 html，给需要改函数体再跑的探针用（_badkey 那种）
export function inlinedHtml(transform){
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const a = html.indexOf('<script src=');
  const b = html.indexOf('</script>') + 9;
  const body = JS_ORDER.map(readJs).join('\n');
  return html.slice(0, a) + '<script>\n' + transform(body) + '\n</scr' + 'ipt>' + html.slice(b);
}

// 用法：其他工具里 import { allJs, fileOf, writeJs, inlinedHtml } from './src.mjs'
// 内容层从单文件 index.html 拆成了 js/*.js（加载顺序见 index.html 底部），老的正则解析脚本靠这里拼回一整段
import fs from 'fs';
import path from 'path';
const ROOT = path.join(import.meta.dirname, '..');
export const JS_ORDER = ['core','art','sound','ui','home','games','story','poem','rhyme','hanzi','meta','app'];
export const readJs = n => fs.readFileSync(path.join(ROOT, 'js', n + '.js'), 'utf8');
export function allJs(){ return JS_ORDER.map(readJs).join('\n'); }
// 'const POEMS = [' → 'poem'，用来决定该往哪个文件写
export function fileOf(decl){
  for(const n of JS_ORDER) if(readJs(n).includes(decl)) return n;
  return null;
}
export function writeJs(name, text){ fs.writeFileSync(path.join(ROOT, 'js', name + '.js'), text, 'utf8'); }
// 把 js/*.js 合成一段内联脚本塞回 html，给需要改函数体再跑的探针用（_badkey 那种）
export function inlinedHtml(transform){
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const a = html.indexOf('<script src=');
  const b = html.indexOf('</script>') + 9;
  const body = JS_ORDER.map(readJs).join('\n');
  return html.slice(0, a) + '<script>\n' + transform(body) + '\n</scr' + 'ipt>' + html.slice(b);
}

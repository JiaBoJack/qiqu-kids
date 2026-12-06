// 用法：node tools/_num-say.mjs —— 念数字自查：把 1..10 单独念出来、再把所有话术里的数字过一遍 cnText
// 起因：数数念成「一、两、三」（整句只有一个「二」时被误判成量词前的「两」），孩子听着就是数字很怪
import fs from 'fs';
import path from 'path';
const ROOT = path.join(import.meta.dirname, '..');

// 把 sound.js 里那套数字转换原样搬出来，别在测试里抄一份（抄的那份会跟真的走样）
const src = fs.readFileSync(path.join(ROOT, 'js/sound.js'), 'utf8');
const chunk = /const CN_DIG[\s\S]*?function cnText\(t\)\{[\s\S]*?\n\}/.exec(src);
if(!chunk){ console.log('找不到 cnText，sound.js 改结构了'); process.exit(1); }
const {cnNum, cnText} = new Function(chunk[0] + '; return {cnNum, cnText};')();

console.log('单独念数字 1-10：', Array.from({length:10}, (_,i)=>cnText(cnNum(i+1))).join('、'));

// 话术扫描：所有 speak / speakCn / speakThen / teach / songSay 之类的字符串里带数字的，看合成引擎实际收到什么
const bad = [];
const files = fs.readdirSync(path.join(ROOT,'js')).filter(f=>f.endsWith('.js'));
for(const f of files){
  const s = fs.readFileSync(path.join(ROOT,'js',f),'utf8');
  s.split('\n').forEach((line,idx)=>{
    if(!/speak\w*\(|teach\(/.test(line)) return;
    for(const m of line.matchAll(/'([^'\\]*(?:\\.[^'\\]*)*)'/g)){
      const raw = m[1];
      if(!/\d/.test(raw)) continue;
      const out = cnText(raw);
      bad.push({文件:f+':'+(idx+1), 原文:raw, 念成:out});
    }
  });
}
console.log('带数字的话术 ' + bad.length + ' 条：');
bad.forEach(b=>console.log('  ' + b.文件 + '  ' + b.原文 + '  →  ' + b.念成));

// 「两」只该出现在量词前面（两个、两行）；后面跟标点或别的字，就是数数念成了「一两三」那一类错
const MEAS = '个次天分秒行列块本张只条款页遍双对份碗朵辆车台级期回种样';
const wrong = bad.filter(b=>/两(?![个次天分秒行列块本张只条款页遍双对份碗朵辆车台级期回种样])/.test(b.念成));
console.log(wrong.length ? '可疑的「两」：\n' + wrong.map(w=>'  ' + w.文件 + '  ' + w.念成).join('\n') : '「两」都用在量词前面，没有用错的地方');

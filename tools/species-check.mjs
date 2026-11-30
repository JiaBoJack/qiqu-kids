// 一次性体检：故事正文里点名的动物，和画面里真正摆出来的图形，是不是同一种
import fs from 'node:fs';
const src = fs.readFileSync('js/story.js','utf8');
// 只认两字以上的词，避免「马上/牛奶/小羊」这类误伤
const NOUN = {
  '鸭妈妈':'duckMama','鸭子':'duck','小鸭':'duck','母鸭':'duck','鹅妈妈':'goose','大鹅':'goose','白鹅':'goose','天鹅':'goose','鹅':null,
  '小猫':'cat','猫咪':'cat','老虎':'tiger','狮子':'lion','小狗':'dog','狗妈妈':'dog','野狗':'dog','兔子':'rabbit','小兔':'rabbit',
  '小熊':'bear','熊妈妈':'bear','大黑熊':'bear','小猪':'pig','野猪':'pig','猴子':'monkey','老猴':'monkey','青蛙':'frog',
  '小鸟':'bird','鸟儿':'bird','麻雀':'bird','公鸡':'chicken','母鸡':'chicken','小鸡':'chicken','老鼠':'mouse','耗子':'mouse',
  '蟒蛇':'snake','毒蛇':'snake','大象':'elephant','狐狸':'fox','灰狼':'wolf','山羊':'goat','奶牛':'cow','老野牛':'cow','水牛':'cow',
  '小马':'horse','马儿':'horse','骏马':'horse','绵羊':'sheep','小虾':'shrimp','鸭妈妈':'duckMama','山羊爷爷':'goat'
};
const ANI = ['duck','duckMama','goose','cat','dog','rabbit','bear','pig','monkey','frog','bird','cow','tiger','lion','horse','sheep','goat','shrimp','chicken','mouse','snake','elephant','fox','wolf'];
const near = {duck:'goose', goose:'duck', cow:'horse', horse:'cow', sheep:'goat', goat:'sheep', cat:'tiger', tiger:'cat',
  dog:'wolf', wolf:'dog', rabbit:'mouse', mouse:'rabbit', chicken:'duck', frog:'fish'};
let hits = 0;
for (const raw of src.split(/\n  \{id:'/).slice(1)) {
  const id = raw.slice(0, raw.indexOf("'"));
  const title = (raw.match(/title:'([^']+)'/)||[])[1] || id;
  // 只看 pages 那一段：quiz 的干扰项（「大老虎」「小猫」）本来就故意不画在故事里
  const b = raw.slice(0, raw.indexOf('quiz:') > 0 ? raw.indexOf('quiz:') : raw.length);
  const keys = new Set([...b.matchAll(/k:'([a-zA-Z_]+)'/g)].map(m=>m[1]));
  const sceneAni = [...keys].filter(k=>ANI.includes(k));
  for (const [w,k] of Object.entries(NOUN)) {
    if (!k || !b.includes(w)) continue;
    if (keys.has(k)) continue;
    // 母鸭/小鸭可以共用一套成年鸭图形，反之不行
    if (k==='duck' && keys.has('duckMama')) continue;
    const conf = sceneAni.filter(x => near[x] === k || (near[k] === x && x!=='fish'));
    console.log(`${id} 《${title}》「${w}」→${k} 画面没有${conf.length?'，画面里是 '+conf.join('/')+'，像顶替':''}（画面动物：${sceneAni.join(',')||'无'}）`);
    hits++;
  }
}
console.log('--- 可疑 '+hits+' 处');

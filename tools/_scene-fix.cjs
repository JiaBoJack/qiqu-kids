// 用法：node tools/_scene-fix.cjs [--write] —— 把诗词画面里的泛用图形换成正文点名的东西
// scene 改 k:（位置沿用原来的槽位），del 删掉正文里根本没有的图形，add 补上正文点名却缺的主体，quiz 只换考图的画法，cover 单独设
// 坐标要贴地：day 地面 y=122，water/field 水面 y=104，night 地面 y=132，所以 y+w 要落在这条线附近
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const FILE = path.join(ROOT, 'js/poem.js');

const FIX = process.argv.some(a => a.startsWith('--table='))
  ? JSON.parse(fs.readFileSync(path.join(ROOT, process.argv.find(a => a.startsWith('--table=')).split('=')[1]), 'utf8'))
  : {
  jiangnan:{scene:{flower:'lotus'}, cover:'lotus'},
  tower:{scene:{}, add:[['tower',206,14,92]], cover:'tower'},
  pool:{scene:{flower:'lotus'}, quiz:{flower:'lotus'}},
  plum:{scene:{tree:'house', flower:'plum'}, del:['bird'], add:[['snow',206,98,56]], quiz:{cloud:'snow'}, cover:'plum'},
  rooster:{scene:{bird:'rooster', tree:'house'}, quiz:{bird:'rooster'}, cover:'rooster'},
  cottage:{scene:{balloon:'kite', tree:'willow'}, add:[['oriole',8,4,46]], quiz:{balloon:'kite'}, cover:'kite'},
  jiangxue:{scene:{}, add:[['snow',198,60,84]], cover:'snow'},
  luzhai:{scene:{tree:'pine', bird:'sun'}, add:[['moss',150,112,58]], cover:'pine'},
  xunyin:{scene:{tree:'pine'}, cover:'pine'},
  jueju:{scene:{tree:'willow', bird:'oriole', goose:'crane'}, add:[['snow',196,88,56]], quiz:{tree:'willow'}, cover:'oriole'},
  waterfall:{scene:{}, add:[['waterfall',96,24,110]], cover:'waterfall'},
  willow:{scene:{tree:'willow'}, quiz:{tree:'willow'}, cover:'willow'},
  xiaochi:{scene:{flower:'lotus'}, add:[['dragonfly',150,20,52]], quiz:{flower:'lotus'}, cover:'lotus'},
  shanxing:{scene:{tree:'maple', person:'house'}, quiz:{cloud:'snow'}, cover:'maple'},
  wanglun:{scene:{flower:'peachblossom'}},
  fengqiao:{scene:{tree:'maple'}, add:[['tower',236,66,60],['lantern',176,64,48]], cover:'maple'},
  huichong:{scene:{flower:'peachblossom'}, add:[['bamboo',16,20,64]]},
  bee:{scene:{}, add:[['bee',150,34,52]], cover:'bee'},
  xiaoer:{scene:{}, add:[['moss',36,104,56]]},
  jiangpan:{scene:{bird:'oriole'}, add:[['butterfly',110,40,50]]},
  yesu:{scene:{house:'tower'}, cover:'tower'},
  suojian:{del:['bird'], add:[['cicada',212,26,52]]},
  qingming:{scene:{tree:'peachblossom'}},
  zhouye:{scene:{}, add:[['lantern',130,74,44]]},
  chiri:{scene:{bird:'swallow'}, add:[['duck',210,112,52]], cover:'swallow'},
  fengxue:{scene:{}, add:[['snow',56,96,72],['dog',230,104,50]], cover:'snow'},
  shanseng:{scene:{tree:'pine'}, quiz:{tree:'pine'}, cover:'pine'},
  shanzhong:{scene:{peach:'peachblossom'}, cover:'peachblossom'},
  zashi:{scene:{flower:'plum'}, quiz:{flower:'plum'}, cover:'plum'},
  guoqinzhuang:{scene:{}, add:[['rooster',248,96,52],['chrys',110,100,52]]},
  biedongda:{scene:{wind:'snow'}},
  liangzhou:{del:['wind'], add:[['willow',218,40,76]], cover:'willow'},
  qiuci:{scene:{bird:'crane'}, cover:'crane'},
  mashi:{quiz:{cloud:'snow'}},
  manxing:{del:['grass'], add:[['willow',222,46,74],['peachblossom',164,72,54]], cover:'peachblossom'},
  chunye:{scene:{}, add:[['flower',112,96,56]]},
  tianyuan:{scene:{flower:'peachblossom', tree:'willow', bird:'oriole'}, quiz:{bird:'oriole'}, cover:'peachblossom'},
  xijian:{scene:{}, add:[['oriole',60,20,52]]},
  shange:{del:['bird'], add:[['jar',150,54,56]]},
  jinling:{scene:{tree:'willow'}, quiz:{flower:'willow'}, cover:'willow'},
  jiuri:{},
  ci_yujiaao:{scene:{bird:'goose'}},
  ci_niannujiao:{quiz:{cloud:'snow'}},
  ci_zhuyingtai:{scene:{tree:'willow', flower:'peachblossom'}, del:['bird'], add:[['tower',238,50,60]], cover:'peachblossom'},
  ci_pozhen:{scene:{}, add:[['lantern',4,76,56]]},
  ci_chounuer:{scene:{house:'tower'}, quiz:{house:'tower'}},
  ci_nanxizi:{scene:{}, add:[['tower',186,4,72]], cover:'tower'},
  ci_xiachun:{scene:{bird:'swallow', tree:'willow'}},
  ci_rulangui:{scene:{flower:'lotus'}, add:[['willow',216,36,80],['cicada',170,20,48]]},
  ci_jianzi:{scene:{}, add:[['lantern',206,80,52]], cover:'lantern'},
  ci_yug:{scene:{bird:'crane'}, quiz:{bird:'crane'}, add:[['peachblossom',232,56,60]], cover:'crane'},
  ci_cunju:{scene:{}, add:[['lotus',20,104,56],['rooster',244,58,48]]},
  ci_xijiangyue:{scene:{}, add:[['cicada',168,60,46]]},
  ci_huanxisha:{scene:{bird:'swallow'}, quiz:{bird:'swallow'}, cover:'swallow'},
  ci_yongmei:{scene:{flower:'plum', tree:'pine'}, del:['rain'], add:[['snow',36,96,60]], cover:'plum'},
  ci_xingxiangzi:{scene:{flower:'peachblossom'}, add:[['oriole',130,16,52],['swallow',250,16,52]], cover:'peachblossom'},
  ci_changxiangsi:{scene:{}, add:[['snow',20,104,64],['lantern',252,64,42]]},
  ci_lanmei:{scene:{tree:'pine'}, quiz:{grass:'orchid'}, add:[['orchid',56,86,52]], cover:'pine'},
  zhulig:{scene:{tree:'bamboo'}, cover:'bamboo'}
};

let src = fs.readFileSync(FILE, 'utf8');
let changed = 0, notes = [];
const doneIds = [];
const bounds = [...src.matchAll(/\{id:'([a-zA-Z0-9_]+)',(?:\s*kind:'ci',)?\s*title:/g)].map(m => m[1]);
for(const id of bounds){
  const f = FIX[id];
  if(!f) continue;
  const i = src.indexOf("{id:'" + id + "'");
  const nxt = src.indexOf("{id:'", i + 1);
  const end = nxt < 0 ? src.length : nxt;
  let body = src.slice(i, end);
  const before = body;

  const sa = body.indexOf('scene:sceneSVG('), sb = body.indexOf('])', sa);
  if(sa < 0 || sb < 0){ notes.push(id + ' 找不到 scene'); continue; }
  let scene = body.slice(sa, sb);
  for(const [o, n] of Object.entries(f.scene || {})) scene = scene.split("k:'" + o + "'").join("k:'" + n + "'");
  for(const o of (f.del || [])){
    const one = "\\{k:'" + o + "',x:[-0-9]+,y:[-0-9]+,w:[-0-9]+\\}";
    const next = scene.replace(new RegExp(one + ',', 'g'), '')
                     .replace(new RegExp(',' + one, 'g'), '');
    if(next === scene) notes.push(id + ' 没删掉 ' + o);
    scene = next;
  }
  const adds = (f.add || []).map(([k, x, y, w]) => ",{k:'" + k + "',x:" + x + ",y:" + y + ",w:" + w + "}").join('');
  scene = scene + adds;   // scene 截到 `])` 前面，正好是数组最后一项的右花括号，直接续在后面
  body = body.slice(0, sa) + scene + body.slice(sb);

  const qa = body.indexOf('quiz:{');
  if(qa >= 0 && f.quiz){
    let q = body.slice(qa);
    for(const [o, n] of Object.entries(f.quiz)){
      const nn = q.split('ART.' + o + '(').join('ART.' + n + '(').split("key:'" + o + "'").join("key:'" + n + "'");
      if(nn === q) notes.push(id + ' 考题没换 ' + o);
      q = nn;
    }
    body = body.slice(0, qa) + q;
  }
  if(f.cover) body = body.replace(/cover:'[a-zA-Z0-9_]*'/, "cover:'" + f.cover + "'");

  if(body !== before){
    changed++;
    doneIds.push(id);
    console.log('《' + (before.match(/title:'([^']*)'/) || [,''])[1] + '》 ' +
      Object.entries(f.scene || {}).map(([o, n]) => o + '→' + n).join(' ') +
      (f.del || []).map(o => ' 删' + o).join('') +
      (f.add || []).map(a => ' +' + a[0] + '@' + a[1] + ',' + a[2]).join('') +
      (f.quiz ? ' | 考图' + Object.entries(f.quiz).map(([o, n]) => o + '→' + n).join(',') : '') +
      (f.cover ? ' | 封面=' + f.cover : ''));
    if(process.argv.includes('--write')) src = src.slice(0, i) + body + src.slice(end);
  } else notes.push(id + ' 没改动（检查键名）');
}
const rest = Object.keys(FIX).filter(k => !bounds.includes(k));
if(rest.length) notes.push('这些 id 在 POEMS 里找不到：' + rest.join(','));
fs.writeFileSync(path.join(ROOT, 'tools/_scene-changed.json'), JSON.stringify(doneIds), 'utf8');
console.log('\n共改 ' + changed + ' 首' + (process.argv.includes('--write') ? '（已写盘）' : '（试运行，加 --write 才写）'));
if(notes.length) console.log('注意：\n  ' + notes.join('\n  '));
if(process.argv.includes('--write')) fs.writeFileSync(FILE, src, 'utf8');

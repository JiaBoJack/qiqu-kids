// 奇趣乐园 · art.js —— 由 index.html 单文件按模块拆出，加载顺序见 index.html 底部的 script 标签
/* ================= SVG 美术 ================= */
function svgWrap(inner, vb='0 0 120 120'){ return '<svg viewBox="'+vb+'" aria-hidden="true" focusable="false">'+inner+'</svg>'; }
const ST = 'stroke="'+INK+'" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
function scallopPath(cx,cy,r1,r2,n){
  let d='';
  for(let i=0;i<n;i++){
    const a0=i/n*Math.PI*2, a1=(i+.5)/n*Math.PI*2, a2=(i+1)/n*Math.PI*2;
    const x0=cx+r1*Math.cos(a0), y0=cy+r1*Math.sin(a0);
    const xm=cx+r2*Math.cos(a1), ym=cy+r2*Math.sin(a1);
    const x1=cx+r1*Math.cos(a2), y1=cy+r1*Math.sin(a2);
    d += (i===0?'M':'L')+x0.toFixed(1)+' '+y0.toFixed(1)+' Q'+xm.toFixed(1)+' '+ym.toFixed(1)+' '+x1.toFixed(1)+' '+y1.toFixed(1)+' ';
  }
  return d+'Z';
}
const ART = {
  bear(mood){
    let eyes = '<g class="bear-eyes"><circle cx="44" cy="58" r="5.5" fill="'+INK+'"/><circle cx="76" cy="58" r="5.5" fill="'+INK+'"/><circle cx="46" cy="56" r="1.8" fill="#fff"/><circle cx="78" cy="56" r="1.8" fill="#fff"/></g>';
    let mouth = '<path d="M52 84 Q60 91 68 84" fill="none" '+ST+' stroke-width="4"/>';
    let extras = '';
    if(mood==='sleep'){
      eyes = '<path d="M38 58 Q44 64 50 58" fill="none" '+ST+' stroke-width="4"/><path d="M70 58 Q76 64 82 58" fill="none" '+ST+' stroke-width="4"/>';
      mouth = '<ellipse cx="60" cy="86" rx="5" ry="6" fill="'+INK+'"/>';
      extras = '<text x="92" y="30" font-size="18" font-weight="900" fill="#fff" opacity=".9">z</text><text x="102" y="18" font-size="13" font-weight="900" fill="#fff" opacity=".7">z</text>';
    }
    if(mood==='cheer'){
      mouth = '<ellipse cx="60" cy="86" rx="8" ry="9" fill="'+INK+'"/><path d="M54 90 Q60 95 66 90" fill="#FF70A6"/>';
      extras = '<path d="M18 60 Q8 44 16 32" fill="none" '+ST+' stroke-width="9"/><path d="M102 60 Q112 44 104 32" fill="none" '+ST+' stroke-width="9"/>';
    }
    if(mood==='wave'){
      extras = '<path d="M100 62 Q114 50 110 34" fill="none" '+ST+' stroke-width="9"/><path d="M116 26 Q120 22 118 16" fill="none" stroke="'+INK+'" stroke-width="3.5" stroke-linecap="round" opacity=".5"/><path d="M108 22 Q110 16 106 12" fill="none" stroke="'+INK+'" stroke-width="3.5" stroke-linecap="round" opacity=".5"/>';
    }
    return svgWrap(
      '<circle cx="34" cy="26" r="13" fill="#FFB703" '+ST+'/><circle cx="86" cy="26" r="13" fill="#FFB703" '+ST+'/>'+
      '<circle cx="34" cy="26" r="6" fill="#FFE3A3"/><circle cx="86" cy="26" r="6" fill="#FFE3A3"/>'+
      '<circle cx="60" cy="66" r="44" fill="#FFB703" '+ST+'/>'+
      '<ellipse cx="60" cy="80" rx="21" ry="15" fill="#FFF3E0"/>'+
      eyes +
      '<ellipse cx="60" cy="74" rx="6.5" ry="5" fill="'+INK+'"/>' + mouth +
      '<ellipse cx="34" cy="72" rx="6.5" ry="4.5" fill="#FF70A6" opacity=".55"/><ellipse cx="86" cy="72" rx="6.5" ry="4.5" fill="#FF70A6" opacity=".55"/>'+
      extras
    );
  },
  cat(){ return svgWrap(
    '<path d="M32 40 L22 10 L52 26 Z" fill="#FF9F1C" '+ST+'/><path d="M88 40 L98 10 L68 26 Z" fill="#FF9F1C" '+ST+'/>'+
    '<path d="M33 32 L28 18 L43 26 Z" fill="#FF70A6"/><path d="M87 32 L92 18 L77 26 Z" fill="#FF70A6"/>'+
    '<circle cx="60" cy="68" r="42" fill="#FF9F1C" '+ST+'/>'+
    '<circle cx="46" cy="62" r="5.5" fill="'+INK+'"/><circle cx="74" cy="62" r="5.5" fill="'+INK+'"/>'+
    '<circle cx="48" cy="60" r="1.8" fill="#fff"/><circle cx="76" cy="60" r="1.8" fill="#fff"/>'+
    '<path d="M55 73 L65 73 L60 80 Z" fill="#FF70A6" '+ST+' stroke-width="3.5"/>'+
    '<path d="M60 80 Q60 88 51 88 M60 80 Q60 88 69 88" fill="none" '+ST+' stroke-width="4"/>'+
    '<path d="M14 62 L34 68 M14 76 L34 76 M106 62 L86 68 M106 76 L86 76" stroke="'+INK+'" stroke-width="5.5" stroke-linecap="round"/>'+
    '<ellipse cx="38" cy="78" rx="6" ry="4" fill="#FF70A6" opacity=".5"/><ellipse cx="82" cy="78" rx="6" ry="4" fill="#FF70A6" opacity=".5"/>'
  );},
  dog(){ return svgWrap(
    '<ellipse cx="24" cy="60" rx="13" ry="26" fill="#B07B4F" '+ST+' transform="rotate(18 24 60)"/>'+
    '<ellipse cx="96" cy="60" rx="13" ry="26" fill="#B07B4F" '+ST+' transform="rotate(-18 96 60)"/>'+
    '<circle cx="60" cy="64" r="40" fill="#D9A066" '+ST+'/>'+
    '<circle cx="76" cy="46" r="11" fill="#B07B4F" opacity=".65"/>'+
    '<ellipse cx="60" cy="80" rx="23" ry="17" fill="#FFF3E0"/>'+
    '<circle cx="46" cy="56" r="5.5" fill="'+INK+'"/><circle cx="74" cy="56" r="5.5" fill="'+INK+'"/>'+
    '<circle cx="48" cy="54" r="1.8" fill="#fff"/><circle cx="76" cy="54" r="1.8" fill="#fff"/>'+
    '<ellipse cx="60" cy="74" rx="7" ry="5.5" fill="'+INK+'"/>'+
    '<path d="M60 79 Q60 87 52 86 M60 79 Q60 87 68 86" fill="none" '+ST+' stroke-width="4"/>'+
    '<path d="M55 86 Q60 97 65 86 Z" fill="#FF70A6" '+ST+' stroke-width="3.5"/>'
  );},
  duck(){ return svgWrap(
    '<ellipse cx="64" cy="84" rx="36" ry="26" fill="#FFC53D" '+ST+'/>'+
    '<path d="M58 78 Q78 70 88 84 Q74 94 58 88 Z" fill="#FFB703" '+ST+' stroke-width="4"/>'+
    '<circle cx="44" cy="46" r="23" fill="#FFC53D" '+ST+'/>'+
    '<ellipse cx="21" cy="48" rx="11" ry="7" fill="#FF9F1C" '+ST+' stroke-width="4"/>'+
    '<circle cx="40" cy="41" r="5" fill="'+INK+'"/><circle cx="42" cy="39" r="1.7" fill="#fff"/>'+
    '<path d="M50 26 Q54 18 62 20" fill="none" '+ST+' stroke-width="4"/>'
  );},
  // 成年鸭：褐麻色、身子低、脖子短——和白色长脖子的鹅（goose）、黄绒球似的小鸭（duck）都得一眼分开
  duckMama(){ return svgWrap(
    '<path d="M92 74 Q112 60 106 80 Q98 92 84 88 Z" fill="#D9A86C" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="62" cy="84" rx="38" ry="24" fill="#EFC489" '+ST+'/>'+
    '<path d="M50 78 Q72 70 84 84 Q68 94 48 88 Z" fill="#D9A86C" '+ST+' stroke-width="4"/>'+
    '<circle cx="38" cy="44" r="20" fill="#EFC489" '+ST+'/>'+
    '<ellipse cx="16" cy="47" rx="12" ry="7.5" fill="#FF9F1C" '+ST+' stroke-width="4"/>'+
    '<circle cx="34" cy="40" r="4.8" fill="'+INK+'"/><circle cx="36" cy="38" r="1.7" fill="#fff"/>'+
    '<path d="M46 26 Q52 17 60 20" fill="none" '+ST+' stroke-width="4"/>'+
    '<path d="M50 104 L48 114 M72 104 L74 114" stroke="#FF9F1C" stroke-width="5" stroke-linecap="round"/>'
  );},
  cow(){ return svgWrap(
    '<path d="M34 28 Q28 12 42 16" fill="none" '+ST+' stroke-width="7"/><path d="M86 28 Q92 12 78 16" fill="none" '+ST+' stroke-width="7"/>'+
    '<ellipse cx="20" cy="46" rx="11" ry="7" fill="#FFF8F0" '+ST+' stroke-width="4" transform="rotate(-22 20 46)"/>'+
    '<ellipse cx="100" cy="46" rx="11" ry="7" fill="#FFF8F0" '+ST+' stroke-width="4" transform="rotate(22 100 46)"/>'+
    '<rect x="26" y="26" width="68" height="66" rx="30" fill="#FFF8F0" '+ST+'/>'+
    '<path d="M62 26 Q84 26 90 44 Q78 52 66 44 Q58 36 62 26 Z" fill="'+INK+'" opacity=".8"/>'+
    '<circle cx="46" cy="54" r="5.5" fill="'+INK+'"/><circle cx="74" cy="54" r="5.5" fill="'+INK+'"/>'+
    '<circle cx="48" cy="52" r="1.8" fill="#fff"/><circle cx="76" cy="52" r="1.8" fill="#fff"/>'+
    '<ellipse cx="60" cy="80" rx="26" ry="16" fill="#FFB3C1" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="50" cy="80" rx="3.2" ry="4.5" fill="'+INK+'" opacity=".65"/><ellipse cx="70" cy="80" rx="3.2" ry="4.5" fill="'+INK+'" opacity=".65"/>'
  );},
  frog(){ return svgWrap(
    '<circle cx="40" cy="34" r="15" fill="#6BCB3D" '+ST+'/><circle cx="80" cy="34" r="15" fill="#6BCB3D" '+ST+'/>'+
    '<circle cx="40" cy="32" r="8" fill="#fff"/><circle cx="80" cy="32" r="8" fill="#fff"/>'+
    '<circle cx="41" cy="33" r="4" fill="'+INK+'"/><circle cx="79" cy="33" r="4" fill="'+INK+'"/>'+
    '<ellipse cx="60" cy="78" rx="43" ry="33" fill="#6BCB3D" '+ST+'/>'+
    '<ellipse cx="60" cy="90" rx="25" ry="14" fill="#D8F3DC" opacity=".85"/>'+
    '<path d="M36 74 Q60 94 84 74" fill="none" '+ST+'/>'+
    '<ellipse cx="32" cy="70" rx="6.5" ry="4.5" fill="#FF70A6" opacity=".55"/><ellipse cx="88" cy="70" rx="6.5" ry="4.5" fill="#FF70A6" opacity=".55"/>'
  );},
  lion(){ return svgWrap(
    '<path d="'+scallopPath(60,62,40,52,10)+'" fill="#FF9F1C" '+ST+'/>'+
    '<circle cx="38" cy="34" r="9" fill="#FFC53D" '+ST+' stroke-width="4"/><circle cx="82" cy="34" r="9" fill="#FFC53D" '+ST+' stroke-width="4"/>'+
    '<circle cx="60" cy="62" r="33" fill="#FFC53D" '+ST+'/>'+
    '<circle cx="48" cy="56" r="5" fill="'+INK+'"/><circle cx="72" cy="56" r="5" fill="'+INK+'"/>'+
    '<circle cx="50" cy="54" r="1.6" fill="#fff"/><circle cx="74" cy="54" r="1.6" fill="#fff"/>'+
    '<path d="M55 66 L65 66 L60 73 Z" fill="#FF70A6" '+ST+' stroke-width="3.5"/>'+
    '<path d="M60 73 Q60 81 52 81 M60 73 Q60 81 68 81" fill="none" '+ST+' stroke-width="4"/>'+
    '<circle cx="44" cy="70" r="2" fill="'+INK+'" opacity=".5"/><circle cx="40" cy="75" r="2" fill="'+INK+'" opacity=".5"/>'+
    '<circle cx="76" cy="70" r="2" fill="'+INK+'" opacity=".5"/><circle cx="80" cy="75" r="2" fill="'+INK+'" opacity=".5"/>'
  );},
  fish(){ return svgWrap(
    '<path d="M82 60 L106 42 L106 78 Z" fill="#2BA3C9" '+ST+'/>'+
    '<ellipse cx="54" cy="60" rx="32" ry="22" fill="#4CC9F0" '+ST+'/>'+
    '<path d="M50 42 Q58 26 70 40" fill="#2BA3C9" '+ST+' stroke-width="4"/>'+
    '<circle cx="38" cy="54" r="5" fill="'+INK+'"/><circle cx="40" cy="52" r="1.7" fill="#fff"/>'+
    '<path d="M28 64 Q32 68 28 72" fill="none" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="98" cy="26" r="4" fill="none" stroke="#2BA3C9" stroke-width="3"/><circle cx="108" cy="16" r="3" fill="none" stroke="#2BA3C9" stroke-width="2.5"/>'
  );},
  balloon(color='#FF70A6'){ return svgWrap(
    '<path d="M60 92 Q52 104 60 116" fill="none" stroke="'+INK+'" stroke-width="3.5" stroke-linecap="round"/>'+
    '<path d="M52 84 L68 84 L60 95 Z" fill="'+color+'" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="60" cy="48" rx="31" ry="37" fill="'+color+'" '+ST+'/>'+
    '<ellipse cx="48" cy="34" rx="8" ry="13" fill="#fff" opacity=".45" transform="rotate(-18 48 34)"/>'
  );},
  shape(type,color,dashed){
    const fill = dashed ? 'rgba(74,59,50,.08)' : color;
    const stroke = dashed ? 'stroke="'+INK+'" stroke-width="4" stroke-dasharray="9 8" opacity=".55" stroke-linejoin="round"' : ST;
    let body='';
    if(type==='circle') body='<circle cx="60" cy="60" r="40" fill="'+fill+'" '+stroke+'/>';
    if(type==='square') body='<rect x="22" y="22" width="76" height="76" rx="14" fill="'+fill+'" '+stroke+'/>';
    if(type==='triangle') body='<path d="M60 20 L102 96 L18 96 Z" fill="'+fill+'" '+stroke+'/>';
    if(type==='star') body='<path d="M60 12 L72 44 L106 46 L80 68 L89 102 L60 83 L31 102 L40 68 L14 46 L48 44 Z" fill="'+fill+'" '+stroke+'/>';
    if(type==='heart') body='<path d="M60 100 C22 72 16 42 38 31 C52 25 60 37 60 44 C60 37 68 25 82 31 C104 42 98 72 60 100 Z" fill="'+fill+'" '+stroke+'/>';
    return svgWrap(body);
  },
  star(color){ return ART.shape('star', color||'#FFC53D'); },
  heart(){ return ART.shape('heart','#FF70A6'); },
  rainbow(){ return svgWrap(
    '<path d="M12 92 A48 48 0 0 1 108 92" fill="none" stroke="#FF6B6B" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M24 92 A36 36 0 0 1 96 92" fill="none" stroke="#FF9F1C" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M36 92 A24 24 0 0 1 84 92" fill="none" stroke="#FFC53D" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M48 92 A12 12 0 0 1 72 92" fill="none" stroke="#6BCB3D" stroke-width="10" stroke-linecap="round"/>'+
    '<circle cx="14" cy="94" r="11" fill="#fff" '+ST+' stroke-width="4"/><circle cx="26" cy="98" r="9" fill="#fff" '+ST+' stroke-width="4"/>'+
    '<circle cx="106" cy="94" r="11" fill="#fff" '+ST+' stroke-width="4"/><circle cx="94" cy="98" r="9" fill="#fff" '+ST+' stroke-width="4"/>'
  );},
  note(){ return svgWrap(
    '<path d="M44 92 L44 34 L88 26 L88 84" fill="none" '+ST+' stroke-width="7"/>'+
    '<path d="M44 34 L88 26 L88 42 L44 50 Z" fill="#9B5DE5" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="36" cy="92" rx="11" ry="8.5" fill="#9B5DE5" '+ST+' stroke-width="4" transform="rotate(-14 36 92)"/>'+
    '<ellipse cx="80" cy="84" rx="11" ry="8.5" fill="#9B5DE5" '+ST+' stroke-width="4" transform="rotate(-14 80 84)"/>'
  );},
  flower(){ return svgWrap(
    '<path d="M60 76 L60 110" stroke="#4E9C28" stroke-width="7" stroke-linecap="round"/>'+
    '<ellipse cx="46" cy="98" rx="11" ry="6" fill="#6BCB3D" '+ST+' stroke-width="3.5" transform="rotate(-28 46 98)"/>'+
    [0,1,2,3,4,5].map(i=>{const a=i/6*Math.PI*2;return '<circle cx="'+(60+22*Math.cos(a)).toFixed(1)+'" cy="'+(48+22*Math.sin(a)).toFixed(1)+'" r="14" fill="#FF70A6" '+ST+' stroke-width="4"/>';}).join('')+
    '<circle cx="60" cy="48" r="13" fill="#FFC53D" '+ST+' stroke-width="4"/>'
  );},
  gift(){ return svgWrap(
    '<rect x="22" y="50" width="76" height="52" rx="10" fill="#FF70A6" '+ST+'/>'+
    '<rect x="18" y="36" width="84" height="20" rx="8" fill="#FF9F1C" '+ST+'/>'+
    '<rect x="52" y="36" width="16" height="66" fill="#FFC53D" '+ST+' stroke-width="4"/>'+
    '<path d="M60 36 Q40 12 30 24 Q24 34 44 36 M60 36 Q80 12 90 24 Q96 34 76 36" fill="#FFC53D" '+ST+' stroke-width="4"/>'
  );},
  sun(){ return svgWrap(
    '<g>'+[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=i/12*Math.PI*2;return '<line x1="'+(60+38*Math.cos(a)).toFixed(1)+'" y1="'+(60+38*Math.sin(a)).toFixed(1)+'" x2="'+(60+54*Math.cos(a)).toFixed(1)+'" y2="'+(60+54*Math.sin(a)).toFixed(1)+'" stroke="#FFC53D" stroke-width="8" stroke-linecap="round"/>';}).join('')+'</g>'+
    '<circle cx="60" cy="60" r="30" fill="#FFC53D" stroke="#D99E1B" stroke-width="5"/>'+
    '<circle cx="50" cy="56" r="3.5" fill="'+INK+'"/><circle cx="70" cy="56" r="3.5" fill="'+INK+'"/>'+
    '<path d="M52 66 Q60 73 68 66" fill="none" stroke="'+INK+'" stroke-width="3.5" stroke-linecap="round"/>'
  );},
  cloud(){ return svgWrap('<ellipse cx="42" cy="40" rx="26" ry="18" fill="#fff"/><ellipse cx="70" cy="34" rx="22" ry="16" fill="#fff"/><ellipse cx="88" cy="44" rx="18" ry="12" fill="#fff"/><rect x="30" y="38" width="70" height="18" rx="9" fill="#fff"/>','0 0 120 64');},
  moon(){ return svgWrap('<path d="M78 12 A46 46 0 1 0 78 108 A38 38 0 1 1 78 12 Z" fill="#FFE9A8" stroke="#D99E1B" stroke-width="4"/><circle cx="52" cy="46" r="6" fill="#D99E1B" opacity=".35"/><circle cx="44" cy="72" r="8" fill="#D99E1B" opacity=".3"/><circle cx="62" cy="88" r="4" fill="#D99E1B" opacity=".3"/>');},
  hills(){ return '<svg viewBox="0 0 800 200" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M0 90 Q200 20 420 80 Q620 130 800 60 L800 200 L0 200 Z" fill="#8FD45F"/><path d="M0 140 Q240 80 500 130 Q680 165 800 120 L800 200 L0 200 Z" fill="#6BCB3D"/><circle cx="120" cy="150" r="7" fill="#FF70A6"/><circle cx="160" cy="165" r="6" fill="#FFC53D"/><circle cx="640" cy="150" r="7" fill="#FF9F1C"/><circle cx="690" cy="168" r="6" fill="#FF70A6"/></svg>'; }
};
Object.assign(ART, {
  rabbit(){ return svgWrap(
    '<ellipse cx="44" cy="26" rx="10" ry="24" fill="#FFF8F0" '+ST+' transform="rotate(-12 44 26)"/>'+
    '<ellipse cx="76" cy="26" rx="10" ry="24" fill="#FFF8F0" '+ST+' transform="rotate(12 76 26)"/>'+
    '<ellipse cx="44" cy="28" rx="4.5" ry="15" fill="#FFB3C1" transform="rotate(-12 44 28)"/>'+
    '<ellipse cx="76" cy="28" rx="4.5" ry="15" fill="#FFB3C1" transform="rotate(12 76 28)"/>'+
    '<circle cx="60" cy="70" r="38" fill="#FFF8F0" '+ST+'/>'+
    '<circle cx="47" cy="64" r="5" fill="'+INK+'"/><circle cx="73" cy="64" r="5" fill="'+INK+'"/>'+
    '<circle cx="49" cy="62" r="1.6" fill="#fff"/><circle cx="75" cy="62" r="1.6" fill="#fff"/>'+
    '<path d="M56 74 L64 74 L60 79 Z" fill="#FF70A6" '+ST+' stroke-width="3"/>'+
    '<path d="M60 79 Q60 86 53 86 M60 79 Q60 86 67 86" fill="none" '+ST+' stroke-width="3.5"/>'+
    '<ellipse cx="38" cy="76" rx="6" ry="4" fill="#FF70A6" opacity=".5"/><ellipse cx="82" cy="76" rx="6" ry="4" fill="#FF70A6" opacity=".5"/>'
  );},
  carrot(){ return svgWrap(
    '<path d="M60 108 Q40 60 46 40 L74 40 Q80 60 60 108 Z" fill="#FF9F1C" '+ST+'/>'+
    '<path d="M50 56 L66 56 M52 72 L64 72 M55 88 L62 88" stroke="#D97F06" stroke-width="3.5" stroke-linecap="round"/>'+
    '<path d="M52 40 Q44 20 34 16 M60 40 Q60 16 60 10 M68 40 Q76 20 86 16" fill="none" stroke="#4E9C28" stroke-width="7" stroke-linecap="round"/>'
  );},
  tree(){ return svgWrap(
    '<rect x="52" y="70" width="16" height="42" rx="6" fill="#B07B4F" '+ST+'/>'+
    '<circle cx="40" cy="52" r="24" fill="#6BCB3D" '+ST+'/><circle cx="80" cy="52" r="24" fill="#6BCB3D" '+ST+'/>'+
    '<circle cx="60" cy="34" r="26" fill="#8FD45F" '+ST+'/>'+
    '<circle cx="48" cy="44" r="5" fill="#FF6B6B"/><circle cx="72" cy="50" r="5" fill="#FF6B6B"/><circle cx="60" cy="26" r="5" fill="#FF6B6B"/>'
  );},
  goose(){ return svgWrap(
    '<ellipse cx="62" cy="86" rx="34" ry="22" fill="#FFF8F0" '+ST+'/>'+
    '<path d="M40 82 Q28 70 30 46 Q31 30 44 28" fill="none" stroke="'+INK+'" stroke-width="17" stroke-linecap="round"/>'+
    '<path d="M40 82 Q28 70 30 46 Q31 30 44 28" fill="none" stroke="#FFF8F0" stroke-width="11" stroke-linecap="round"/>'+
    '<circle cx="46" cy="28" r="13" fill="#FFF8F0" '+ST+'/>'+
    '<path d="M34 28 L20 32 L34 36 Z" fill="#FF9F1C" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="46" cy="25" r="3.5" fill="'+INK+'"/>'+
    '<path d="M70 78 Q84 74 88 86 Q76 92 66 88 Z" fill="#F3E7D3" '+ST+' stroke-width="3.5"/>'+
    '<path d="M52 104 L48 114 M68 104 L70 114" stroke="#FF9F1C" stroke-width="5" stroke-linecap="round"/>'
  );},
  bridge(){ return svgWrap(
    '<path d="M10 90 Q60 40 110 90" fill="none" stroke="#B07B4F" stroke-width="14" stroke-linecap="round"/>'+
    '<path d="M10 90 Q60 40 110 90" fill="none" stroke="'+INK+'" stroke-width="18" stroke-linecap="round" opacity=".0"/>'+
    '<path d="M24 78 L24 96 M44 64 L44 96 M60 58 L60 96 M76 64 L76 96 M96 78 L96 96" stroke="#8A5A33" stroke-width="6" stroke-linecap="round"/>'+
    '<path d="M8 96 L112 96" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'
  );},
  boat(){ return svgWrap(
    '<path d="M14 82 L106 82 L92 102 L28 102 Z" fill="#B07B4F" '+ST+'/>'+
    '<path d="M60 82 L60 20" fill="none" '+ST+' stroke-width="6"/>'+
    '<path d="M56 26 Q30 50 52 78 L56 78 Z" fill="#FFF8F0" '+ST+' stroke-width="4"/>'+
    '<path d="M64 26 Q90 50 68 78 L64 78 Z" fill="#FF6B6B" '+ST+' stroke-width="4"/>'+
    '<path d="M60 12 L80 19 L60 26 Z" fill="#FFC53D" '+ST+' stroke-width="3.5"/>'
  );},
  bed(){ return svgWrap(
    '<rect x="16" y="60" width="88" height="34" rx="10" fill="#B07B4F" '+ST+'/>'+
    '<rect x="20" y="46" width="30" height="20" rx="8" fill="#FFF8F0" '+ST+' stroke-width="4"/>'+
    '<rect x="46" y="52" width="56" height="26" rx="9" fill="#4CC9F0" '+ST+' stroke-width="4"/>'+
    '<path d="M16 94 L16 108 M104 94 L104 108" stroke="'+INK+'" stroke-width="6" stroke-linecap="round"/>'
  );},
  farmer(){ return svgWrap(
    '<path d="M30 34 Q60 8 90 34 L96 40 L24 40 Z" fill="#FFC53D" '+ST+'/>'+
    '<circle cx="60" cy="52" r="16" fill="#FFD9B3" '+ST+'/>'+
    '<circle cx="54" cy="50" r="2.6" fill="'+INK+'"/><circle cx="66" cy="50" r="2.6" fill="'+INK+'"/>'+
    '<path d="M55 58 Q60 62 65 58" fill="none" '+ST+' stroke-width="3"/>'+
    '<path d="M44 68 L76 68 L82 104 L38 104 Z" fill="#4361EE" '+ST+'/>'+
    '<path d="M82 74 L104 60" stroke="#B07B4F" stroke-width="6" stroke-linecap="round"/>'+
    '<path d="M104 60 L112 74" stroke="#8A8A8A" stroke-width="6" stroke-linecap="round"/>'
  );},
  tiger(){ return svgWrap(
    '<circle cx="34" cy="30" r="11" fill="#FF9F1C" '+ST+'/><circle cx="86" cy="30" r="11" fill="#FF9F1C" '+ST+'/>'+
    '<circle cx="60" cy="66" r="40" fill="#FF9F1C" '+ST+'/>'+
    '<path d="M60 28 L60 40 M40 34 L46 44 M80 34 L74 44 M24 60 L36 62 M96 60 L84 62 M26 80 L38 78 M94 80 L82 78" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'+
    '<ellipse cx="60" cy="80" rx="18" ry="13" fill="#FFF3E0"/>'+
    '<circle cx="47" cy="60" r="5" fill="'+INK+'"/><circle cx="73" cy="60" r="5" fill="'+INK+'"/>'+
    '<circle cx="49" cy="58" r="1.6" fill="#fff"/><circle cx="75" cy="58" r="1.6" fill="#fff"/>'+
    '<path d="M55 74 L65 74 L60 80 Z" fill="#FF70A6" '+ST+' stroke-width="3"/>'+
    '<path d="M60 80 Q60 87 53 87 M60 80 Q60 87 67 87" fill="none" '+ST+' stroke-width="3.5"/>'
  );},
  bone(){ return svgWrap(
    '<g transform="rotate(-35 60 60)">'+
    '<rect x="34" y="50" width="52" height="20" rx="9" fill="#FFF3D9" '+ST+'/>'+
    '<circle cx="34" cy="50" r="12" fill="#FFF3D9" '+ST+'/><circle cx="34" cy="70" r="12" fill="#FFF3D9" '+ST+'/>'+
    '<circle cx="86" cy="50" r="12" fill="#FFF3D9" '+ST+'/><circle cx="86" cy="70" r="12" fill="#FFF3D9" '+ST+'/>'+
    '</g>'
  );},
  honey(){ return svgWrap(
    '<rect x="30" y="42" width="60" height="64" rx="16" fill="#FFC53D" '+ST+'/>'+
    '<rect x="36" y="34" width="48" height="12" rx="6" fill="#B07B4F" '+ST+'/>'+
    '<path d="M24 54 Q60 62 96 54" fill="none" stroke="'+INK+'" stroke-width="4"/>'+
    '<path d="M50 72 Q60 64 70 72 Q70 84 60 88 Q50 84 50 72 Z" fill="#FFF3D9" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="60" cy="76" r="3" fill="#FF9F1C"/>'+
    '<path d="M72 96 Q74 104 70 108" fill="none" stroke="#FF9F1C" stroke-width="5" stroke-linecap="round"/>'
  );},
  bread(){ return svgWrap(
    '<path d="M22 70 Q20 38 50 34 Q60 26 70 34 Q100 38 98 70 Q100 96 60 100 Q20 96 22 70 Z" fill="#E8B872" '+ST+'/>'+
    '<path d="M42 46 Q38 54 40 62 M60 42 Q56 52 58 62 M78 46 Q74 54 76 62" fill="none" stroke="#C98E4A" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M30 80 Q60 88 90 80" fill="none" stroke="#C98E4A" stroke-width="4" stroke-linecap="round"/>'
  );},
  tooth(){ return svgWrap(
    '<path d="M36 26 Q60 18 84 26 Q92 60 78 86 Q72 100 66 88 L62 74 Q60 70 58 74 L54 88 Q48 100 42 86 Q28 60 36 26 Z" fill="#FFF8F0" '+ST+'/>'+
    '<path d="M50 40 Q48 56 54 70 M70 40 Q72 56 66 70" fill="none" stroke="#CDE7F5" stroke-width="5" stroke-linecap="round"/>'
  );},
  grass(){ return svgWrap(
    '<ellipse cx="60" cy="106" rx="42" ry="8" fill="#B07B4F" opacity=".22"/>'+
    '<path d="M26 102 Q20 76 28 56" fill="none" stroke="#4E9C28" stroke-width="9" stroke-linecap="round"/>'+
    '<path d="M40 104 Q38 72 48 44" fill="none" stroke="#6BCB3D" stroke-width="9" stroke-linecap="round"/>'+
    '<path d="M60 106 Q56 64 60 34" fill="none" stroke="#4E9C28" stroke-width="9" stroke-linecap="round"/>'+
    '<path d="M80 104 Q84 70 74 44" fill="none" stroke="#6BCB3D" stroke-width="9" stroke-linecap="round"/>'+
    '<path d="M95 102 Q100 78 92 58" fill="none" stroke="#4E9C28" stroke-width="9" stroke-linecap="round"/>'
  );},
  // 小虾：橘红、身子弯成一节、长触须、尾巴像小扇子——之前「小虾」一直用粉色蚯蚓的图
  shrimp(){ return svgWrap(
    '<path d="M30 44 L12 30 L14 54 Z" fill="#FF7B54" '+ST+' stroke-width="4"/>'+
    '<path d="M30 44 Q22 82 52 94 Q82 104 100 84" fill="none" stroke="'+INK+'" stroke-width="30" stroke-linecap="round"/>'+
    '<path d="M30 44 Q22 82 52 94 Q82 104 100 84" fill="none" stroke="#FF9F6B" stroke-width="23" stroke-linecap="round"/>'+
    '<path d="M40 62 Q56 66 66 78" fill="none" stroke="#FF7B54" stroke-width="4" stroke-linecap="round" opacity=".85"/>'+
    '<path d="M66 96 L62 110 M78 94 L76 108 M90 88 L90 102" stroke="#FF7B54" stroke-width="5" stroke-linecap="round"/>'+
    '<circle cx="100" cy="82" r="15" fill="#FF9F6B" '+ST+' stroke-width="4"/>'+
    '<path d="M110 72 Q120 58 116 44" fill="none" stroke="'+INK+'" stroke-width="3.5" stroke-linecap="round"/>'+
    '<path d="M113 80 Q126 72 126 58" fill="none" stroke="'+INK+'" stroke-width="3.5" stroke-linecap="round"/>'+
    '<circle cx="104" cy="77" r="3.4" fill="'+INK+'"/><circle cx="105" cy="75.5" r="1.2" fill="#fff"/>'
  );},
  worm(){ return svgWrap(
    '<path d="M20 86 Q32 64 48 76 Q64 88 80 68 Q92 52 102 60" fill="none" stroke="#FF70A6" stroke-width="16" stroke-linecap="round"/>'+
    '<path d="M20 86 Q32 64 48 76 Q64 88 80 68 Q92 52 102 60" fill="none" stroke="'+INK+'" stroke-width="22" stroke-linecap="round" opacity=".14"/>'+
    '<circle cx="104" cy="60" r="13" fill="#FF70A6" '+ST+' stroke-width="3"/>'+
    '<circle cx="108" cy="56" r="2.6" fill="'+INK+'"/><circle cx="100" cy="56" r="2.6" fill="'+INK+'"/>'+
    '<path d="M106 66 Q110 70 113 66" fill="none" stroke="'+INK+'" stroke-width="2.5" stroke-linecap="round"/>'
  );},
  peach(){ return svgWrap(
    '<path d="M60 40 Q84 32 94 54 Q102 78 82 94 Q70 104 60 96 Q50 104 38 94 Q18 78 26 54 Q36 32 60 40 Z" fill="#FF9EB5" '+ST+'/>'+
    '<path d="M60 42 Q54 68 60 94" fill="none" stroke="#E86F8B" stroke-width="4" stroke-linecap="round"/>'+
    '<circle cx="42" cy="60" r="10" fill="#FFC2D1" opacity=".75"/>'+
    '<path d="M60 40 Q58 26 66 18" fill="none" stroke="#8A5A33" stroke-width="6" stroke-linecap="round"/>'+
    '<path d="M68 24 Q86 12 96 22 Q84 34 70 30 Z" fill="#8FD45F" '+ST+' stroke-width="3.5"/>'
  );},
  corn(){ return svgWrap(
    '<path d="M34 74 Q12 84 14 108 Q36 102 48 86 Z" fill="#6BCB3D" '+ST+' stroke-width="4"/>'+
    '<path d="M86 74 Q108 84 106 108 Q84 102 72 86 Z" fill="#6BCB3D" '+ST+' stroke-width="4"/>'+
    '<path d="M60 14 Q84 20 86 58 Q88 94 60 106 Q32 94 34 58 Q36 20 60 14 Z" fill="#FFD84D" '+ST+'/>'+
    '<path d="M46 28 Q44 66 48 98 M60 20 V104 M74 28 Q76 66 72 98" fill="none" stroke="#E0A428" stroke-width="4"/>'+
    '<path d="M36 40 Q60 34 84 40 M35 58 Q60 52 85 58 M36 76 Q60 70 84 76 M40 92 Q60 87 80 92" fill="none" stroke="#E0A428" stroke-width="4"/>'+
    '<path d="M56 14 Q52 4 44 5 M64 14 Q68 4 76 6" fill="none" stroke="#7CB342" stroke-width="5" stroke-linecap="round"/>'
  );},
  pumpkin(){ return svgWrap(
    '<ellipse cx="60" cy="74" rx="44" ry="32" fill="#FF9F1C" '+ST+'/>'+
    '<path d="M40 46 Q30 74 40 102 M60 42 V106 M80 46 Q90 74 80 102" fill="none" stroke="#DE7B08" stroke-width="5"/>'+
    '<path d="M26 62 Q18 74 26 88" fill="none" stroke="#DE7B08" stroke-width="4"/>'+
    '<path d="M94 62 Q102 74 94 88" fill="none" stroke="#DE7B08" stroke-width="4"/>'+
    '<path d="M60 42 Q56 26 66 18" fill="none" stroke="#4E9C28" stroke-width="8" stroke-linecap="round"/>'+
    '<path d="M68 24 Q86 12 96 22 Q84 34 70 30 Z" fill="#8FD45F" '+ST+' stroke-width="3.5"/>'
  );},
  bird(){ return svgWrap(
    '<circle cx="58" cy="64" r="30" fill="#FF7B54" '+ST+'/>'+
    '<path d="M40 62 Q36 78 52 82 Q58 70 52 58 Z" fill="#E05A33" '+ST+' stroke-width="4"/>'+
    '<path d="M56 36 Q50 20 62 24" fill="none" '+ST+' stroke-width="4"/>'+
    '<path d="M66 34 Q64 20 74 26" fill="none" '+ST+' stroke-width="4"/>'+
    '<path d="M24 70 L10 62 M24 70 L10 74" fill="none" '+ST+' stroke-width="4"/>'+
    '<path d="M88 58 L106 64 L88 70 Z" fill="#FFC53D" '+ST+' stroke-width="4"/>'+
    '<circle cx="74" cy="54" r="5" fill="'+INK+'"/><circle cx="76" cy="52" r="1.7" fill="#fff"/>'+
    '<path d="M48 94 L48 106 M66 94 L66 106" fill="none" '+ST+' stroke-width="4"/>'
  );},
  crow(){ return svgWrap(
    '<path d="M32 72 L10 66 M32 78 L8 84" fill="none" '+ST+' stroke-width="6" stroke-linecap="round"/>'+
    '<circle cx="60" cy="64" r="30" fill="#4C4C58" '+ST+'/>'+
    '<path d="M50 54 Q38 70 50 84 Q62 76 58 56 Z" fill="#3A3A45" '+ST+' stroke-width="4"/>'+
    '<path d="M86 56 L108 62 L86 70 Z" fill="#FFC53D" '+ST+' stroke-width="4"/>'+
    '<circle cx="74" cy="54" r="6" fill="#FFF8F0" stroke="none"/><circle cx="75" cy="54" r="3" fill="'+INK+'"/>'+
    '<path d="M52 94 L52 106 M68 94 L68 106" fill="none" '+ST+' stroke-width="4"/>'+
    '<path d="M64 36 Q60 24 70 27" fill="none" '+ST+' stroke-width="4"/>'
  );}
});
/* ============ 诗词里点了名字的东西：按正文画，不再拿泛用图形顶替 ============ */
// 一圈圆花瓣围着花心，梅花／桃花／海棠都用它，靠颜色和枝干区分
function petalRing(x, y, r, fill, core){
  let out = '';
  for(let i = 0; i < 5; i++){
    const a = (i / 5 * 360 - 90) * Math.PI / 180;
    out += '<circle cx="' + (x + r * Math.cos(a)).toFixed(1) + '" cy="' + (y + r * Math.sin(a)).toFixed(1) +
           '" r="' + (r * 0.86).toFixed(1) + '" fill="' + fill + '" ' + ST + ' stroke-width="3"/>';
  }
  return out + '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.5).toFixed(1) + '" fill="' + core + '"/>';
}
Object.assign(ART, {
  lotus(){ return svgWrap(   // 荷花：尖花瓣围着莲蓬，脚边一片盾圆的荷叶
    '<path d="M104 96 L88 84 A23 23 0 1 1 106 78 Z" fill="#4E9C28" '+ST+' stroke-width="4"/>'+
    '<path d="M60 110 V64" fill="none" stroke="#4E9C28" stroke-width="7" stroke-linecap="round"/>'+
    [-62,-31,0,31,62].map(a=>'<path d="M60 66 Q45 44 52 20 Q60 8 68 20 Q75 44 60 66 Z" fill="#FF9EB5" '+ST+' stroke-width="4" transform="rotate('+a+' 60 66)"/>').join('')+
    '<path d="M52 34 Q60 28 68 34" fill="none" stroke="#E86F8B" stroke-width="3.5" stroke-linecap="round"/>'+
    '<ellipse cx="60" cy="58" rx="14" ry="9" fill="#FFC53D" '+ST+' stroke-width="4"/>'+
    '<circle cx="54" cy="57" r="2.4" fill="#4E9C28"/><circle cx="61" cy="60" r="2.4" fill="#4E9C28"/><circle cx="66" cy="56" r="2.4" fill="#4E9C28"/>'
  );},
  willow(){ return svgWrap(   // 柳树：云状树冠，柳条从冠底一条条垂下来
    '<path d="M58 110 Q52 88 58 66" fill="none" stroke="#8A5A33" stroke-width="13" stroke-linecap="round"/>'+
    '<path d="M20 46 Q22 26 42 24 Q52 12 70 18 Q88 12 96 30 Q110 38 100 52 Q86 64 60 62 Q34 62 22 54 Z" fill="#8FD45F" '+ST+'/>'+
    '<path d="M34 36 Q46 28 60 32 M66 26 Q80 24 88 34" fill="none" stroke="#6BCB3D" stroke-width="5" stroke-linecap="round"/>'+
    [26,40,56,72,86,98].map((x,i)=>'<path d="M'+x+' 58 Q'+(x-6)+' 84 '+(x-3)+' 108" fill="none" stroke="#4E9C28" stroke-width="4.5" stroke-linecap="round"/>').join('')+
    [26,40,56,72,86,98].map((x,i)=>'<path d="M'+(x-5)+' '+(74+(i%3)*11)+' q7 -5 12 0" fill="none" stroke="#6BCB3D" stroke-width="4" stroke-linecap="round"/>').join('')
  );},
  plum(){ return svgWrap(   // 梅花：五瓣小花直接贴在黑枝上，枝头还有花苞
    '<path d="M12 106 Q46 90 64 56 Q74 36 100 24" fill="none" stroke="#7A4E2C" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M52 78 Q66 68 78 70" fill="none" stroke="#7A4E2C" stroke-width="6" stroke-linecap="round"/>'+
    [[64,52],[90,30],[38,80]].map(([x,y])=>petalRing(x,y,10,'#FF6B6B','#FFC53D')).join('')+
    '<circle cx="76" cy="66" r="6" fill="#FF6B6B" '+ST+' stroke-width="3"/>'+
    '<circle cx="24" cy="94" r="5" fill="#FF6B6B" '+ST+' stroke-width="3"/>'
  );},
  chrys(){ return svgWrap(   // 菊花：一层层细长花瓣向外翻，中间一点深色花心
    '<path d="M60 110 V76" fill="none" stroke="#4E9C28" stroke-width="7" stroke-linecap="round"/>'+
    '<ellipse cx="40" cy="94" rx="13" ry="6" fill="#6BCB3D" '+ST+' stroke-width="3.5" transform="rotate(-26 40 94)"/>'+
    Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;
      return '<path d="M60 48 Q'+(60+20*Math.cos(a)).toFixed(1)+' '+(48+20*Math.sin(a)).toFixed(1)+' '+(60+34*Math.cos(a)).toFixed(1)+' '+(48+34*Math.sin(a)).toFixed(1)+'" fill="none" stroke="#FF9F1C" stroke-width="7" stroke-linecap="round"/>';}).join('')+
    Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2+.3;
      return '<path d="M60 48 Q'+(60+12*Math.cos(a)).toFixed(1)+' '+(48+12*Math.sin(a)).toFixed(1)+' '+(60+22*Math.cos(a)).toFixed(1)+' '+(48+22*Math.sin(a)).toFixed(1)+'" fill="none" stroke="#FFC53D" stroke-width="6" stroke-linecap="round"/>';}).join('')+
    '<circle cx="60" cy="48" r="8" fill="#E8A2B8" '+ST+' stroke-width="3"/>'
  );},
  peachblossom(){ return svgWrap(   // 桃花／杏花：一簇簇浅粉贴在枝上，跟「桃子」那张分开
    '<path d="M14 102 Q44 80 60 48 Q70 26 98 16" fill="none" stroke="#8A5A33" stroke-width="9" stroke-linecap="round"/>'+
    '<path d="M46 70 Q60 64 72 68" fill="none" stroke="#8A5A33" stroke-width="6" stroke-linecap="round"/>'+
    [[58,50],[84,28],[34,82],[70,68]].map(([x,y])=>petalRing(x,y,10,'#FFB3C6','#FF70A6')).join('')+
    '<circle cx="26" cy="94" r="6" fill="#FFB3C6" '+ST+' stroke-width="3"/>'
  );},
  maple(){ return svgWrap(   // 枫叶：五个裂片，裂片之间有凹口
    '<path d="M60 108 V80" fill="none" stroke="#8A5A33" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M60 12 L68 32 Q76 26 88 20 L82 40 Q92 38 106 44 L86 56 Q96 64 100 78 L74 68 Q66 74 62 90 L58 90 Q54 74 46 68 L20 78 Q24 64 34 56 L14 44 Q28 38 38 40 L32 20 Q44 26 52 32 Z" fill="#FF6B6B" '+ST+'/>'+
    '<path d="M60 82 V42 M60 58 L42 42 M60 58 L78 42" fill="none" stroke="#C74B4B" stroke-width="3.5" stroke-linecap="round"/>'
  );},
  pine(){ return svgWrap(   // 松树：三层塔形针叶，跟圆冠的阔叶树分开画
    '<rect x="53" y="84" width="14" height="26" rx="5" fill="#8A5A33" '+ST+' stroke-width="4"/>'+
    '<path d="M60 58 L92 92 L28 92 Z" fill="#4E9C28" '+ST+'/>'+
    '<path d="M60 36 L86 68 L34 68 Z" fill="#6BCB3D" '+ST+'/>'+
    '<path d="M60 14 L80 44 L40 44 Z" fill="#8FD45F" '+ST+'/>'+
    '<path d="M46 84 L54 78 M74 84 L66 78" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>'
  );},
  waterfall(){ return svgWrap(   // 瀑布：白水从两崖中间挂下来，底下溅起水花
    '<path d="M4 30 Q22 14 44 24 L46 104 L4 104 Z" fill="#B07B4F" '+ST+'/>'+
    '<path d="M116 30 Q98 14 76 24 L74 104 L116 104 Z" fill="#B07B4F" '+ST+'/>'+
    '<path d="M44 20 H76 L82 94 Q60 106 38 94 Z" fill="#E7F7FF" '+ST+' stroke-width="4"/>'+
    '<path d="M52 26 V90 M60 22 V96 M68 26 V90" stroke="#8FD3FF" stroke-width="4" stroke-linecap="round"/>'+
    '<ellipse cx="60" cy="106" rx="34" ry="10" fill="#BDE7FF" '+ST+' stroke-width="4"/>'+
    '<circle cx="34" cy="92" r="4" fill="#fff"/><circle cx="86" cy="92" r="4" fill="#fff"/><circle cx="60" cy="98" r="3.5" fill="#fff"/>'
  );},
  tower(){ return svgWrap(   // 楼阁／寺庙：两层翘檐，诗里的「危楼」「寺」「楼」都是它
    '<rect x="34" y="70" width="52" height="36" rx="4" fill="#FFE0A3" '+ST+'/>'+
    '<path d="M12 70 Q60 52 108 70 L98 78 Q60 64 22 78 Z" fill="#FF6B6B" '+ST+' stroke-width="4"/>'+
    '<rect x="44" y="38" width="32" height="20" rx="4" fill="#FFE0A3" '+ST+'/>'+
    '<path d="M26 38 Q60 24 94 38 L86 45 Q60 35 34 45 Z" fill="#FF6B6B" '+ST+' stroke-width="4"/>'+
    '<path d="M60 16 V26" stroke="#8A5A33" stroke-width="5" stroke-linecap="round"/>'+
    '<rect x="53" y="86" width="14" height="20" rx="4" fill="#B07B4F" '+ST+' stroke-width="4"/>'+
    '<path d="M10 106 H110" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'
  );},
  sword(){ return svgWrap(   // 剑：冷白的剑身加护手、剑柄，「霜刃未曾试」就是它
    '<path d="M60 8 L74 30 V78 H46 V30 Z" fill="#DFF6FF" '+ST+' stroke-width="4"/>'+
    '<path d="M60 20 V76" stroke="#8FD3FF" stroke-width="4" stroke-linecap="round"/>'+
    '<rect x="32" y="76" width="56" height="13" rx="6" fill="#FFC53D" '+ST+' stroke-width="4"/>'+
    '<rect x="50" y="89" width="20" height="20" rx="6" fill="#B07B4F" '+ST+' stroke-width="4"/>'+
    '<circle cx="60" cy="113" r="7" fill="#FF9F1C" '+ST+' stroke-width="4"/>'+
    '<path d="M36 84 Q22 96 26 112 M36 84 Q16 92 14 106" fill="none" stroke="#FF6B6B" stroke-width="4" stroke-linecap="round"/>'
  );},
  snow(){ return svgWrap(   // 积雪：厚厚一道雪堆，上面飘着三片雪花
    '<path d="M4 106 Q22 62 48 82 Q64 52 88 74 Q104 64 116 106 Z" fill="#FFF8F0" '+ST+'/>'+
    '<path d="M18 96 Q34 84 50 94" fill="none" stroke="#DCEBFF" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M4 106 H116" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'+
    [[30,26],[62,16],[94,30]].map(([x,y])=>'<path d="M'+x+' '+(y-11)+' V'+(y+11)+' M'+(x-9.5)+' '+(y-5.5)+' L'+(x+9.5)+' '+(y+5.5)+' M'+(x-9.5)+' '+(y+5.5)+' L'+(x+9.5)+' '+(y-5.5)+'" stroke="#8FD3FF" stroke-width="4" stroke-linecap="round"/>').join('')
  );},
  lantern(){ return svgWrap(   // 灯笼：红身子、黄上下盖、底下坠穗
    '<path d="M60 10 V24" stroke="#8A5A33" stroke-width="5" stroke-linecap="round"/>'+
    '<rect x="44" y="22" width="32" height="10" rx="4" fill="#FFC53D" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="60" cy="60" rx="34" ry="29" fill="#FF6B6B" '+ST+'/>'+
    '<path d="M38 40 Q33 60 38 80 M60 32 V88 M82 40 Q87 60 82 80" fill="none" stroke="#E85A5A" stroke-width="4" stroke-linecap="round"/>'+
    '<ellipse cx="60" cy="60" rx="12" ry="16" fill="#FFB703" opacity=".5"/>'+
    '<rect x="44" y="86" width="32" height="9" rx="4" fill="#FFC53D" '+ST+' stroke-width="4"/>'+
    '<path d="M54 95 V112 M60 95 V116 M66 95 V112" stroke="#FF9F1C" stroke-width="4" stroke-linecap="round"/>'
  );},
  oriole(){ return svgWrap(   // 黄莺：一身黄，跟橘红色那张「小鸟」分开
    '<path d="M26 72 L6 60 L14 82 Z" fill="#D99E1B" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="56" cy="64" rx="32" ry="26" fill="#FFC53D" '+ST+'/>'+
    '<path d="M44 56 Q34 76 52 84 Q62 70 56 52 Z" fill="#D99E1B" '+ST+' stroke-width="4"/>'+
    '<circle cx="78" cy="42" r="18" fill="#FFD86B" '+ST+'/>'+
    '<path d="M80 26 Q76 16 84 18" fill="none" '+ST+' stroke-width="4"/>'+
    '<circle cx="84" cy="38" r="4.5" fill="'+INK+'"/><circle cx="85.5" cy="36.5" r="1.6" fill="#fff"/>'+
    '<path d="M94 42 L112 48 L94 54 Z" fill="#FF9F1C" '+ST+' stroke-width="4"/>'+
    '<path d="M50 88 V104 M66 88 V104" stroke="'+INK+'" stroke-width="4" stroke-linecap="round"/>'
  );},
  swallow(){ return svgWrap(   // 燕子：侧着飞，镰刀翅往后掠，尾巴开成两叉
    '<path d="M40 62 Q22 82 10 100" fill="none" stroke="#3A47A0" stroke-width="8" stroke-linecap="round"/>'+
    '<path d="M40 62 Q34 86 30 106" fill="none" stroke="#3A47A0" stroke-width="8" stroke-linecap="round"/>'+
    '<ellipse cx="58" cy="56" rx="28" ry="15" fill="#4C63C4" '+ST+' stroke-width="4" transform="rotate(-16 58 56)"/>'+
    '<ellipse cx="56" cy="64" rx="18" ry="8" fill="#FFF8F0" '+ST+' stroke-width="3" transform="rotate(-14 56 64)"/>'+
    '<path d="M50 46 Q34 22 12 14 Q22 42 42 58 Z" fill="#3A47A0" '+ST+' stroke-width="4"/>'+
    '<circle cx="82" cy="40" r="12" fill="#4C63C4" '+ST+' stroke-width="4"/>'+
    '<path d="M84 32 Q90 28 94 34 Q90 40 84 38 Z" fill="#FFF8F0"/>'+
    '<path d="M92 44 L104 48 L92 52 Z" fill="#FF6B6B" '+ST+' stroke-width="3"/>'+
    '<path d="M94 36 L106 39 L94 42 Z" fill="#FFC53D" '+ST+' stroke-width="3"/>'+
    '<circle cx="86" cy="38" r="2.8" fill="'+INK+'"/>'
  );},
  crane(){ return svgWrap(   // 白鹭／鹤：长脖子长腿，站在水边
    '<path d="M26 102 Q60 94 100 102" fill="none" stroke="#8FD3FF" stroke-width="5" stroke-linecap="round"/>'+
    '<ellipse cx="44" cy="78" rx="28" ry="18" fill="#FFF8F0" '+ST+'/>'+
    '<path d="M62 68 Q56 44 74 34 Q86 28 86 14 L98 18 Q96 38 78 50 Q68 58 72 72 Z" fill="#FFF8F0" '+ST+' stroke-width="4"/>'+
    '<circle cx="90" cy="16" r="9" fill="#FFF8F0" '+ST+' stroke-width="4"/>'+
    '<path d="M98 16 L118 22 L98 25 Z" fill="#FFC53D" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="92" cy="13" r="3" fill="'+INK+'"/>'+
    '<path d="M28 72 Q12 64 8 74 Q18 86 32 82 Z" fill="#D8D2C4" '+ST+' stroke-width="3.5"/>'+
    '<path d="M40 94 V112 M54 94 V112" stroke="'+INK+'" stroke-width="4" stroke-linecap="round"/>'
  );},
  cicada(){ return svgWrap(   // 蝉：两片长翅膀叠在背上，趴在一根细枝上
    '<path d="M6 110 Q40 100 78 104" fill="none" stroke="#8A5A33" stroke-width="9" stroke-linecap="round"/>'+
    '<ellipse cx="52" cy="66" rx="21" ry="32" fill="#6B5B4A" '+ST+' stroke-width="4" transform="rotate(-12 52 66)"/>'+
    '<path d="M44 54 H64 M42 68 H62 M44 82 H60" stroke="#4A3B32" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M50 34 Q84 40 96 76 Q66 80 48 62 Z" fill="#DFF6FF" '+ST+' stroke-width="3.5"/>'+
    '<path d="M46 36 Q16 44 8 80 Q38 82 50 62 Z" fill="#EAF8FF" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="50" cy="26" r="15" fill="#4E4638" '+ST+' stroke-width="4"/>'+
    '<circle cx="40" cy="23" r="5.5" fill="#2B2A2E"/><circle cx="60" cy="23" r="5.5" fill="#2B2A2E"/>'+
    '<path d="M36 14 Q32 8 26 6 M64 14 Q68 8 74 6" fill="none" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>'
  );},
  bee(){ return svgWrap(   // 蜜蜂：黄黑一道道的，两片透明翅膀
    '<ellipse cx="58" cy="70" rx="30" ry="22" fill="#FFC53D" '+ST+'/>'+
    '<path d="M36 54 Q34 70 38 88 M52 50 Q50 70 54 92 M68 50 Q68 70 70 90" fill="none" stroke="'+INK+'" stroke-width="7"/>'+
    '<circle cx="88" cy="58" r="16" fill="#6B5B4A" '+ST+'/>'+
    '<circle cx="94" cy="54" r="3.6" fill="'+INK+'"/><circle cx="95.5" cy="52.5" r="1.4" fill="#fff"/>'+
    '<path d="M88 44 Q84 28 92 22 M96 44 Q102 30 110 28" fill="none" '+ST+' stroke-width="3.5"/>'+
    '<ellipse cx="46" cy="38" rx="22" ry="13" fill="#DFF6FF" '+ST+' stroke-width="3.5" transform="rotate(-22 46 38)" opacity=".95"/>'+
    '<ellipse cx="70" cy="34" rx="18" ry="11" fill="#EAF8FF" '+ST+' stroke-width="3.5" transform="rotate(16 70 34)" opacity=".95"/>'+
    '<path d="M30 78 L18 88 M34 88 L26 100" stroke="'+INK+'" stroke-width="3.5" stroke-linecap="round"/>'
  );},
  rooster(){ return svgWrap(   // 公鸡：红冠子、白身子、长长的尾巴弓起来
    '<path d="M34 62 Q10 46 8 74 Q18 78 30 72 Q22 88 40 92 Z" fill="#4C4C58" '+ST+'/>'+
    '<ellipse cx="60" cy="70" rx="30" ry="28" fill="#FFF8F0" '+ST+'/>'+
    '<path d="M50 62 Q42 78 56 88 Q66 76 60 58 Z" fill="#E8E2D6" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="82" cy="42" r="17" fill="#FFF8F0" '+ST+'/>'+
    '<path d="M72 28 Q74 14 82 20 Q86 8 94 16 Q100 24 92 30 Z" fill="#FF6B6B" '+ST+' stroke-width="3.5"/>'+
    '<path d="M84 50 Q92 58 86 66 Q78 60 80 50 Z" fill="#FF6B6B" '+ST+' stroke-width="3"/>'+
    '<path d="M96 40 L114 46 L96 52 Z" fill="#FFC53D" '+ST+' stroke-width="4"/>'+
    '<circle cx="88" cy="38" r="4" fill="'+INK+'"/><circle cx="89.5" cy="36.5" r="1.5" fill="#fff"/>'+
    '<path d="M54 96 L50 112 M70 96 L72 112" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M50 112 L44 116 M72 112 L78 116" stroke="'+INK+'" stroke-width="4" stroke-linecap="round"/>'
  );},
  firefly(){ return svgWrap(   // 萤火虫：尾巴上一颗会亮的灯
    '<circle cx="62" cy="72" r="34" fill="#FFE9A8" opacity=".35"/>'+
    '<circle cx="62" cy="72" r="21" fill="#FFC53D" opacity=".55"/>'+
    '<ellipse cx="70" cy="78" rx="16" ry="12" fill="#FFD9B3" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="48" cy="60" rx="14" ry="10" fill="#6B5B4A" '+ST+' stroke-width="4"/>'+
    '<circle cx="44" cy="56" r="3.4" fill="'+INK+'"/>'+
    '<path d="M40 50 Q32 40 24 40 M44 48 Q40 36 32 32" fill="none" '+ST+' stroke-width="3"/>'+
    '<ellipse cx="60" cy="52" rx="18" ry="9" fill="#DFF6FF" '+ST+' stroke-width="3" transform="rotate(-18 60 52)" opacity=".9"/>'+
    '<circle cx="74" cy="80" r="7" fill="#FFF8B0"/>'+
    [[96,34],[104,62],[88,96]].map(([x,y])=>'<path d="M'+x+' '+(y-6)+' V'+(y+6)+' M'+(x-6)+' '+y+' H'+(x+6)+'" stroke="#FFC53D" stroke-width="3.5" stroke-linecap="round"/>').join('')
  );},
  moss(){ return svgWrap(   // 青苔：贴地的一片绿绒，上面冒几簇小叶子
    '<path d="M8 106 Q14 82 40 76 Q70 70 96 84 Q112 92 112 106 Z" fill="#4E9C28" '+ST+'/>'+
    '<path d="M16 96 Q30 84 48 88 Q66 92 80 84 Q96 88 104 98" fill="none" stroke="#8FD45F" stroke-width="5" stroke-linecap="round"/>'+
    [[28,78],[54,72],[80,78]].map(([x,y])=>'<path d="M'+x+' '+y+' Q'+(x-9)+' '+(y-12)+' '+(x-5)+' '+(y-20)+' M'+x+' '+y+' V'+(y-22)+' M'+x+' '+y+' Q'+(x+9)+' '+(y-12)+' '+(x+5)+' '+(y-20)+'" fill="none" stroke="#6BCB3D" stroke-width="4" stroke-linecap="round"/>').join('')+
    '<path d="M8 106 H112" stroke="'+INK+'" stroke-width="4" stroke-linecap="round"/>'
  );},
  orchid(){ return svgWrap(   // 兰花：细长叶子从根上一把散开，一支花箭弯出去开两三朵
    [14,32,50,70,88,106].map((x,i)=>'<path d="M'+(58+(x-58)*.18).toFixed(1)+' 110 Q'+(x*.72+16).toFixed(1)+' 74 '+(x+(i%2?14:-14))+' 30" fill="none" stroke="#4E9C28" stroke-width="7" stroke-linecap="round"/>').join('')+
    '<path d="M64 100 Q80 66 98 46" fill="none" stroke="#6B8E3A" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M98 46 L92 30 M98 46 L110 34 M98 46 L104 56" stroke="#4E9C28" stroke-width="4" stroke-linecap="round"/>'+
    petalRing(96,44,9,'#E8F5D8','#FF9F1C')+
    petalRing(80,64,8,'#DFF0C7','#FF9F1C')+
    '<circle cx="68" cy="82" r="6" fill="#E8F5D8" '+ST+' stroke-width="3"/>'
  );},
  kite(){ return svgWrap(   // 纸鸢：菱形纸面加两条飘带，孩子在下面放
    '<path d="M60 12 L98 54 L60 96 L22 54 Z" fill="#FF70A6" '+ST+'/>'+
    '<path d="M60 12 V96 M22 54 H98" stroke="'+INK+'" stroke-width="4"/>'+
    '<path d="M60 34 L78 54 L60 74 L42 54 Z" fill="#FFC53D" '+ST+' stroke-width="3.5"/>'+
    '<path d="M46 92 Q34 106 40 116 M74 92 Q86 104 80 116" fill="none" stroke="#4CC9F0" stroke-width="5" stroke-linecap="round"/>'+
    '<circle cx="40" cy="116" r="4" fill="#FF9F1C"/><circle cx="80" cy="116" r="4" fill="#FF9F1C"/>'+
    '<path d="M60 96 Q64 108 58 118" fill="none" stroke="#FF9F1C" stroke-width="4" stroke-linecap="round"/>'
  );},
  dragonfly(){ return svgWrap(   // 蜻蜓：细长肚子加四片长翅膀，正是立在尖角上的那个
    '<ellipse cx="52" cy="38" rx="30" ry="9" fill="#DFF6FF" '+ST+' stroke-width="3" transform="rotate(-16 52 38)" opacity=".95"/>'+
    '<ellipse cx="70" cy="34" rx="28" ry="8" fill="#EAF8FF" '+ST+' stroke-width="3" transform="rotate(14 70 34)" opacity=".95"/>'+
    '<ellipse cx="50" cy="52" rx="28" ry="9" fill="#CDEFFF" '+ST+' stroke-width="3" transform="rotate(16 50 52)" opacity=".9"/>'+
    '<ellipse cx="72" cy="54" rx="26" ry="8" fill="#DFF6FF" '+ST+' stroke-width="3" transform="rotate(-14 72 54)" opacity=".9"/>'+
    '<path d="M56 44 Q72 62 88 96" fill="none" stroke="#4C63C4" stroke-width="12" stroke-linecap="round"/>'+
    '<path d="M56 44 Q72 62 88 96" fill="none" stroke="#6B8AE0" stroke-width="6" stroke-linecap="round"/>'+
    '<circle cx="52" cy="38" r="11" fill="#4C63C4" '+ST+' stroke-width="4"/>'+
    '<circle cx="46" cy="34" r="4" fill="#8FD3FF"/><circle cx="58" cy="34" r="4" fill="#8FD3FF"/>'
  );},
  deer(){ return svgWrap(   // 鹿：棕色身子加两只分叉的角
    '<path d="M32 86 L28 110 M50 90 L48 110 M72 88 L76 110 M88 80 L94 104" stroke="'+INK+'" stroke-width="13" stroke-linecap="round"/>'+
    '<path d="M32 86 L28 110 M50 90 L48 110 M72 88 L76 110 M88 80 L94 104" stroke="#D9A566" stroke-width="7" stroke-linecap="round"/>'+
    '<ellipse cx="58" cy="68" rx="34" ry="22" fill="#D9A566" '+ST+'/>'+
    '<path d="M80 56 Q92 46 92 30 Q92 20 84 20 Q74 22 74 34 Q74 46 68 54 Z" fill="#D9A566" '+ST+'/>'+
    '<path d="M80 20 Q76 8 66 6 M80 20 Q84 8 94 6 M70 12 L64 16 M88 12 L94 16" fill="none" stroke="#8A5A33" stroke-width="5" stroke-linecap="round"/>'+
    '<ellipse cx="94" cy="34" rx="11" ry="9" fill="#EFC79A" '+ST+' stroke-width="4"/>'+
    '<circle cx="98" cy="32" r="2.6" fill="'+INK+'"/><circle cx="84" cy="30" r="3.6" fill="'+INK+'"/>'+
    '<path d="M70 14 L62 20" stroke="#EFC79A" stroke-width="5" stroke-linecap="round"/>'+
    '<circle cx="42" cy="62" r="4" fill="#FFF8F0" opacity=".8"/><circle cx="58" cy="72" r="3.4" fill="#FFF8F0" opacity=".8"/>'
  );}
});

const PST = 'stroke="'+INK+'" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';
const PUZZLE_PICS = {
  house:{name:'小房子', art:
    '<rect width="300" height="300" fill="#CDEFFF"/>'+
    '<circle cx="246" cy="52" r="28" fill="#FFC53D" '+PST+'/>'+
    '<path d="M0 218 H300 V300 H0 Z" fill="#8FD45F"/>'+
    '<circle cx="42" cy="248" r="12" fill="#FF70A6"/><circle cx="270" cy="256" r="10" fill="#FFC53D"/>'+
    '<rect x="86" y="124" width="128" height="100" fill="#FFF3D9" '+PST+'/>'+
    '<path d="M68 132 L150 62 L232 132 Z" fill="#FF6B6B" '+PST+'/>'+
    '<rect x="132" y="164" width="40" height="60" fill="#FFC53D" '+PST+'/>'+
    '<rect x="98" y="146" width="26" height="26" fill="#8FD3FF" '+PST+'/>'+
    '<rect x="176" y="146" width="26" height="26" fill="#8FD3FF" '+PST+'/>'+
    '<path d="M30 210 Q34 180 30 160" fill="none" stroke="#4E9C28" stroke-width="7" stroke-linecap="round"/>'},
  car:{name:'小汽车', art:
    '<rect width="300" height="300" fill="#CDEFFF"/>'+
    '<circle cx="52" cy="54" r="26" fill="#FFC53D" '+PST+'/>'+
    '<path d="M0 216 H300 V300 H0 Z" fill="#9A9A9A"/>'+
    '<path d="M0 250 H300" stroke="#FFF" stroke-width="8" stroke-dasharray="26 20"/>'+
    '<path d="M92 138 L120 94 H190 L216 138 Z" fill="#BDE9FB" '+PST+'/>'+
    '<rect x="56" y="136" width="190" height="74" rx="22" fill="#4CC9F0" '+PST+'/>'+
    '<circle cx="104" cy="214" r="26" fill="#4A3B32" '+PST+'/><circle cx="104" cy="214" r="10" fill="#DDD"/>'+
    '<circle cx="204" cy="214" r="26" fill="#4A3B32" '+PST+'/><circle cx="204" cy="214" r="10" fill="#DDD"/>'+
    '<circle cx="226" cy="164" r="8" fill="#FFF3D9"/>'},
  garden:{name:'小花园', art:
    '<rect width="300" height="300" fill="#CDEFFF"/>'+
    '<circle cx="52" cy="50" r="28" fill="#FFC53D" '+PST+'/>'+
    '<path d="M0 214 Q150 190 300 214 V300 H0 Z" fill="#8FD45F"/>'+
    '<path d="M150 236 L150 150" stroke="#4E9C28" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M150 196 Q128 180 118 160 M150 210 Q172 194 182 174" fill="none" stroke="#4E9C28" stroke-width="8" stroke-linecap="round"/>'+
    '<g fill="#FF70A6" '+PST+'><circle cx="150" cy="118" r="22"/><circle cx="122" cy="146" r="22"/><circle cx="178" cy="146" r="22"/><circle cx="132" cy="98" r="20"/><circle cx="168" cy="98" r="20"/></g>'+
    '<circle cx="150" cy="128" r="19" fill="#FFC53D" '+PST+'/>'+
    '<path d="M240 250 Q262 226 284 250" fill="none" stroke="#4E9C28" stroke-width="7"/>'+
    '<circle cx="252" cy="236" r="6" fill="#FF6B6B"/><circle cx="270" cy="230" r="6" fill="#FFF3D9"/>'+
    '<path d="M54 150 Q64 132 80 140 Q86 156 70 162 Q58 160 54 150 Z" fill="#FF9F1C" '+PST+'/>'},
  fish:{name:'小鱼的家', art:
    '<rect width="300" height="300" fill="#A8E4FF"/>'+
    '<path d="M0 250 Q80 230 160 250 T300 250 V300 H0 Z" fill="#F3E1B0"/>'+
    '<path d="M46 290 Q34 236 52 196 M64 292 Q58 252 74 222" fill="none" stroke="#4E9C28" stroke-width="8" stroke-linecap="round"/>'+
    '<path d="M206 288 Q196 240 214 204" fill="none" stroke="#4E9C28" stroke-width="8" stroke-linecap="round"/>'+
    '<g fill="#FFF" opacity=".85"><circle cx="88" cy="90" r="12"/><circle cx="118" cy="62" r="8"/><circle cx="238" cy="106" r="10"/><circle cx="256" cy="70" r="7"/></g>'+
    '<ellipse cx="158" cy="160" rx="66" ry="42" fill="#FF9F1C" '+PST+'/>'+
    '<path d="M222 160 L268 132 L262 160 L268 190 Z" fill="#FFC53D" '+PST+'/>'+
    '<path d="M132 138 Q158 152 132 166" fill="none" stroke="#D97F06" stroke-width="6"/>'+
    '<circle cx="116" cy="148" r="8" fill="'+INK+'"/><circle cx="119" cy="145" r="2.6" fill="#fff"/>'+
    '<path d="M158 118 Q166 134 158 150" fill="none" stroke="#D97F06" stroke-width="5"/>'},
  rocket:{name:'小火箭', art:
    '<rect width="300" height="300" fill="#1B2A5B"/>'+
    '<g fill="#FFF" opacity=".9"><circle cx="44" cy="52" r="4"/><circle cx="252" cy="46" r="5"/><circle cx="76" cy="240" r="3.5"/><circle cx="236" cy="226" r="4"/><circle cx="272" cy="132" r="3"/><circle cx="30" cy="150" r="3"/></g>'+
    '<circle cx="238" cy="64" r="24" fill="#FFE9A8" opacity=".95"/>'+
    '<path d="M150 34 Q192 92 192 176 L108 176 Q108 92 150 34 Z" fill="#FFF8F0" '+PST+'/>'+
    '<circle cx="150" cy="112" r="24" fill="#8FD3FF" '+PST+'/>'+
    '<path d="M108 152 L82 200 L110 188 Z" fill="#FF6B6B" '+PST+'/>'+
    '<path d="M192 152 L218 200 L190 188 Z" fill="#FF6B6B" '+PST+'/>'+
    '<path d="M132 176 Q150 246 168 176 Z" fill="#FF9F1C" '+PST+'/>'+
    '<path d="M142 176 Q150 216 158 176 Z" fill="#FFC53D"/>'},
  butterfly:{name:'花蝴蝶', art:
    '<rect width="300" height="300" fill="#EAF8FF"/>'+
    '<circle cx="248" cy="54" r="24" fill="#FFC53D" '+PST+'/>'+
    '<path d="M0 246 Q150 226 300 246 V300 H0 Z" fill="#8FD45F"/>'+
    '<circle cx="46" cy="270" r="10" fill="#FF70A6"/><circle cx="262" cy="272" r="8" fill="#FFF3D9"/>'+
    '<ellipse cx="106" cy="112" rx="50" ry="44" fill="#FF70A6" '+PST+' transform="rotate(-16 106 112)"/>'+
    '<ellipse cx="194" cy="112" rx="50" ry="44" fill="#FF70A6" '+PST+' transform="rotate(16 194 112)"/>'+
    '<ellipse cx="116" cy="190" rx="40" ry="34" fill="#FFC53D" '+PST+' transform="rotate(12 116 190)"/>'+
    '<ellipse cx="184" cy="190" rx="40" ry="34" fill="#FFC53D" '+PST+' transform="rotate(-12 184 190)"/>'+
    '<circle cx="96" cy="104" r="9" fill="#FFF3D9"/><circle cx="204" cy="104" r="9" fill="#FFF3D9"/>'+
    '<circle cx="122" cy="190" r="7" fill="#FF70A6"/><circle cx="178" cy="190" r="7" fill="#FF70A6"/>'+
    '<rect x="144" y="104" width="12" height="112" rx="6" fill="#4A3B32"/>'+
    '<circle cx="150" cy="96" r="14" fill="#4A3B32" '+PST+' stroke-width="5"/>'+
    '<path d="M144 86 Q136 70 126 66 M156 86 Q164 70 174 66" fill="none" '+PST+' stroke-width="5"/>'+
    '<circle cx="126" cy="66" r="4" fill="#4A3B32"/><circle cx="174" cy="66" r="4" fill="#4A3B32"/>'},
  rainbow:{name:'彩虹桥', art:
    '<rect width="300" height="300" fill="#CDEFFF"/>'+
    '<circle cx="48" cy="56" r="26" fill="#FFC53D" '+PST+'/>'+
    '<path d="M22 268 A128 128 0 0 1 278 268" fill="none" stroke="#FF6B6B" stroke-width="17"/>'+
    '<path d="M39 268 A111 111 0 0 1 261 268" fill="none" stroke="#FF9F1C" stroke-width="17"/>'+
    '<path d="M56 268 A94 94 0 0 1 244 268" fill="none" stroke="#FFC53D" stroke-width="17"/>'+
    '<path d="M73 268 A77 77 0 0 1 227 268" fill="none" stroke="#6BCB3D" stroke-width="17"/>'+
    '<path d="M90 268 A60 60 0 0 1 210 268" fill="none" stroke="#4CC9F0" stroke-width="17"/>'+
    '<path d="M107 268 A43 43 0 0 1 193 268" fill="none" stroke="#9B5DE5" stroke-width="17"/>'+
    '<g fill="#FFF"><ellipse cx="52" cy="252" rx="34" ry="20"/><ellipse cx="24" cy="260" rx="22" ry="14"/><ellipse cx="252" cy="252" rx="34" ry="20"/><ellipse cx="280" cy="260" rx="22" ry="14"/></g>'},
  boat:{name:'小帆船', art:
    '<rect width="300" height="300" fill="#CDEFFF"/>'+
    '<circle cx="244" cy="58" r="26" fill="#FFC53D" '+PST+'/>'+
    '<path d="M0 208 Q75 192 150 208 T300 208 V300 H0 Z" fill="#4CC9F0"/>'+
    '<path d="M0 236 Q75 222 150 236 T300 236" fill="none" stroke="#A8E4FF" stroke-width="7"/>'+
    '<path d="M0 266 Q75 252 150 266 T300 266" fill="none" stroke="#A8E4FF" stroke-width="7"/>'+
    '<path d="M84 222 L216 222 L194 256 L106 256 Z" fill="#B07B4F" '+PST+'/>'+
    '<path d="M150 222 L150 118" fill="none" '+PST+' stroke-width="7"/>'+
    '<path d="M148 126 Q110 162 138 214 L148 214 Z" fill="#FFF8F0" '+PST+'/>'+
    '<path d="M158 126 Q196 162 168 214 L158 214 Z" fill="#FF6B6B" '+PST+'/>'+
    '<path d="M150 108 L180 118 L150 128 Z" fill="#FFC53D" '+PST+' stroke-width="5"/>'}
};
function puzzlePieceArt(kind, part, n){
  const pic = PUZZLE_PICS[kind];
  if(part == null) return svgWrap(pic.art, '0 0 300 300');
  const s = 300 / n, c = part % n, r = Math.floor(part / n);
  return svgWrap(pic.art, (c*s)+' '+(r*s)+' '+s+' '+s);
}
const GST = 'fill="none" stroke="#8A5A33" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"';
// 古文字一律按"和现在的字同一副骨架"来画：笔画用 gp/gc/gr，点是实心小圆 gd
const gp=(d,w)=>'<path d="'+d+'" '+GST+(w?' stroke-width="'+w+'"':'')+'/>';
const gc=(x,y,r,w)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+GST+(w?' stroke-width="'+w+'"':'')+'/>';
const gr=(x,y,w,h,r)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" '+GST+'/>';
const gd=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(r||4.5)+'" fill="#8A5A33"/>';
const GLYPHS = {
  '日': gr(36,22,48,76,16)+gp('M42 60 H78',4),
  '月': gp('M56 20 Q50 54 44 78 Q40 96 28 104')+gp('M56 20 H84 V88 Q84 100 72 102',5)+gp('M54 50 H80',4)+gp('M52 74 H80',4),
  '星': gr(40,14,40,32,12)+gp('M46 30 H74',4)+gp('M42 58 H78',4)+gp('M60 50 V92')+gp('M46 74 H74',4)+gp('M32 92 H88',4),
  '山': gp('M60 20 V92 M26 44 V92 M94 44 V92 M14 92 H106'),
  '水': gp('M60 18 V84 Q60 98 46 100')+gp('M36 30 Q50 44 42 58 Q34 72 24 82',5)+gp('M84 30 Q70 44 78 58 Q86 72 96 82',5),
  '火': gp('M60 18 C52 46 42 74 28 100')+gp('M60 18 C68 46 78 74 92 100')+gp('M36 44 L24 62',4)+gp('M84 44 L96 62',4),
  '木': gp('M60 16 V104')+gp('M22 44 H98',5)+gp('M60 62 Q42 86 24 98',5)+gp('M60 62 Q78 86 96 98',5),
  '米': gp('M60 18 V102')+gp('M20 60 H100')+gd(36,36,5)+gd(84,36,5)+gd(36,84,5)+gd(84,84,5),
  '禾': gp('M60 34 V104')+gp('M60 34 Q56 18 40 12',4)+gp('M24 56 H96',4)+gp('M60 72 Q44 92 26 102',5)+gp('M60 72 Q76 92 94 102',5),
  '井': gp('M42 18 V102 M78 18 V102 M18 42 H102 M18 78 H102'),
  '竹': gp('M22 46 Q34 28 48 42',5)+gp('M34 36 V98',5)+gp('M20 64 H50',4)+gp('M62 46 Q74 28 88 42',5)+gp('M74 36 V98',5)+gp('M60 64 H90',4),
  '中': gr(32,36,56,44,12)+gp('M60 14 V106',5),
  '石': gp('M20 28 H94',5)+gp('M44 28 Q32 60 26 88',5)+gr(48,60,40,38,10),
  '舟': gp('M44 20 Q30 58 26 98',5)+gp('M40 40 H84',4)+gp('M84 40 V90 Q84 100 74 102',5)+gp('M48 62 H80',4)+gp('M62 20 V82',4),
  '大': gp('M18 44 H102')+gp('M60 16 V52')+gp('M60 46 C54 74 42 92 26 104')+gp('M60 46 C66 74 78 92 94 104'),
  '人': gp('M72 16 C62 44 46 68 26 102')+gp('M58 44 C70 62 80 80 90 102'),
  '小': gp('M60 20 V92 Q60 102 50 102')+gp('M40 40 Q30 56 24 70',4)+gp('M80 40 Q90 56 96 70',4),
  '立': gp('M60 14 V30',5)+gp('M28 44 H92',5)+gp('M60 44 V66')+gp('M46 60 L34 86',5)+gp('M74 60 L86 86',5)+gp('M24 98 H96',5),
  '心': gp('M24 48 Q28 84 60 92 Q90 96 96 62',5)+gd(34,38,5)+gd(60,30,5)+gd(84,38,5),
  '口': gr(28,34,64,54,16),
  '目': gr(40,16,40,88,14)+gp('M46 45 H74',4)+gp('M46 74 H74',4),
  '耳': gp('M26 26 H86',4)+gp('M40 30 V96')+gp('M40 48 H80',4)+gp('M40 68 H80',4)+gp('M80 30 V88',5)+gp('M30 96 H92',4),
  '手': gp('M32 32 Q56 22 78 30',4)+gp('M40 52 H84',4)+gp('M32 72 H92',4)+gp('M60 24 V94 Q60 104 48 104'),
  '足': gr(42,12,36,32,10)+gp('M46 28 H74',4)+gp('M60 44 V100')+gp('M38 60 H84',4)+gp('M84 60 V92',4)+gp('M34 100 H88',4),
  '雨': gp('M20 24 H100',4)+gr(28,32,64,70,10)+gp('M60 32 V102',4)+gd(44,54)+gd(76,54)+gd(44,82)+gd(76,82),
  '云': gp('M26 28 H94',4)+gp('M36 48 H84',4)+gp('M62 58 Q80 72 68 84 Q56 94 42 86',5)+gp('M38 96 L78 100',4),
  '田': gr(24,24,72,72,12)+gp('M60 24 V96 M24 60 H96',5),
  '门': gp('M34 102 V38 Q34 22 48 22 H58')+gp('M86 102 V38 Q86 22 72 22 H62')+gp('M44 62 H54',4)+gp('M66 62 H76',4),
  '鸟': gp('M34 16 L24 30',4)+gr(34,28,52,34,10)+gd(56,44,4)+gp('M26 74 H94',4)+gp('M60 62 V94',4)+gd(82,94,5),
  '鱼': gp('M44 16 L32 30',4)+gr(30,28,60,44,12)+gp('M60 28 V72',4)+gp('M30 50 H90',4)+gp('M34 84 H86',4)+gd(44,98,4)+gd(60,100,4)+gd(76,98,4),
  '羊': gp('M36 26 Q26 34 30 48',4)+gp('M84 26 Q94 34 90 48',4)+gp('M28 58 H92',4)+gp('M36 78 H84',4)+gp('M60 20 V104'),
  '牛': gp('M30 32 Q24 48 32 62',4)+gp('M90 32 Q96 48 88 62',4)+gp('M22 54 H98',4)+gp('M40 82 H80',4)+gp('M60 18 V104'),
  '虫': gc(60,24,12,5)+gp('M52 14 L42 4',4)+gp('M68 14 L78 4',4)+gr(42,38,36,46,10)+gp('M60 32 V96',4)+gp('M36 104 L58 94',4),
  '兔': gp('M44 30 Q38 12 46 6',4)+gp('M72 30 Q80 12 72 6',4)+gp('M40 32 L30 44',4)+gr(40,42,38,28,9)+gp('M52 70 C46 90 36 100 26 104')+gp('M70 70 C78 88 86 98 96 100')+gd(84,66,4.5),
  '果': gr(38,14,44,40,10)+gp('M60 14 V54',4)+gp('M38 34 H82',4)+gp('M60 54 V106')+gp('M60 70 Q44 90 26 100',5)+gp('M60 70 Q76 90 94 100',5)
};
Object.assign(ART, {
  mountain(){ return svgWrap(
    '<path d="M6 98 L38 40 L70 98 Z" fill="#8FD45F" '+ST+'/>'+
    '<path d="M40 98 L72 26 L104 98 Z" fill="#6BCB3D" '+ST+'/>'+
    '<path d="M62 46 L72 26 L82 46 L76 42 L70 48 L66 42 Z" fill="#FFF8F0" '+ST+' stroke-width="3.5"/>'+
    '<path d="M4 98 H116" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'
  );},
  water(){ return svgWrap(
    '<path d="M60 14 C60 14 92 52 92 74 A32 32 0 0 1 28 74 C28 52 60 14 60 14 Z" fill="#4CC9F0" '+ST+'/>'+
    '<path d="M42 78 Q51 86 60 78 Q69 70 78 78" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>'+
    '<ellipse cx="47" cy="58" rx="6" ry="10" fill="#fff" opacity=".5" transform="rotate(-20 47 58)"/>'
  );},
  fire(){ return svgWrap(
    '<path d="M60 108 C34 100 26 78 38 58 C42 68 48 70 50 64 C44 44 54 24 70 12 C66 34 82 40 86 60 C92 82 82 102 60 108 Z" fill="#FF6B6B" '+ST+'/>'+
    '<path d="M60 100 C48 94 46 80 54 70 C56 78 62 78 62 72 C60 60 66 50 74 44 C72 58 80 64 78 78 C76 92 70 98 60 100 Z" fill="#FFC53D" '+ST+' stroke-width="3.5"/>'
  );},
  person(){ return svgWrap(
    '<path d="M50 84 L46 108 M70 84 L74 108" stroke="'+INK+'" stroke-width="13" stroke-linecap="round"/>'+
    '<path d="M50 84 L46 108 M70 84 L74 108" stroke="#FF9F1C" stroke-width="8" stroke-linecap="round"/>'+
    '<path d="M46 54 L28 70 M74 54 L92 70" stroke="'+INK+'" stroke-width="13" stroke-linecap="round"/>'+
    '<path d="M46 54 L28 70 M74 54 L92 70" stroke="#FFD9B3" stroke-width="8" stroke-linecap="round"/>'+
    '<path d="M46 50 L74 50 L80 86 L40 86 Z" fill="#4361EE" '+ST+'/>'+
    '<circle cx="60" cy="28" r="18" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M42 22 Q60 2 78 22" fill="none" stroke="#B07B4F" stroke-width="9" stroke-linecap="round"/>'+
    '<circle cx="54" cy="28" r="2.8" fill="'+INK+'"/><circle cx="66" cy="28" r="2.8" fill="'+INK+'"/>'+
    '<path d="M55 35 Q60 39 65 35" fill="none" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>'
  );},
  mouth(){ return svgWrap(
    '<path d="M20 56 Q60 28 100 56 Q60 102 20 56 Z" fill="#FF70A6" '+ST+'/>'+
    '<path d="M20 56 Q60 44 100 56 L100 66 Q60 56 20 66 Z" fill="#FFF8F0" '+ST+' stroke-width="3.5"/>'+
    '<path d="M40 78 Q60 96 80 78 Q60 70 40 78 Z" fill="#E5396B"/>'+
    '<path d="M20 56 Q60 28 100 56" fill="none" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'
  );},
  eye(){ return svgWrap(
    '<path d="M14 62 Q60 22 106 62 Q60 100 14 62 Z" fill="#FFF8F0" '+ST+'/>'+
    '<circle cx="60" cy="62" r="21" fill="#8FD45F" '+ST+' stroke-width="4"/>'+
    '<circle cx="60" cy="62" r="10" fill="'+INK+'"/><circle cx="67" cy="55" r="4" fill="#fff"/>'+
    '<path d="M24 44 Q60 24 96 44" fill="none" stroke="#B07B4F" stroke-width="5" stroke-linecap="round"/>'
  );},
  ear(){ return svgWrap(
    '<path d="M36 104 C24 72 26 40 50 26 C78 10 102 32 94 60 C88 82 70 80 64 94 C60 104 48 108 36 104 Z" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M58 44 C78 40 82 62 64 70" fill="none" stroke="#D98B63" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M44 82 Q52 74 48 64" fill="none" stroke="#D98B63" stroke-width="6" stroke-linecap="round"/>'
  );},
  hand(){ return svgWrap(
    '<rect x="40" y="18" width="13" height="50" rx="6.5" fill="#FFD9B3" '+ST+' stroke-width="4"/>'+
    '<rect x="55" y="10" width="13" height="58" rx="6.5" fill="#FFD9B3" '+ST+' stroke-width="4"/>'+
    '<rect x="70" y="18" width="13" height="50" rx="6.5" fill="#FFD9B3" '+ST+' stroke-width="4"/>'+
    '<rect x="84" y="30" width="12" height="38" rx="6" fill="#FFD9B3" '+ST+' stroke-width="4"/>'+
    '<path d="M38 84 L20 64" stroke="'+INK+'" stroke-width="22" stroke-linecap="round"/>'+
    '<path d="M38 84 L20 64" stroke="#FFD9B3" stroke-width="15" stroke-linecap="round"/>'+
    '<rect x="38" y="56" width="62" height="54" rx="22" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M52 76 Q68 84 84 76" fill="none" stroke="#D98B63" stroke-width="4" stroke-linecap="round"/>'
  );},
  foot(){ return svgWrap(
    '<path d="M64 34 C88 40 92 70 84 90 C76 110 52 114 42 100 C32 86 40 66 46 52 C50 42 54 34 64 34 Z" fill="#FFD9B3" '+ST+'/>'+
    '<circle cx="40" cy="30" r="11" fill="#FFD9B3" '+ST+' stroke-width="4"/>'+
    '<circle cx="62" cy="18" r="7" fill="#FFD9B3" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="80" cy="22" r="6" fill="#FFD9B3" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="94" cy="38" r="5" fill="#FFD9B3" '+ST+' stroke-width="3"/>'+
    '<ellipse cx="60" cy="86" rx="12" ry="16" fill="#FF70A6" opacity=".4"/>'
  );},
  rain(){ return svgWrap(
    '<path d="M32 62 Q16 62 16 48 Q16 34 32 34 Q36 18 54 18 Q72 18 76 34 Q94 32 96 48 Q98 62 82 62 Z" fill="#F3F7FF" '+ST+'/>'+
    '<path d="M34 74 L28 92 M54 74 L48 96 M74 74 L68 92 M92 72 L88 86" stroke="#4CC9F0" stroke-width="9" stroke-linecap="round"/>'+
    '<path d="M40 40 Q52 32 64 40" fill="none" stroke="#C9DDF2" stroke-width="5" stroke-linecap="round"/>'
  );},
  paddy(){ return svgWrap(
    '<path d="M8 66 Q60 46 112 66 L112 106 L8 106 Z" fill="#A8E063" '+ST+'/>'+
    '<path d="M8 82 Q60 66 112 82 M8 96 Q60 82 112 96" fill="none" stroke="#7CB342" stroke-width="4"/>'+
    '<path d="M28 74 V48 M28 60 Q19 52 17 42 M28 60 Q37 52 39 42" fill="none" stroke="#4E9C28" stroke-width="6" stroke-linecap="round"/>'+
    '<path d="M58 66 V40 M58 54 Q49 46 47 36 M58 54 Q67 46 69 36" fill="none" stroke="#4E9C28" stroke-width="6" stroke-linecap="round"/>'+
    '<path d="M88 70 V46 M88 58 Q79 50 77 40 M88 58 Q97 50 99 40" fill="none" stroke="#4E9C28" stroke-width="6" stroke-linecap="round"/>'
  );},
  door(){ return svgWrap(
    '<rect x="24" y="12" width="72" height="100" rx="12" fill="#C68B4E" '+ST+'/>'+
    '<rect x="34" y="24" width="52" height="36" rx="8" fill="#E8B877" '+ST+' stroke-width="3.5"/>'+
    '<rect x="34" y="68" width="52" height="36" rx="8" fill="#E8B877" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="80" cy="66" r="5" fill="#FFC53D" stroke="'+INK+'" stroke-width="3"/>'+
    '<path d="M20 112 H100" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'
  );},
  horse(){ return svgWrap(
    '<path d="M34 84 L30 108 M52 88 L50 108 M74 86 L78 108 M90 78 L96 102" stroke="'+INK+'" stroke-width="14" stroke-linecap="round"/>'+
    '<path d="M34 84 L30 108 M52 88 L50 108 M74 86 L78 108 M90 78 L96 102" stroke="#D9A566" stroke-width="8" stroke-linecap="round"/>'+
    '<path d="M26 60 Q12 66 10 86" fill="none" stroke="#8A5A33" stroke-width="9" stroke-linecap="round"/>'+
    '<ellipse cx="60" cy="66" rx="36" ry="24" fill="#D9A566" '+ST+'/>'+
    '<path d="M82 54 Q94 46 94 30 Q94 18 84 18 Q74 20 74 32 Q74 44 70 52 Z" fill="#D9A566" '+ST+'/>'+
    '<path d="M80 24 L70 19 M78 33 L67 30 M76 42 L66 43" fill="none" stroke="#8A5A33" stroke-width="6" stroke-linecap="round"/>'+
    '<path d="M84 20 Q82 7 90 11 Q94 15 92 21 Z" fill="#EFC79A" '+ST+' stroke-width="3.5"/>'+
    '<ellipse cx="96" cy="33" rx="11" ry="9" fill="#EFC79A" '+ST+' stroke-width="4"/>'+
    '<circle cx="100" cy="32" r="2.4" fill="'+INK+'"/><circle cx="86" cy="30" r="3.6" fill="'+INK+'"/>'
  );},
  sheep(){ return svgWrap(
    '<path d="M34 92 L32 112 M50 96 L49 112 M66 96 L68 112" stroke="'+INK+'" stroke-width="12" stroke-linecap="round"/>'+
    '<path d="M34 92 L32 112 M50 96 L49 112 M66 96 L68 112" stroke="#EFC79A" stroke-width="6" stroke-linecap="round"/>'+
    '<path d="M12 62 Q4 48 18 44 Q18 28 34 32 Q42 20 56 28 Q70 22 74 38 Q88 42 82 58 Q90 70 78 78 Q80 92 62 92 Q42 98 28 90 Q10 90 14 76 Q6 70 12 62 Z" fill="#FFF8F0" '+ST+'/>'+
    '<path d="M28 62 Q36 56 44 62 M48 74 Q56 68 64 74" fill="none" stroke="#E7DAC6" stroke-width="4" stroke-linecap="round"/>'+
    '<ellipse cx="88" cy="66" rx="16" ry="18" fill="#EFC79A" '+ST+' stroke-width="4"/>'+
    '<path d="M76 52 Q64 46 66 58 Q70 64 78 60" fill="none" stroke="#C9A06A" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M100 52 Q112 46 110 58 Q106 64 98 60" fill="none" stroke="#C9A06A" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M76 46 Q82 34 90 42 Q98 34 102 46 Q94 50 88 46 Q82 50 76 46 Z" fill="#FFF8F0" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="82" cy="66" r="3.2" fill="'+INK+'"/><circle cx="94" cy="66" r="3.2" fill="'+INK+'"/>'+
    '<path d="M83 76 Q88 80 93 76" fill="none" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>'
  );},
  // 山羊：灰白短毛（不是绵羊那一团卷毛）、往后弯的角、下垂的耳朵、胡子——「山羊爷爷」得有胡子才认得出
  goat(){ return svgWrap(
    '<path d="M34 90 L31 112 M50 94 L49 112 M66 94 L69 112" stroke="'+INK+'" stroke-width="12" stroke-linecap="round"/>'+
    '<path d="M34 90 L31 112 M50 94 L49 112 M66 94 L69 112" stroke="#CBD6E4" stroke-width="6" stroke-linecap="round"/>'+
    '<path d="M18 56 Q8 50 10 62 Q13 68 20 64 Z" fill="#E2E8F0" '+ST+' stroke-width="3.5"/>'+
    '<rect x="16" y="42" width="70" height="50" rx="24" fill="#E2E8F0" '+ST+'/>'+
    '<path d="M76 50 Q62 48 60 60 Q70 64 78 56 Z" fill="#CBD6E4" '+ST+' stroke-width="3.5"/>'+
    '<path d="M104 50 Q116 48 118 60 Q108 64 102 56 Z" fill="#CBD6E4" '+ST+' stroke-width="3.5"/>'+
    '<ellipse cx="90" cy="62" rx="15" ry="17" fill="#E9EEF5" '+ST+' stroke-width="4"/>'+
    '<path d="M82 46 Q74 30 84 22" fill="none" stroke="#A9825B" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M98 46 Q106 30 96 22" fill="none" stroke="#A9825B" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M88 78 Q85 90 92 94" fill="none" stroke="#CBD6E4" stroke-width="7" stroke-linecap="round"/>'+
    '<circle cx="84" cy="60" r="3.2" fill="'+INK+'"/><circle cx="96" cy="60" r="3.2" fill="'+INK+'"/>'+
    '<ellipse cx="90" cy="72" rx="8" ry="5.5" fill="#F4F7FB"/>'+
    '<path d="M87 71 L88 73 M93 71 L92 73" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/>'
  );},
  apple(){ return svgWrap(
    '<path d="M60 38 C46 24 22 32 22 58 C22 84 40 104 58 100 C62 99 66 99 70 100 C88 104 100 80 98 58 C96 32 74 24 60 38 Z" fill="#FF6B6B" '+ST+'/>'+
    '<path d="M60 36 Q62 22 74 14" fill="none" stroke="#8A5A33" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M64 26 Q82 14 92 28 Q76 40 64 32 Z" fill="#6BCB3D" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="42" cy="58" rx="7" ry="13" fill="#fff" opacity=".45" transform="rotate(-18 42 58)"/>'
  );},
  pig(){ return svgWrap(
    '<path d="M32 88 L30 106 M50 92 L50 108 M72 90 L76 106" stroke="'+INK+'" stroke-width="12" stroke-linecap="round"/>'+
    '<path d="M32 88 L30 106 M50 92 L50 108 M72 90 L76 106" stroke="#FFB6CE" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M24 62 Q10 56 12 44 Q18 38 24 46" fill="none" stroke="#E58BA8" stroke-width="6" stroke-linecap="round"/>'+
    '<ellipse cx="56" cy="68" rx="36" ry="27" fill="#FFC7D9" '+ST+'/>'+
    '<path d="M80 34 L74 18 L92 28 Z" fill="#FFA7C4" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="88" cy="50" r="22" fill="#FFC7D9" '+ST+'/>'+
    '<ellipse cx="104" cy="54" rx="12" ry="10" fill="#FFA7C4" '+ST+' stroke-width="4"/>'+
    '<circle cx="101" cy="52" r="2.4" fill="'+INK+'"/><circle cx="108" cy="57" r="2.4" fill="'+INK+'"/>'+
    '<circle cx="84" cy="44" r="3.8" fill="'+INK+'"/>'+
    '<ellipse cx="72" cy="46" rx="6" ry="4" fill="#FF70A6" opacity=".45"/>'
  );},
  monkey(){ return svgWrap(
    '<circle cx="26" cy="58" r="13" fill="#C68B4E" '+ST+' stroke-width="4"/><circle cx="26" cy="58" r="6" fill="#EFC79A"/>'+
    '<circle cx="94" cy="58" r="13" fill="#C68B4E" '+ST+' stroke-width="4"/><circle cx="94" cy="58" r="6" fill="#EFC79A"/>'+
    '<circle cx="60" cy="58" r="34" fill="#C68B4E" '+ST+'/>'+
    '<ellipse cx="60" cy="70" rx="24" ry="20" fill="#EFC79A" '+ST+' stroke-width="4"/>'+
    '<path d="M32 40 Q60 18 88 40" fill="none" stroke="#A86B32" stroke-width="9" stroke-linecap="round"/>'+
    '<circle cx="50" cy="54" r="4" fill="'+INK+'"/><circle cx="70" cy="54" r="4" fill="'+INK+'"/>'+
    '<ellipse cx="55" cy="70" rx="2.6" ry="2" fill="'+INK+'"/><ellipse cx="65" cy="70" rx="2.6" ry="2" fill="'+INK+'"/>'+
    '<path d="M52 78 Q60 85 68 78" fill="none" stroke="'+INK+'" stroke-width="3.4" stroke-linecap="round"/>'
  );},
  turtle(){ return svgWrap(
    '<path d="M100 58 Q114 54 116 66 Q116 78 102 78" fill="#8FD45F" '+ST+' stroke-width="4"/>'+
    '<circle cx="108" cy="64" r="3" fill="'+INK+'"/>'+
    '<path d="M104 72 Q110 75 114 71" fill="none" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M22 74 Q14 78 14 86" fill="none" stroke="#8FD45F" stroke-width="8" stroke-linecap="round"/>'+
    '<ellipse cx="34" cy="88" rx="13" ry="9" fill="#8FD45F" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="78" cy="88" rx="13" ry="9" fill="#8FD45F" '+ST+' stroke-width="4"/>'+
    '<path d="M12 80 Q60 16 108 80 Z" fill="#6BCB3D" '+ST+'/>'+
    '<path d="M12 80 H108" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M34 76 Q60 44 86 76" fill="none" stroke="#4E9C28" stroke-width="5"/>'+
    '<path d="M60 50 V76 M40 60 L28 74 M80 60 L92 74" fill="none" stroke="#4E9C28" stroke-width="4"/>'
  );},
  jar(){ return svgWrap(
    '<path d="M44 16 H76 V34 Q92 44 92 68 Q92 102 60 102 Q28 102 28 68 Q28 44 44 34 Z" fill="#EAF6FF" '+ST+'/>'+
    '<path d="M30 74 Q60 64 90 74 Q90 100 60 100 Q30 100 30 74 Z" fill="#4CC9F0" '+ST+' stroke-width="4"/>'+
    '<circle cx="45" cy="90" r="6.5" fill="#8A9BAE" stroke="'+INK+'" stroke-width="3"/>'+
    '<circle cx="62" cy="94" r="6" fill="#7C8FA3" stroke="'+INK+'" stroke-width="3"/>'+
    '<circle cx="76" cy="88" r="5.5" fill="#8A9BAE" stroke="'+INK+'" stroke-width="3"/>'+
    '<rect x="40" y="10" width="40" height="10" rx="5" fill="#B8D4E8" '+ST+' stroke-width="4"/>'+
    '<path d="M38 50 Q34 62 38 74" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>'
  );},
  house(){ return svgWrap(
    '<rect x="26" y="58" width="68" height="52" rx="8" fill="#FFE0A3" '+ST+'/>'+
    '<path d="M14 60 L60 20 L106 60 Z" fill="#FFC53D" '+ST+'/>'+
    '<rect x="50" y="76" width="22" height="34" rx="5" fill="#B07B4F" '+ST+' stroke-width="4"/>'+
    '<circle cx="38" cy="74" r="9" fill="#4CC9F0" '+ST+' stroke-width="3.5"/>'+
    '<path d="M22 110 H98" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'
  );},
  brick(){ return svgWrap(
    '<rect x="26" y="58" width="68" height="52" rx="8" fill="#E8A87C" '+ST+'/>'+
    '<path d="M26 72 H94 M26 86 H94 M26 100 H94 M48 58 V72 M72 72 V86 M48 86 V100 M72 100 V110" fill="none" stroke="#C1714B" stroke-width="4"/>'+
    '<path d="M14 60 L60 20 L106 60 Z" fill="#B07B4F" '+ST+'/>'+
    '<rect x="50" y="76" width="22" height="34" rx="5" fill="#8A5A33" '+ST+' stroke-width="4"/>'+
    '<path d="M22 110 H98" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'
  );},
  jarlow(){ return svgWrap(
    '<path d="M44 16 H76 V34 Q92 44 92 68 Q92 102 60 102 Q28 102 28 68 Q28 44 44 34 Z" fill="#EAF6FF" '+ST+'/>'+
    '<path d="M32 88 Q60 80 88 88 Q88 100 60 100 Q32 100 32 88 Z" fill="#4CC9F0" '+ST+' stroke-width="4"/>'+
    '<rect x="40" y="10" width="40" height="10" rx="5" fill="#B8D4E8" '+ST+' stroke-width="4"/>'+
    '<path d="M38 56 Q34 68 38 80" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>'
  );},
  stones(){ return svgWrap(
    '<circle cx="36" cy="84" r="15" fill="#9AA5B1" '+ST+'/>'+
    '<circle cx="70" cy="92" r="12" fill="#B4BECA" '+ST+'/>'+
    '<circle cx="88" cy="70" r="10" fill="#8A9BAE" '+ST+'/>'+
    '<circle cx="54" cy="58" r="9" fill="#B4BECA" '+ST+'/>'+
    '<path d="M30 78 L40 74 M66 86 L74 84" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>'
  );},
  woodhouse(){ return svgWrap(
    '<rect x="26" y="58" width="68" height="52" rx="8" fill="#D9A566" '+ST+'/>'+
    '<path d="M26 70 H94 M26 82 H94 M26 94 H94 M26 106 H94" fill="none" stroke="#B07B4F" stroke-width="4"/>'+
    '<path d="M14 60 L60 20 L106 60 Z" fill="#B07B4F" '+ST+'/>'+
    '<rect x="50" y="76" width="22" height="34" rx="5" fill="#8A5A33" '+ST+' stroke-width="4"/>'+
    '<path d="M22 110 H98" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'
  );},
  spread(){ return svgWrap(   // 大人张开手臂叉开腿，正好是「大」的骨架
    '<circle cx="60" cy="26" r="14" fill="#FFD9B3" '+ST+' stroke-width="4"/>'+
    '<path d="M60 40 V62" stroke="'+INK+'" stroke-width="13" stroke-linecap="round"/>'+
    '<path d="M60 40 V62" stroke="#4361EE" stroke-width="8" stroke-linecap="round"/>'+
    '<path d="M16 50 H104" stroke="'+INK+'" stroke-width="12" stroke-linecap="round"/>'+
    '<path d="M20 50 H100" stroke="#FFD9B3" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M60 62 L30 106 M60 62 L90 106" stroke="'+INK+'" stroke-width="12" stroke-linecap="round"/>'+
    '<path d="M60 64 L32 104 M60 64 L88 104" stroke="#FF9F1C" stroke-width="7" stroke-linecap="round"/>'
  );},
  specks(){ return svgWrap(   // 一颗大一颗小，比出「小」
    '<circle cx="38" cy="68" r="27" fill="#FFC53D" '+ST+'/>'+
    '<circle cx="84" cy="52" r="13" fill="#FF9F1C" '+ST+' stroke-width="4"/>'+
    '<circle cx="92" cy="86" r="7" fill="#FF70A6" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="32" cy="62" r="7" fill="#fff" opacity=".55"/>'
  );},
  grains(){ return svgWrap(   // 碗里冒出的米粒，十粒排成「米」的点和叉
    '<path d="M20 68 Q60 86 100 68 L92 102 Q60 112 28 102 Z" fill="#FFF3D6" '+ST+'/>'+
    '<circle cx="42" cy="46" r="7" fill="#FFC53D" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="60" cy="30" r="7" fill="#FFC53D" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="78" cy="46" r="7" fill="#FFC53D" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="50" cy="60" r="6" fill="#FF9F1C" '+ST+' stroke-width="3"/>'+
    '<circle cx="72" cy="60" r="6" fill="#FF9F1C" '+ST+' stroke-width="3"/>'
  );},
  well(){ return svgWrap(   // 井栏两横两竖交叉，中间打上「井」
    '<rect x="26" y="54" width="68" height="52" rx="10" fill="#BFD9E8" '+ST+'/>'+
    '<path d="M30 70 Q60 78 90 70 M30 86 Q60 94 90 86" fill="none" stroke="#6FA8C9" stroke-width="4" stroke-linecap="round"/>'+
    '<path d="M36 54 V24 H84 V54" fill="none" stroke="#B07B4F" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M60 24 V42" fill="none" stroke="'+INK+'" stroke-width="4"/>'+
    '<rect x="50" y="42" width="20" height="16" rx="4" fill="#8FD45F" '+ST+' stroke-width="3.5"/>'
  );},
  flag(){ return svgWrap(   // 旗杆中间一面旗，竖穿过方框，正是「中」
    '<path d="M60 12 V108" stroke="'+INK+'" stroke-width="10" stroke-linecap="round"/>'+
    '<rect x="26" y="36" width="68" height="44" rx="12" fill="#FF70A6" '+ST+' stroke-width="4"/>'+
    '<path d="M60 14 V106" stroke="#FFF3D6" stroke-width="5" stroke-linecap="round"/>'+
    '<circle cx="42" cy="58" r="6" fill="#FFC53D" '+ST+' stroke-width="3"/>'+
    '<circle cx="78" cy="58" r="6" fill="#4CC9F0" '+ST+' stroke-width="3"/>'
  );},
  mouse(){ return svgWrap(   // 小老鼠：圆耳朵加一条长尾巴
    '<ellipse cx="66" cy="74" rx="28" ry="20" fill="#C9CED8" '+ST+'/>'+
    '<circle cx="38" cy="66" r="17" fill="#D5DAE3" '+ST+' stroke-width="4"/>'+
    '<circle cx="30" cy="50" r="9" fill="#E9AEC2" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="48" cy="48" r="9" fill="#E9AEC2" '+ST+' stroke-width="3.5"/>'+
    '<circle cx="32" cy="64" r="3" fill="'+INK+'"/>'+
    '<path d="M92 78 Q110 84 104 102" fill="none" stroke="#E9AEC2" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M46 78 H58" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>'
  );},
  wind(){ return svgWrap(   // 风：三道打卷的气流
    '<path d="M14 38 H62 Q76 38 72 26" fill="none" stroke="#9AD3FF" stroke-width="8" stroke-linecap="round"/>'+
    '<path d="M10 62 H80 Q96 62 92 78" fill="none" stroke="'+INK+'" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M22 88 H56 Q70 88 66 100" fill="none" stroke="#7FC8F8" stroke-width="7" stroke-linecap="round"/>'
  );},
  ant(){ return svgWrap(   // 小蚂蚁：三节身子加六条腿
    '<circle cx="32" cy="70" r="13" fill="#6B4A2F" '+ST+' stroke-width="4"/>'+
    '<circle cx="54" cy="66" r="10" fill="#7C5638" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="80" cy="62" rx="19" ry="15" fill="#6B4A2F" '+ST+' stroke-width="4"/>'+
    '<path d="M38 42 L28 26 M38 42 L50 28" stroke="'+INK+'" stroke-width="4" stroke-linecap="round"/>'+
    '<path d="M48 76 L34 98 M56 76 L56 100 M68 74 L82 96" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'+
    '<circle cx="27" cy="66" r="2.5" fill="#fff"/>'
  );},
  bamboo(){ return svgWrap(   // 两竿竹子，正是「竹」的两个半边
    '<path d="M40 108 V26" stroke="'+INK+'" stroke-width="13" stroke-linecap="round"/>'+
    '<path d="M40 106 V28" stroke="#6BCB3D" stroke-width="8" stroke-linecap="round"/>'+
    '<path d="M32 48 H48 M32 74 H48 M32 98 H48" stroke="'+INK+'" stroke-width="3"/>'+
    '<path d="M78 108 V34" stroke="'+INK+'" stroke-width="13" stroke-linecap="round"/>'+
    '<path d="M78 106 V36" stroke="#8FD45F" stroke-width="8" stroke-linecap="round"/>'+
    '<path d="M70 56 H86 M70 82 H86" stroke="'+INK+'" stroke-width="3"/>'+
    '<path d="M44 34 Q66 20 82 30" fill="none" stroke="#6BCB3D" stroke-width="7" stroke-linecap="round"/>'
  );},
  stand(){ return svgWrap(   // 站得直直的小人，脚下一条地，就是「立」
    '<circle cx="60" cy="26" r="14" fill="#FFD9B3" '+ST+' stroke-width="4"/>'+
    '<path d="M60 40 V74" stroke="'+INK+'" stroke-width="12" stroke-linecap="round"/>'+
    '<path d="M60 42 V74" stroke="#4CC9F0" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M48 52 L38 68 M72 52 L82 68" stroke="'+INK+'" stroke-width="9" stroke-linecap="round"/>'+
    '<path d="M60 74 L50 100 M60 74 L70 100" stroke="'+INK+'" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M26 104 H94" stroke="#B07B4F" stroke-width="8" stroke-linecap="round"/>'
  );},
  butterfly(){ return svgWrap(   // 蝴蝶：四片翅膀左右对称
    '<ellipse cx="40" cy="46" rx="24" ry="20" fill="#FF70A6" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="80" cy="46" rx="24" ry="20" fill="#FF70A6" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="44" cy="80" rx="18" ry="15" fill="#C77DFF" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="76" cy="80" rx="18" ry="15" fill="#C77DFF" '+ST+' stroke-width="4"/>'+
    '<path d="M60 30 V96" stroke="'+INK+'" stroke-width="8" stroke-linecap="round"/>'+
    '<path d="M60 30 Q52 16 44 12 M60 30 Q68 16 76 12" fill="none" stroke="'+INK+'" stroke-width="3.5" stroke-linecap="round"/>'+
    '<circle cx="40" cy="44" r="5" fill="#fff" opacity=".85"/><circle cx="80" cy="44" r="5" fill="#fff" opacity=".85"/>'
  );},
  char(ch, color){
    return svgWrap('<rect x="10" y="10" width="100" height="100" rx="26" fill="'+(color||'#FFC53D')+'" '+ST+' stroke-width="4"/>'+
      '<text x="60" y="84" text-anchor="middle" font-size="64" font-weight="900" fill="'+INK+'">'+ch+'</text>');
  },
  glyph(ch){ return svgWrap(GLYPHS[ch]||GLYPHS['日']); }
});
const artCache = new Map();
Object.keys(ART).forEach(k=>{
  const fn = ART[k];
  ART[k] = function(){
    const key = k+'|'+Array.prototype.join.call(arguments,',');
    let v = artCache.get(key);
    if(v===undefined){ v = fn.apply(ART, arguments); artCache.set(key, v); }
    return v;
  };
});
function artInner(k){
  const s = ART[k]();
  return s.replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
}
function sceneSVG(kind, items){
  // 画面里自己摆了太阳/月亮的，就把背景自带的那颗去掉，不然天上会同时出现两个
  const own = items.some(it => it.k === 'sun' || it.k === 'moon');
  const disc = (cx, cy, r, fill) => own ? '' : '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"/>';
  let bg='';
  if(kind==='day') bg='<rect width="300" height="170" fill="#BDE7FF"/>'+disc(262,30,18,'#FFC53D')+'<rect y="122" width="300" height="48" fill="#8FD45F"/><rect y="146" width="300" height="24" fill="#6BCB3D"/>';
  if(kind==='night') bg='<rect width="300" height="170" fill="#2B2A5E"/>'+disc(252,34,17,'#FFE9A8')+'<circle cx="60" cy="30" r="2.5" fill="#fff"/><circle cx="120" cy="52" r="2" fill="#fff"/><circle cx="180" cy="24" r="2.5" fill="#fff"/><circle cx="40" cy="70" r="2" fill="#fff"/><rect y="132" width="300" height="38" fill="#3A3A6E"/>';
  if(kind==='water') bg='<rect width="300" height="170" fill="#BDE7FF"/>'+disc(262,28,16,'#FFC53D')+'<rect y="104" width="300" height="66" fill="#4CC9F0"/><path d="M0 112 Q30 106 60 112 T120 112 T180 112 T240 112 T300 112" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/><path d="M0 140 Q30 134 60 140 T120 140 T180 140 T240 140 T300 140" fill="none" stroke="#fff" stroke-width="4" opacity=".4"/>';
  if(kind==='field') bg='<rect width="300" height="170" fill="#BDE7FF"/>'+disc(262,28,18,'#FFC53D')+'<rect y="104" width="300" height="66" fill="#C98A4B"/><path d="M0 122 L300 122 M0 142 L300 142 M0 160 L300 160" stroke="#A96F35" stroke-width="4"/><path d="M30 118 L30 108 M70 118 L70 108 M110 118 L110 108 M150 118 L150 108 M190 118 L190 108 M230 118 L230 108 M270 118 L270 108" stroke="#6BCB3D" stroke-width="5" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 300 170" aria-hidden="true" focusable="false">'+bg+
    items.map(it=>'<svg x="'+it.x+'" y="'+it.y+'" width="'+(it.w||70)+'" height="'+(it.w||70)+'" viewBox="0 0 120 120">'+artInner(it.k)+'</svg>').join('')+
    '</svg>';
}
const ICONS = {
  home:'<path d="M3 11.5 L12 3.5 L21 11.5 M5.5 10.5 V20.5 H18.5 V10.5 M10 20.5 V14.5 H14 V20.5" fill="none" stroke="'+INK+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  soundOn:'<path d="M4 9.5 H7.5 L12.5 5 V19 L7.5 14.5 H4 Z" fill="'+INK+'"/><path d="M15.5 9 Q18 12 15.5 15 M18 6.5 Q22 12 18 17.5" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/>',
  soundOff:'<path d="M4 9.5 H7.5 L12.5 5 V19 L7.5 14.5 H4 Z" fill="'+INK+'"/><path d="M15.5 9.5 L21 15 M21 9.5 L15.5 15" stroke="'+INK+'" stroke-width="2.6" stroke-linecap="round"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="none" stroke="'+INK+'" stroke-width="2.4"/><path d="M8 10.5 V7.5 A4 4 0 0 1 16 7.5 V10.5" fill="none" stroke="'+INK+'" stroke-width="2.4"/><circle cx="12" cy="15.5" r="1.8" fill="'+INK+'"/>',
  clock:'<circle cx="12" cy="12" r="8.5" fill="none" stroke="'+INK+'" stroke-width="2.4"/><path d="M12 7.5 V12 L15.5 14" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/>',
  chart:'<path d="M4 20 H20 M7 20 V12 M12 20 V6 M17 20 V9" fill="none" stroke="'+INK+'" stroke-width="2.6" stroke-linecap="round"/>',
  shield:'<path d="M12 3 L20 6 V12 C20 17 16.5 20 12 21.5 C7.5 20 4 17 4 12 V6 Z" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round"/><path d="M8.5 12 L11 14.5 L15.5 9.5" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  replay:'<path d="M4.5 12 A7.5 7.5 0 1 1 7 17.5" fill="none" stroke="'+INK+'" stroke-width="2.6" stroke-linecap="round"/><path d="M4.5 12 L2.5 8.5 M4.5 12 L8.5 10.5" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/>',
  sprout:'<path d="M12 21 V11 M12 11 Q12 5 6 4 Q5 10 12 11 M12 13 Q13 7 19 6 Q19 12 12 13" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  rocket:'<path d="M12 2.5 Q17 6 17 12 L14.5 16 H9.5 L7 12 Q7 6 12 2.5 Z" fill="none" stroke="'+INK+'" stroke-width="2.3" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2" fill="none" stroke="'+INK+'" stroke-width="2"/><path d="M9.5 16 L8 20.5 L12 18.5 L16 20.5 L14.5 16" fill="none" stroke="'+INK+'" stroke-width="2.2" stroke-linejoin="round"/>',
  star:'<path d="M12 2.5 L14.6 8.6 L21.2 9.2 L16.2 13.6 L17.7 20.1 L12 16.7 L6.3 20.1 L7.8 13.6 L2.8 9.2 L9.4 8.6 Z" fill="#FFC53D" stroke="'+INK+'" stroke-width="2" stroke-linejoin="round"/>',
  eye:'<path d="M2.5 12 Q12 3.5 21.5 12 Q12 20.5 2.5 12 Z" fill="none" stroke="'+INK+'" stroke-width="2.3" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.2" fill="'+INK+'"/>',
  hand:'<circle cx="12" cy="12" r="8.5" fill="none" stroke="'+INK+'" stroke-width="2.3"/><path d="M12 7.5 V12 L15 14.5" fill="none" stroke="'+INK+'" stroke-width="2.3" stroke-linecap="round"/>',
  heart:'<path d="M12 20.5 C4.5 15 3.2 9.5 7 7.2 C9.6 5.8 12 8 12 9.5 C12 8 14.4 5.8 17 7.2 C20.8 9.5 19.5 15 12 20.5 Z" fill="none" stroke="'+INK+'" stroke-width="2.3" stroke-linejoin="round"/>',
  wifiOff:'<path d="M3 3 L21 21 M8.5 8.5 Q12 6.5 15.5 8.5 M5 5.5 Q12 1.5 19 5.5 M9.5 12.5 Q12 11 14.5 12.5" fill="none" stroke="'+INK+'" stroke-width="2.3" stroke-linecap="round"/><circle cx="12" cy="17" r="1.8" fill="'+INK+'"/>',
  music:'<path d="M9 18.5 V6 L19 4 V16.5" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="6.8" cy="18.5" rx="2.8" ry="2.2" fill="'+INK+'"/><ellipse cx="16.8" cy="16.5" rx="2.8" ry="2.2" fill="'+INK+'"/>',
  book:'<path d="M4 5 Q8 3.5 12 5 Q16 3.5 20 5 V19 Q16 17.5 12 19 Q8 17.5 4 19 Z M12 5 V19" fill="none" stroke="'+INK+'" stroke-width="2.3" stroke-linejoin="round"/>',
  gear:'<circle cx="12" cy="12" r="3.2" fill="none" stroke="'+INK+'" stroke-width="2.3"/><path d="M12 3.5 V6 M12 18 V20.5 M3.5 12 H6 M18 12 H20.5 M6 6 L7.8 7.8 M16.2 16.2 L18 18 M18 6 L16.2 7.8 M7.8 16.2 L6 18" stroke="'+INK+'" stroke-width="2.3" stroke-linecap="round"/>',
  refresh:'<path d="M4.5 12 A7.5 7.5 0 1 1 7 17.5" fill="none" stroke="'+INK+'" stroke-width="2.6" stroke-linecap="round"/><path d="M4.5 12 L2.5 8.5 M4.5 12 L8.5 10.5" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/>',
  dice:'<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="'+INK+'" stroke-width="2.4"/><circle cx="8.4" cy="8.4" r="1.7" fill="'+INK+'"/><circle cx="15.6" cy="8.4" r="1.7" fill="'+INK+'"/><circle cx="12" cy="12" r="1.7" fill="'+INK+'"/><circle cx="8.4" cy="15.6" r="1.7" fill="'+INK+'"/><circle cx="15.6" cy="15.6" r="1.7" fill="'+INK+'"/>',
  moonI:'<path d="M19 14.5 A8 8 0 1 1 9.5 5 A6.5 6.5 0 0 0 19 14.5 Z" fill="none" stroke="'+INK+'" stroke-width="2.3" stroke-linejoin="round"/>',
  check:'<path d="M4.5 12.5 L9.5 17.5 L19.5 6.5" fill="none" stroke="'+INK+'" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
  next:'<path d="M7.5 4.5 L19 12 L7.5 19.5 Z" fill="'+INK+'" stroke="'+INK+'" stroke-width="2.2" stroke-linejoin="round"/>',
  pause:'<rect x="6.6" y="4.5" width="3.8" height="15" rx="1.9" fill="'+INK+'"/><rect x="13.6" y="4.5" width="3.8" height="15" rx="1.9" fill="'+INK+'"/>',
  talk:'<path d="M3 5.5 H21 V15 H12.5 L8 18.8 V15 H3 Z" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round"/><path d="M7 8.8 H17 M7 11.8 H13.5" fill="none" stroke="'+INK+'" stroke-width="2.2" stroke-linecap="round"/>'
};
const iconCache = new Map();
function icon(name,size){
  const s = size||24, key = name+'|'+s;
  let v = iconCache.get(key);
  if(v===undefined){
    v = '<svg viewBox="0 0 24 24" style="width:'+s+'px;height:'+s+'px" aria-hidden="true" focusable="false">'+ICONS[name]+'</svg>';
    iconCache.set(key, v);
  }
  return v;
}

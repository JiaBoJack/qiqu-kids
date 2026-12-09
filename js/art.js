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
  // 三顶帽子都画在 120 盒子的头顶区域（y≈4–44），直接叠在小熊同尺寸的 SVG 上就戴正了
  bow(){ return svgWrap(
    '<path d="M58 30 L30 14 Q18 30 30 44 L58 34 Z" fill="#FF70A6" '+ST+'/>'+
    '<path d="M62 30 L90 14 Q102 30 90 44 L62 34 Z" fill="#FF70A6" '+ST+'/>'+
    '<circle cx="60" cy="31" r="8" fill="#FFC53D" '+ST+' stroke-width="4"/>'+
    '<circle cx="42" cy="26" r="4" fill="#fff" opacity=".55"/><circle cx="78" cy="26" r="4" fill="#fff" opacity=".55"/>'
  );},
  cap(){ return svgWrap(
    '<path d="M28 38 Q30 12 58 8 Q80 5 90 22 L96 32 Q84 38 72 34 Q50 26 40 40 Z" fill="#9B5DE5" '+ST+'/>'+
    '<path d="M26 36 Q52 28 82 34 Q86 42 80 46 Q52 38 28 46 Z" fill="#FFC53D" '+ST+' stroke-width="4.5"/>'+
    '<circle cx="94" cy="30" r="10" fill="#FFF3D9" '+ST+' stroke-width="4"/>'+
    '<circle cx="58" cy="22" r="3" fill="#FFF3D9"/><circle cx="72" cy="20" r="2.4" fill="#FFF3D9"/>'
  );},
  crown(){ return svgWrap(
    '<path d="M28 40 L24 12 L44 26 L60 4 L76 26 L96 12 L92 40 Z" fill="#FFC53D" '+ST+'/>'+
    '<rect x="28" y="36" width="64" height="12" rx="6" fill="#FF9F1C" '+ST+' stroke-width="4.5"/>'+
    '<circle cx="60" cy="30" r="5" fill="#FF6B6B"/><circle cx="42" cy="34" r="4" fill="#4CC9F0"/><circle cx="78" cy="34" r="4" fill="#6BCB3D"/>'
  );},
  shape(type,color,dashed){
    // sceneSVG 的 k 只能无参调用（artInner 不传参），一旦漏了参数就是画一张「尺寸正确、
    // 内容全空」的图：孩子看到的是两块动物中间一片空白，题也答不了。兜底成实心圆
    if(!type) type = 'circle';
    const fill = dashed ? 'rgba(74,59,50,.08)' : (color||'#FF6B6B');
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
  // 皮球：离地一点、底下带影子，故事里它一直在弹，贴死地面反而不像
  ball(color='#FF6B6B'){ return svgWrap(
    '<ellipse cx="60" cy="112" rx="26" ry="6" fill="'+INK+'" opacity=".16"/>'+
    '<circle cx="60" cy="58" r="38" fill="'+color+'" '+ST+'/>'+
    '<path d="M26 44 Q60 58 94 44 M26 72 Q60 58 94 72" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'+
    '<ellipse cx="46" cy="42" rx="8" ry="10" fill="#fff" opacity=".45" transform="rotate(-20 46 42)"/>'
  );},
  // 小夜灯：一盏压得很低的小灯，外面套一圈橘色光晕；灯座画到格子最底，摆在地上才不虚
  lamp(){ return svgWrap(
    '<circle cx="60" cy="76" r="42" fill="#FFC53D" opacity=".22"/>'+
    '<circle cx="60" cy="82" r="32" fill="#FFB703" opacity=".3"/>'+
    '<path d="M32 96 Q32 56 60 56 Q88 56 88 96 Z" fill="#FFF3D6" '+ST+'/>'+
    '<path d="M46 92 Q46 68 60 68 Q74 68 74 92 Z" fill="#FFC53D" opacity=".85"/>'+
    '<rect x="26" y="94" width="68" height="12" rx="6" fill="#9B5DE5" '+ST+' stroke-width="4"/>'+
    '<rect x="24" y="104" width="72" height="14" rx="6" fill="#8A5A33" '+ST+' stroke-width="4"/>'+
    '<circle cx="80" cy="100" r="4" fill="#FF6B6B"/>'
  );},
  // 分成三份：三牙切好的桃子并排摆着，顶上带一片叶子保住「桃子」的身份。
  // 画成一整个桃子看不出「分」，画成花瓣样孩子就不认得了，所以每牙都是平底+圆底
  share(){
    // 整组往下挪：场景里摆位按「盒子底边贴地面」算，墨迹只画到 92/120 的话，
    // 图形会悬在地面上方一截，而落地自检量的是盒子不是墨迹，报不出来
    const seg = (cx,fill) => '<path d="M'+(cx-14)+' 62 L'+(cx+14)+' 62 A14 40 0 0 1 '+(cx-14)+' 62 Z" fill="'+fill+'" '+ST+' stroke-width="4"/>'+
      '<path d="M'+(cx-8)+' 68 L'+(cx+8)+' 68 A8 28 0 0 1 '+(cx-8)+' 68 Z" fill="#FFF3D6" opacity=".55"/>';
    return svgWrap(
      seg(26,'#FF9FB2')+seg(60,'#FFB3C6')+seg(94,'#FF9FB2')+
      '<path d="M60 62 Q57 49 67 44 Q72 56 63 62 Z" fill="#6BCB3D" '+ST+' stroke-width="4"/>'+
      '<path d="M14 110 H106" stroke="'+INK+'" stroke-width="4" stroke-linecap="round" opacity=".3"/>'
    );
  },
  // 水龙头：off 的时候滴水都没有，配「先关掉」那道题；场景里用得上开着的样子。
  // 原来画的是横一根竖一根两根管子加一个红点，孩子认不出是龙头，改成贴墙的金属管+顶上红色把手+朝下的出水口
  tap(off){
    const pipe = '<path d="M26 42 H74 V66" fill="none" stroke="'+INK+'" stroke-width="22" stroke-linecap="round"/>'+
                 '<path d="M26 42 H74 V66" fill="none" stroke="#C6D3E3" stroke-width="14" stroke-linecap="round"/>';
    return svgWrap(
      '<rect x="12" y="26" width="16" height="32" rx="6" fill="#9FB2C6" '+ST+' stroke-width="4"/>'+
      pipe+
      '<path d="M52 40 V24" stroke="'+INK+'" stroke-width="9" stroke-linecap="round"/>'+
      '<rect x="36" y="12" width="32" height="14" rx="7" fill="#FF6B6B" '+ST+' stroke-width="4"/>'+
      '<rect x="65" y="62" width="18" height="12" rx="4" fill="#9FB2C6" '+ST+' stroke-width="4"/>'+
      (off ? '<ellipse cx="46" cy="112" rx="30" ry="5" fill="'+INK+'" opacity=".12"/>' :
        '<path d="M74 76 Q74 94 74 104" stroke="#4CC9F0" stroke-width="9" stroke-linecap="round" fill="none"/>'+
        '<ellipse cx="74" cy="110" rx="26" ry="8" fill="#4CC9F0" opacity=".6"/>'+
        '<circle cx="104" cy="102" r="4.5" fill="#4CC9F0"/>')
    );},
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
  // 云原来只有白色填充、没有描边：在蓝天里没问题，被拿去当答题选项就成了一块看不见的空白
  // （奶油底色和白色几乎同亮度）。补一圈淡蓝描边，两种底色都看得见。
  // 描边要画两遍：先带边画一遍，再用无边的白填充盖一遍，不然几个椭圆互相压着的内线会露出来
  cloud(){
    const shapes = ['<ellipse cx="42" cy="40" rx="26" ry="18"/>','<ellipse cx="70" cy="34" rx="22" ry="16"/>',
                    '<ellipse cx="88" cy="44" rx="18" ry="12"/>','<rect x="30" y="38" width="70" height="18" rx="9"/>'];
    const edge = 'stroke="#5C87B5" stroke-width="5" ', fill = 'stroke="none" ';
    return svgWrap(shapes.map(s=>s.replace('/>', ' fill="#EAF4FF" '+edge+'/>')).join('')+
                   shapes.map(s=>s.replace('/>', ' fill="#EAF4FF" '+fill+'/>')).join(''),'0 0 120 64');
  },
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
    '<path d="M112 80 Q120 71 118 57" fill="none" stroke="'+INK+'" stroke-width="3.5" stroke-linecap="round"/>'+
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
    '<circle cx="60" cy="110" r="7" fill="#FF9F1C" '+ST+' stroke-width="4"/>'+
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
    [18,32,50,70,88,102].map((x,i)=>'<path d="M'+(58+(x-58)*.18).toFixed(1)+' 110 Q'+(x*.72+16).toFixed(1)+' 74 '+(x+(i%2?14:-14))+' 30" fill="none" stroke="#4E9C28" stroke-width="7" stroke-linecap="round"/>').join('')+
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
  );},
  elephant(){ return svgWrap(   // 大象：长鼻子往下卷，两只大耳朵，牙是白的
    '<path d="M22 58 Q10 64 12 76" fill="none" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M32 86 L30 112 M48 90 L47 112 M68 88 L70 112 M84 82 L88 106" stroke="'+INK+'" stroke-width="14" stroke-linecap="round"/>'+
    '<path d="M32 86 L30 112 M48 90 L47 112 M68 88 L70 112 M84 82 L88 106" stroke="#B9C4CE" stroke-width="8" stroke-linecap="round"/>'+
    '<ellipse cx="54" cy="66" rx="36" ry="25" fill="#B9C4CE" '+ST+'/>'+
    '<circle cx="88" cy="56" r="23" fill="#B9C4CE" '+ST+'/>'+
    '<path d="M80 34 Q60 30 58 50 Q58 68 78 62 Z" fill="#9AA8B4" '+ST+' stroke-width="4"/>'+
    '<path d="M98 72 Q108 88 100 100 Q94 110 82 106" fill="none" stroke="'+INK+'" stroke-width="16" stroke-linecap="round"/>'+
    '<path d="M98 72 Q108 88 100 100 Q94 110 82 106" fill="none" stroke="#B9C4CE" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M90 78 Q98 86 104 82" fill="none" stroke="#FFF8F0" stroke-width="6" stroke-linecap="round"/>'+
    '<circle cx="92" cy="50" r="3.4" fill="'+INK+'"/>'
  );},
  // 下面三个是汉字岛第三批要用的实物：鼎、弓、羽毛，都是「画得出实物、甲骨文也真这么画」的
  ding(){ return svgWrap(   // 鼎：两只立耳、方口、圆肚子、三条腿，耳和腿都贴着盒底不浮着
    '<path d="M36 34 V22 Q44 14 52 22 V34" fill="none" stroke="'+INK+'" stroke-width="6" stroke-linecap="round"/>'+
    '<path d="M68 34 V22 Q76 14 84 22 V34" fill="none" stroke="'+INK+'" stroke-width="6" stroke-linecap="round"/>'+
    '<rect x="22" y="32" width="76" height="13" rx="6" fill="#9AA8B4" '+ST+' stroke-width="4"/>'+
    '<path d="M28 45 Q28 90 60 90 Q92 90 92 45 Z" fill="#B8C4CE" '+ST+'/>'+
    '<path d="M32 58 Q60 68 88 58" fill="none" stroke="#6E5238" stroke-width="4" stroke-linecap="round"/>'+
    '<circle cx="44" cy="70" r="3.4" fill="#6E5238"/><circle cx="76" cy="70" r="3.4" fill="#6E5238"/>'+
    '<path d="M36 88 L30 110 M60 90 L60 112 M84 88 L90 110" stroke="'+INK+'" stroke-width="13" stroke-linecap="round"/>'+
    '<path d="M36 88 L30 110 M60 90 L60 112 M84 88 L90 110" stroke="#8A9BAE" stroke-width="7" stroke-linecap="round"/>'
  );},
  bow(){ return svgWrap(   // 弓：一张弯弓配一根弦，箭搭在上面、箭头朝右
    '<path d="M42 10 Q112 60 42 110" fill="none" stroke="'+INK+'" stroke-width="15" stroke-linecap="round"/>'+
    '<path d="M42 10 Q112 60 42 110" fill="none" stroke="#B07B4F" stroke-width="9" stroke-linecap="round"/>'+
    '<path d="M42 13 V107" fill="none" stroke="#FFF8F0" stroke-width="3.5"/>'+
    '<circle cx="42" cy="12" r="5" fill="#8A5A33" '+ST+' stroke-width="3"/>'+
    '<circle cx="42" cy="108" r="5" fill="#8A5A33" '+ST+' stroke-width="3"/>'+
    '<path d="M22 60 H82" stroke="#8A5A33" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M82 51 L99 60 L82 69 Z" fill="#9AA8B4" '+ST+' stroke-width="3"/>'+
    '<path d="M22 54 L13 47 M22 66 L13 73" stroke="#FF6B6B" stroke-width="4" stroke-linecap="round"/>'
  );},
  feather(){   // 羽毛：一根画在左半边再镜像成一对，两半各占一边才像「羽」字的左右
    const f =
      '<path d="M32 18 Q56 34 52 60 Q48 88 28 106" fill="none" stroke="#8FD3FF" stroke-width="16" stroke-linecap="round" opacity=".55"/>'+
      '<path d="M32 18 Q54 32 51 58 Q48 84 28 104" fill="none" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'+
      '<path d="M34 34 L50 30 M35 50 L52 48 M36 66 L50 66 M33 82 L45 84" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>';
    return svgWrap('<g>'+f+'</g><g transform="translate(120,0) scale(-1,1)">'+f+'</g>');
  },
  ge(){ return svgWrap(   // 戈：青铜「横刃 + 长柄」的兵器，跟 sword（剑）不是一样东西
    '<path d="M56 10 V110" stroke="'+INK+'" stroke-width="17" stroke-linecap="round"/>'+
    '<path d="M56 10 V110" stroke="#B07B4F" stroke-width="11" stroke-linecap="round"/>'+
    '<path d="M52 20 H94" stroke="'+INK+'" stroke-width="15" stroke-linecap="round"/>'+
    '<path d="M52 20 H94" stroke="#9AA8B4" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M88 12 L108 20 L88 29 Z" fill="#C8D3DD" '+ST+' stroke-width="3.5"/>'+
    '<path d="M50 34 L64 34 L60 46 L54 46 Z" fill="#9AA8B4" '+ST+' stroke-width="3"/>'+
    '<path d="M56 96 L47 112 M56 96 L65 112" stroke="#8A5A33" stroke-width="5" stroke-linecap="round"/>'
  );},
  shell(){ return svgWrap(   // 贝：甲骨文「贝」就是照着海贝画的——两头尖、中间一条缝、缝两边带齿
    '<path d="M60 18 Q36 28 34 60 Q32 90 46 104 Q60 110 74 104 Q88 90 86 60 Q84 28 60 18 Z" fill="#FFF3D9" '+ST+'/>'+
    '<path d="M60 26 V98" stroke="'+INK+'" stroke-width="5" stroke-linecap="round" fill="none"/>'+
    '<path d="M47 40 L57 44 M73 40 L63 44 M45 58 L57 62 M75 58 L63 62 M47 76 L57 79 M73 76 L63 79" stroke="#B07B4F" stroke-width="4" stroke-linecap="round" fill="none"/>'+
    '<path d="M53 19 L48 10 M67 19 L72 10 M53 101 L48 110 M67 101 L72 110" stroke="'+INK+'" stroke-width="5" stroke-linecap="round" fill="none"/>'
  );},
  cart(){ return svgWrap(   // 车：两个带辐的轮 + 中间一个车厢，跟甲骨文「车」同一副架子
    '<path d="M60 30 V14 M44 14 H76" stroke="'+INK+'" stroke-width="13" stroke-linecap="round" fill="none"/>'+
    '<path d="M60 30 V14 M44 14 H76" stroke="#B07B4F" stroke-width="8" stroke-linecap="round" fill="none"/>'+
    '<rect x="32" y="32" width="56" height="36" rx="9" fill="#EFC79A" '+ST+'/>'+
    '<path d="M32 46 H88" stroke="#B07B4F" stroke-width="4" stroke-linecap="round"/>'+
    '<circle cx="30" cy="84" r="19" fill="#FFF3D9" '+ST+'/><circle cx="90" cy="84" r="19" fill="#FFF3D9" '+ST+'/>'+
    '<path d="M30 65 V103 M11 84 H49 M90 65 V103 M71 84 H109" stroke="#8A5A33" stroke-width="4" stroke-linecap="round" fill="none"/>'+
    '<circle cx="30" cy="84" r="4" fill="#8A5A33"/><circle cx="90" cy="84" r="4" fill="#8A5A33"/>'
  );},
  baby(){ return svgWrap(   // 子：甲骨文像个大脑袋、两只手伸出来、身子裹在襁褓里的宝宝
    '<path d="M40 62 Q60 54 80 62 L74 100 Q60 108 46 100 Z" fill="#DFF6FF" '+ST+'/>'+
    '<path d="M46 70 Q28 66 22 54" stroke="'+INK+'" stroke-width="17" stroke-linecap="round" fill="none"/>'+
    '<path d="M46 70 Q28 66 22 54" stroke="#FFD9B3" stroke-width="11" stroke-linecap="round" fill="none"/>'+
    '<path d="M74 70 Q92 66 98 54" stroke="'+INK+'" stroke-width="17" stroke-linecap="round" fill="none"/>'+
    '<path d="M74 70 Q92 66 98 54" stroke="#FFD9B3" stroke-width="11" stroke-linecap="round" fill="none"/>'+
    '<circle cx="60" cy="36" r="23" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M56 14 Q60 7 66 13" stroke="'+INK+'" stroke-width="4" stroke-linecap="round" fill="none"/>'+
    '<circle cx="52" cy="34" r="3.2" fill="'+INK+'"/><circle cx="68" cy="34" r="3.2" fill="'+INK+'"/>'+
    '<path d="M52 43 Q60 50 68 43" stroke="'+INK+'" stroke-width="4" stroke-linecap="round" fill="none"/>'+
    '<path d="M48 78 H72" stroke="#4CC9F0" stroke-width="5" stroke-linecap="round"/>'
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
  // 星/心/口 三字的墨迹原本浮在格子上半截，盒底空一大块；整组下移贴近底线（其余字形不动）
  '星': '<g transform="translate(0,8)">'+gr(40,14,40,32,12)+gp('M46 30 H74',4)+gp('M42 58 H78',4)+gp('M60 50 V92')+gp('M46 74 H74',4)+gp('M32 92 H88',4)+'</g>',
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
  '心': '<g transform="translate(0,8)">'+gp('M24 48 Q28 84 60 92 Q90 96 96 62',5)+gd(34,38,5)+gd(60,30,5)+gd(84,38,5)+'</g>',
  '口': '<g transform="translate(0,12)">'+gr(28,34,64,54,16)+'</g>',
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
  '果': gr(38,14,44,40,10)+gp('M60 14 V54',4)+gp('M38 34 H82',4)+gp('M60 54 V106')+gp('M60 70 Q44 90 26 100',5)+gp('M60 70 Q76 90 94 100',5),
  // 下面 7 个是第二批：先挑甲骨文本来就画得成、又能跟今字对上骨架的（鹿角/燕尾/龟壳/鼠牙/虎口/象鼻）
  '马': gp('M34 12 L30 22 M48 10 L45 21 M62 11 L61 21',3.5)+gp('M28 22 H86 Q94 24 90 34',5)+gd(78,34,4)+
        gp('M86 36 Q82 56 62 60 Q42 64 40 84',5)+gp('M56 66 L52 92 M74 62 L78 88',4)+
        gp('M22 96 H96',5)+gp('M92 74 Q106 84 100 98',4),
  '鹿': gp('M46 30 Q38 18 28 14 M38 22 L28 26',4)+gp('M74 30 Q82 18 92 14 M82 22 L92 26',4)+
        gp('M22 42 H98',5)+gp('M30 42 L22 74',4)+gr(42,50,38,28,9)+gp('M46 64 H76',4)+
        gp('M48 78 L44 104',4)+gp('M72 78 L78 104',4)+gp('M86 84 Q96 98 84 106',4),
  '燕': gp('M42 12 V32 M60 10 V34 M78 12 V32',4)+gp('M34 22 H86',4)+gr(46,38,28,20,8)+
        gp('M40 60 Q24 70 18 88',5)+gp('M80 60 Q96 70 102 88',5)+
        gp('M52 58 L46 84',4)+gp('M68 58 L74 84',4)+gd(42,98,4)+gd(56,104,4)+gd(70,102,4)+gd(84,96,4),
  '龟': gc(60,16,8,4)+gp('M60 24 V36',4)+gr(34,38,52,40,12)+gp('M60 38 V78 M34 58 H86',4)+
        gp('M36 44 L20 32',4)+gp('M84 44 L100 32',4)+gp('M36 72 L20 86',4)+gp('M84 72 L100 86',4)+
        gp('M60 78 V100 Q60 108 50 106',4),
  '鼠': gc(36,30,12,4)+gd(40,27,3.5)+gp('M28 40 L25 56 M38 42 L37 58',4)+
        gr(52,24,46,36,14)+gp('M62 60 L58 78 M82 60 L86 78',4)+
        gp('M98 40 Q112 54 98 70 Q84 84 62 88',5)+gp('M50 88 Q54 104 78 100',4)+gd(40,100,4)+gd(64,108,4),
  '虎': gp('M20 14 H94',4)+gp('M30 14 L22 34',4)+gr(34,24,52,26,10)+gp('M40 44 H80',4)+
        gp('M46 44 L44 54 M66 44 L68 54',3.5)+
        gp('M38 62 Q60 72 84 62',5)+gp('M50 60 L46 74 M66 64 L64 78 M80 60 L82 74',3.5)+
        gp('M44 74 L38 100',4)+gp('M78 72 L84 96',4)+gp('M88 66 Q106 76 98 96',4)+gp('M28 100 H52',4),
  '象': gp('M34 12 L24 26',4)+gp('M30 22 H76',4)+gp('M46 28 Q28 44 34 62 Q38 76 30 88',5)+gd(54,36,3.5)+
        gr(48,30,40,34,12)+gp('M54 46 H82',4)+gp('M48 64 L44 92 M74 64 L78 92',4)+
        gp('M88 56 Q104 66 98 82',4)+gp('M36 96 H60',4)+gp('M64 96 L92 100',4),
  // 第三批 6 个：犬豕戈是「家里画得出实物」的，鼎弓羽跟新画的实物同一副架子
  '犬': gp('M24 42 H92',5)+gp('M62 16 L36 100',5)+gp('M62 16 L88 98',5)+
        gp('M78 20 L92 10',4)+gp('M52 10 L46 2 M68 10 L74 2',3.5)+gd(60,16,4)+
        gp('M40 62 L26 68 M76 64 L90 70',3.5),
  '豕': gp('M24 32 H86',5)+gp('M56 12 L40 92',5)+gp('M70 26 Q90 52 80 84 Q76 100 62 104',5)+
        gp('M38 46 L22 52 M40 68 L24 78',4)+gp('M74 46 L92 50 M72 70 L92 78',4)+
        gp('M30 14 L24 4 M44 12 L48 2',3.5)+gd(34,18,3.5),
  '戈': gp('M26 36 H88',5)+gp('M72 20 Q92 48 84 80 Q80 100 64 106',5)+
        gp('M60 36 L36 18',5)+gp('M52 42 L38 54 M46 56 L34 66',4)+gd(80,30,4),
  '鼎': gp('M38 14 V30 M74 14 V30 M30 30 H82',4)+gr(34,32,46,36,6)+
        gp('M44 40 V60 M60 40 V60 M72 40 V60',3)+
        gp('M40 70 L34 102 M60 70 V104 M78 70 L84 102',5),
  '弓': gp('M38 14 Q78 30 74 56 Q70 80 36 104',5)+gp('M38 16 L38 102',3.5)+
        gp('M30 14 H48 M30 104 H48',4)+gp('M64 40 L82 36 M62 74 L82 78',3.5),
  '羽': gp('M20 22 Q44 30 42 52 Q40 76 20 100',5)+gp('M26 40 L44 38 M26 62 L42 64',3.5)+
        gp('M66 22 Q90 30 88 52 Q86 76 66 100',5)+gp('M72 40 L90 38 M72 62 L88 64',3.5),
  // 第四批：贝车是「照着物件描」的，林是两个木并排，齿止在上口在下，子是个挥手的宝宝
  '贝': gp('M60 14 Q36 26 34 58 Q32 88 46 104 Q60 110 74 104 Q88 88 86 58 Q84 26 60 14',5)+
        gp('M60 22 V98',4)+
        gp('M47 38 L57 42 M73 38 L63 42 M45 58 L57 62 M75 58 L63 62 M47 78 L57 81 M73 78 L63 81',3.5)+
        gp('M53 15 L47 6 M67 15 L73 6 M53 103 L48 112 M67 103 L72 112',3.5),
  '车': gc(28,80,17,5)+gc(92,80,17,5)+
        gp('M28 63 V97 M11 80 H45 M92 63 V97 M75 80 H109',3)+
        gr(42,40,36,32,8)+gp('M42 56 H78',4)+
        gp('M60 40 V16 M44 16 H76',5),
  // 甲骨文「虹」是两条并排拱起身子的虫，各有一个圆脑袋一条分叉的尾巴
  '虹': gp('M24 104 Q20 62 36 44 Q46 34 50 20',5)+gd(51,17,4.5)+gp('M24 104 L17 111 M24 104 L32 110',3.5)+
        gp('M96 20 Q100 62 84 80 Q74 90 70 104',5)+gd(95,17,4.5)+gp('M70 104 L63 111 M70 104 L78 110',3.5),
  '林': gp('M32 20 V102',5)+gp('M12 46 H52',4)+gp('M32 62 Q20 82 10 96',4)+gp('M32 62 Q44 82 54 96',4)+
        gp('M88 20 V102',5)+gp('M68 46 H108',4)+gp('M88 62 Q76 82 66 96',4)+gp('M88 62 Q100 82 110 96',4),
  '齿': gp('M60 12 V50',4)+gp('M42 16 V50',4)+gp('M78 16 V50',4)+gp('M34 50 H86',4)+
        gp('M32 60 V94 Q32 106 44 106 H76 Q88 106 88 94 V60',5)+gd(48,80,4.5)+gd(72,80,4.5),
  '子': gc(60,26,15,5)+gp('M30 52 H90',5)+gp('M30 52 L24 44 M90 52 L96 44',4)+
        gp('M60 41 V86',5)+gp('M60 66 Q46 84 36 104',4)+gp('M60 66 Q74 84 84 104',4)+
        gp('M44 96 H76',4)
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
  // 分一分的筐：底画到 112 贴住盒底，不然浮在格子上半截，_float-check 只看盒子看不出这种空
  basket(color='#E8A87C'){ return svgWrap(
    '<path d="M20 52 Q60 42 100 52 L90 104 Q60 114 30 104 Z" fill="'+color+'" '+ST+'/>'+
    '<ellipse cx="60" cy="52" rx="40" ry="12" fill="#F3D9B8" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="60" cy="52" rx="29" ry="7" fill="#B07B4F" stroke="none"/>'+
    '<path d="M27 74 Q60 84 93 74 M29 90 Q60 100 91 90" fill="none" stroke="#B07B4F" stroke-width="4.5" stroke-linecap="round"/>'+
    '<path d="M44 62 L42 106 M60 64 L60 112 M76 62 L78 106" fill="none" stroke="#B07B4F" stroke-width="3.5" stroke-linecap="round" opacity=".65"/>'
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
    '<path d="M27 58 L19 41 M37 58 L44 39" stroke="'+INK+'" stroke-width="4" stroke-linecap="round"/>'+
    '<circle cx="19" cy="41" r="3" fill="'+INK+'"/><circle cx="44" cy="39" r="3" fill="'+INK+'"/>'+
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
  princess(){ return svgWrap(   // 公主：金冠、长发、粉裙子
    '<path d="M60 44 L30 104 H90 Z" fill="#FF9EC4" '+ST+'/>'+
    '<path d="M60 46 L44 104 M60 46 L60 104 M60 46 L76 104" stroke="#FF70A6" stroke-width="3.5" opacity=".7"/>'+
    '<path d="M48 56 L36 76 M72 56 L84 76" stroke="'+INK+'" stroke-width="12" stroke-linecap="round"/>'+
    '<path d="M48 56 L36 76 M72 56 L84 76" stroke="#FFD9B3" stroke-width="8" stroke-linecap="round"/>'+
    '<circle cx="60" cy="34" r="17" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M42 34 Q42 8 60 8 Q78 8 78 34 Q70 22 60 22 Q50 22 42 34" fill="#8A5A33" '+ST+' stroke-width="4"/>'+
    '<path d="M44 26 Q40 52 34 58 M76 26 Q80 52 86 58" fill="none" stroke="#8A5A33" stroke-width="7" stroke-linecap="round"/>'+
    '<path d="M48 14 L52 24 L60 10 L68 24 L72 14 L74 26 H46 Z" fill="#FFC53D" '+ST+' stroke-width="3"/>'+
    '<circle cx="54" cy="36" r="2.8" fill="'+INK+'"/><circle cx="66" cy="36" r="2.8" fill="'+INK+'"/>'+
    '<path d="M55 44 Q60 49 65 44" fill="none" '+ST+' stroke-width="3"/>'+
    '<ellipse cx="46" cy="42" rx="4" ry="3" fill="#FF70A6" opacity=".5"/><ellipse cx="74" cy="42" rx="4" ry="3" fill="#FF70A6" opacity=".5"/>'
  );},
  prince(){ return svgWrap(   // 王子：蓝外套、红披风、小金冠
    '<path d="M36 50 Q20 62 18 100 L36 104 Z" fill="#E63946" '+ST+' stroke-width="4"/>'+
    '<path d="M60 46 L38 104 H82 Z" fill="#4361EE" '+ST+'/>'+
    '<path d="M60 54 V96 M52 60 H68" stroke="#FFC53D" stroke-width="3" opacity=".8"/>'+
    '<path d="M50 58 L42 78 M70 58 L78 78" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
    '<path d="M50 58 L42 78 M70 58 L78 78" stroke="#FFD9B3" stroke-width="7" stroke-linecap="round"/>'+
    '<circle cx="60" cy="32" r="15" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M45 30 Q46 12 60 12 Q74 12 75 30 Q70 20 60 20 Q50 20 45 30" fill="#8A5A33" '+ST+' stroke-width="4"/>'+
    '<path d="M48 18 L51 26 L58 16 L64 26 L70 16 L72 28 H46 Z" fill="#FFC53D" '+ST+' stroke-width="3"/>'+
    '<circle cx="55" cy="34" r="2.6" fill="'+INK+'"/><circle cx="65" cy="34" r="2.6" fill="'+INK+'"/>'+
    '<path d="M56 41 Q60 45 64 41" fill="none" '+ST+' stroke-width="3"/>'
  );},
  queen(){ return svgWrap(   // 王后：紫裙、黑发、高冠
    '<path d="M60 42 L28 104 H92 Z" fill="#7B2CBF" '+ST+'/>'+
    '<path d="M44 46 L60 60 L76 46 L70 40 H50 Z" fill="#C77DFF" '+ST+' stroke-width="4"/>'+
    '<circle cx="60" cy="28" r="15" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M43 30 Q42 6 60 6 Q78 6 77 30 Q72 16 60 16 Q48 16 43 30" fill="#2B2A5E" '+ST+' stroke-width="4"/>'+
    '<path d="M46 16 L48 6 L54 14 L60 4 L66 14 L72 6 L74 16 Z" fill="#FFC53D" '+ST+' stroke-width="3"/>'+
    '<circle cx="54" cy="30" r="2.6" fill="'+INK+'"/><circle cx="66" cy="30" r="2.6" fill="'+INK+'"/>'+
    '<path d="M50 24 L57 27 M70 24 L63 27" stroke="'+INK+'" stroke-width="2.5" stroke-linecap="round"/>'+
    '<path d="M55 40 H65" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/>'
  );},
  hunter(){ return svgWrap(   // 猎人：绿外套、宽檐帽
    '<path d="M60 44 L38 104 H82 Z" fill="#2A9D8F" '+ST+'/>'+
    '<path d="M38 78 H82" stroke="#8A5A33" stroke-width="8"/>'+
    '<rect x="54" y="74" width="12" height="10" rx="2" fill="#FFC53D" '+ST+' stroke-width="2.5"/>'+
    '<path d="M50 58 L40 80 M70 58 L80 80" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
    '<path d="M50 58 L40 80 M70 58 L80 80" stroke="#FFD9B3" stroke-width="7" stroke-linecap="round"/>'+
    '<circle cx="60" cy="32" r="14" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M42 22 H78" stroke="'+INK+'" stroke-width="8" stroke-linecap="round"/>'+
    '<path d="M46 22 Q48 6 60 6 Q72 6 74 22 Z" fill="#8A5A33" '+ST+' stroke-width="4"/>'+
    '<circle cx="55" cy="34" r="2.6" fill="'+INK+'"/><circle cx="65" cy="34" r="2.6" fill="'+INK+'"/>'+
    '<path d="M56 41 Q60 45 64 41" fill="none" '+ST+' stroke-width="3"/>'
  );},
  dwarf(){ return svgWrap(   // 小矮人：红尖帽、大白胡子、短身子
    '<rect x="38" y="58" width="44" height="46" rx="12" fill="#4CC9F0" '+ST+'/>'+
    '<rect x="38" y="84" width="44" height="9" fill="#8A5A33"/>'+
    '<circle cx="60" cy="88" r="4.5" fill="#FFC53D" '+ST+' stroke-width="2"/>'+
    '<circle cx="60" cy="42" r="16" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M44 44 Q46 76 60 82 Q74 76 76 44 Q68 54 60 54 Q52 54 44 44" fill="#F1F1F1" '+ST+' stroke-width="4"/>'+
    '<path d="M42 32 L60 4 L78 32 Z" fill="#E63946" '+ST+' stroke-width="4"/>'+
    '<circle cx="53" cy="36" r="2.6" fill="'+INK+'"/><circle cx="67" cy="36" r="2.6" fill="'+INK+'"/>'+
    '<ellipse cx="60" cy="46" rx="5" ry="4" fill="#FFB0B0" '+ST+' stroke-width="2.5"/>'
  );},
  wolf(){ return svgWrap(   // 大灰狼：尖耳、长嘴、灰尾巴
    '<path d="M36 34 L30 6 L56 24 Z" fill="#9AA3B2" '+ST+' stroke-width="4"/>'+
    '<path d="M72 24 L96 8 L92 36 Z" fill="#9AA3B2" '+ST+' stroke-width="4"/>'+
    '<circle cx="58" cy="54" r="30" fill="#B0B7C3" '+ST+'/>'+
    '<ellipse cx="82" cy="66" rx="22" ry="14" fill="#E5E9F0" '+ST+' stroke-width="4"/>'+
    '<ellipse cx="100" cy="62" rx="6" ry="5" fill="'+INK+'"/>'+
    '<path d="M74 76 L80 84 L86 76" fill="none" '+ST+' stroke-width="3"/>'+
    '<circle cx="48" cy="48" r="3.4" fill="'+INK+'"/><circle cx="64" cy="46" r="3.4" fill="'+INK+'"/>'+
    '<path d="M36 60 Q42 64 48 60" fill="none" '+ST+' stroke-width="3"/>'+
    '<path d="M34 78 Q22 96 12 92" fill="none" stroke="#B0B7C3" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M34 78 Q22 96 12 92" fill="none" stroke="'+INK+'" stroke-width="3" stroke-linecap="round" opacity=".5"/>'
  );},
  grandma(){ return svgWrap(   // 外婆：白发髻、圆眼镜、粉披肩
    '<path d="M60 48 L34 104 H86 Z" fill="#E9AEC2" '+ST+'/>'+
    '<path d="M42 52 Q60 70 78 52 L74 44 H46 Z" fill="#C77DFF" '+ST+' stroke-width="4"/>'+
    '<circle cx="60" cy="30" r="15" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M45 26 Q46 8 60 8 Q74 8 75 26 Q70 16 60 16 Q50 16 45 26" fill="#F1F1F1" '+ST+' stroke-width="4"/>'+
    '<circle cx="60" cy="10" r="7" fill="#F1F1F1" '+ST+' stroke-width="3"/>'+
    '<circle cx="52" cy="31" r="6" fill="none" stroke="'+INK+'" stroke-width="2.5"/>'+
    '<circle cx="68" cy="31" r="6" fill="none" stroke="'+INK+'" stroke-width="2.5"/>'+
    '<path d="M58 31 H62" stroke="'+INK+'" stroke-width="2.5"/>'+
    '<circle cx="52" cy="31" r="1.8" fill="'+INK+'"/><circle cx="68" cy="31" r="1.8" fill="'+INK+'"/>'+
    '<path d="M55 42 Q60 46 65 42" fill="none" '+ST+' stroke-width="3"/>'
  );},
  fairy(){ return svgWrap(   // 仙女：透明翅膀、星星魔杖、蓝裙
    '<ellipse cx="30" cy="52" rx="18" ry="26" fill="#DFF6FF" opacity=".9" '+ST+' stroke-width="3"/>'+
    '<ellipse cx="90" cy="52" rx="18" ry="26" fill="#DFF6FF" opacity=".9" '+ST+' stroke-width="3"/>'+
    '<path d="M60 46 L38 104 H82 Z" fill="#4CC9F0" '+ST+'/>'+
    '<circle cx="60" cy="32" r="14" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M46 30 Q46 12 60 12 Q74 12 74 30 Q68 20 60 20 Q52 20 46 30" fill="#FFC53D" '+ST+' stroke-width="4"/>'+
    '<circle cx="55" cy="34" r="2.5" fill="'+INK+'"/><circle cx="65" cy="34" r="2.5" fill="'+INK+'"/>'+
    '<path d="M56 41 Q60 45 64 41" fill="none" '+ST+' stroke-width="3"/>'+
    '<path d="M74 62 L96 38" stroke="#8A5A33" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M100 28 L103 36 L111 39 L103 42 L100 50 L97 42 L89 39 L97 36 Z" fill="#FFC53D" '+ST+' stroke-width="2"/>'
  );},
  cinderella(){ return svgWrap(   // 灰姑娘：金发、蓝舞裙、小发冠
    '<path d="M60 42 L22 104 H98 Z" fill="#9AD3FF" '+ST+'/>'+
    '<path d="M60 46 L44 104 M60 46 L76 104" stroke="#DFF6FF" stroke-width="3.5" opacity=".9"/>'+
    '<path d="M50 56 L40 74 M70 56 L80 74" stroke="'+INK+'" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M50 56 L40 74 M70 56 L80 74" stroke="#FFD9B3" stroke-width="6.5" stroke-linecap="round"/>'+
    '<circle cx="60" cy="30" r="14" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M46 30 Q46 10 60 10 Q74 10 74 30 Q68 20 60 20 Q52 20 46 30" fill="#FFC53D" '+ST+' stroke-width="4"/>'+
    '<circle cx="60" cy="8" r="7" fill="#FFC53D" '+ST+' stroke-width="3"/>'+
    '<circle cx="55" cy="32" r="2.5" fill="'+INK+'"/><circle cx="65" cy="32" r="2.5" fill="'+INK+'"/>'+
    '<path d="M56 39 Q60 43 64 39" fill="none" '+ST+' stroke-width="3"/>'
  );},
  maid(){ return svgWrap(   // 灰姑娘的旧样子：褐裙、头巾、补丁
    '<path d="M60 44 L32 104 H88 Z" fill="#B07B4F" '+ST+'/>'+
    '<path d="M40 84 H52 V96 H40 Z" fill="#D9A566" stroke="'+INK+'" stroke-width="2.5"/>'+
    '<path d="M50 56 L42 76 M70 56 L78 76" stroke="'+INK+'" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M50 56 L42 76 M70 56 L78 76" stroke="#FFD9B3" stroke-width="6.5" stroke-linecap="round"/>'+
    '<circle cx="60" cy="30" r="14" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M44 30 Q44 10 60 10 Q76 10 76 30 Q60 22 44 30" fill="#E9AEC2" '+ST+' stroke-width="4"/>'+
    '<path d="M44 30 Q40 44 34 48" fill="none" stroke="#E9AEC2" stroke-width="6" stroke-linecap="round"/>'+
    '<circle cx="55" cy="32" r="2.5" fill="'+INK+'"/><circle cx="65" cy="32" r="2.5" fill="'+INK+'"/>'+
    '<path d="M56 39 Q60 43 64 39" fill="none" '+ST+' stroke-width="3"/>'
  );},
  woman(){ return svgWrap(   // 大人：紫裙、棕发（后妈、王后不带冠时都用它）
    '<path d="M60 44 L34 104 H86 Z" fill="#9D4EDD" '+ST+'/>'+
    '<path d="M50 56 L42 78 M70 56 L78 78" stroke="'+INK+'" stroke-width="10" stroke-linecap="round"/>'+
    '<path d="M50 56 L42 78 M70 56 L78 78" stroke="#FFD9B3" stroke-width="6.5" stroke-linecap="round"/>'+
    '<circle cx="60" cy="30" r="14" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M45 30 Q45 8 60 8 Q75 8 75 30 Q68 18 60 18 Q52 18 45 30" fill="#8A5A33" '+ST+' stroke-width="4"/>'+
    '<circle cx="55" cy="32" r="2.5" fill="'+INK+'"/><circle cx="65" cy="32" r="2.5" fill="'+INK+'"/>'+
    '<path d="M56 39 Q60 43 64 39" fill="none" '+ST+' stroke-width="3"/>'
  );},
  castle(){ return svgWrap(   // 城堡：三座塔、城门、旗子
    '<rect x="18" y="38" width="20" height="66" fill="#D5DAE3" '+ST+'/>'+
    '<rect x="82" y="38" width="20" height="66" fill="#D5DAE3" '+ST+'/>'+
    '<rect x="34" y="54" width="52" height="50" fill="#E5E9F0" '+ST+'/>'+
    '<path d="M14 40 L28 16 L42 40 Z" fill="#E63946" '+ST+'/>'+
    '<path d="M78 40 L92 16 L106 40 Z" fill="#E63946" '+ST+'/>'+
    '<path d="M40 56 L52 38 L64 56 L76 38 L88 56 Z" fill="#E63946" '+ST+' stroke-width="4"/>'+
    '<path d="M50 104 V80 Q60 66 70 80 V104 Z" fill="#8A5A33" '+ST+'/>'+
    '<circle cx="28" cy="56" r="4" fill="#4CC9F0" '+ST+' stroke-width="2.5"/>'+
    '<circle cx="92" cy="56" r="4" fill="#4CC9F0" '+ST+' stroke-width="2.5"/>'+
    '<path d="M28 16 V6 M92 16 V6" stroke="'+INK+'" stroke-width="3"/>'+
    '<path d="M28 6 L40 10 L28 14 Z" fill="#FFC53D" '+ST+' stroke-width="2"/>'+
    '<path d="M92 6 L104 10 L92 14 Z" fill="#FFC53D" '+ST+' stroke-width="2"/>'
  );},
  mirror(){ return svgWrap(   // 魔镜：金框、镜面里一张会说话的脸
    '<ellipse cx="60" cy="56" rx="34" ry="42" fill="#FFC53D" '+ST+'/>'+
    '<ellipse cx="60" cy="56" rx="26" ry="34" fill="#DFF6FF" stroke="'+INK+'" stroke-width="3"/>'+
    '<ellipse cx="60" cy="52" rx="14" ry="16" fill="#FFF3E0"/>'+
    '<circle cx="54" cy="50" r="2.5" fill="'+INK+'"/><circle cx="66" cy="50" r="2.5" fill="'+INK+'"/>'+
    '<path d="M55 58 Q60 62 65 58" fill="none" '+ST+' stroke-width="2.5"/>'+
    '<path d="M96 18 L99 26 L107 29 L99 32 L96 40 L93 32 L85 29 L93 26 Z" fill="#fff" stroke="#FFC53D" stroke-width="2"/>'+
    '<path d="M60 104 V112 M48 112 H72" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/>'
  );},
  chest(){ return svgWrap(   // 宝箱：掀开的箱盖、金币和宝石
    '<path d="M22 62 Q60 34 98 62 L92 74 H28 Z" fill="#8A5A33" '+ST+'/>'+
    '<rect x="24" y="66" width="72" height="38" rx="6" fill="#B07B4F" '+ST+'/>'+
    '<path d="M24 84 H96" stroke="#8A5A33" stroke-width="4"/>'+
    '<circle cx="46" cy="64" r="6" fill="#FFC53D" '+ST+' stroke-width="2"/>'+
    '<circle cx="60" cy="60" r="6" fill="#FFC53D" '+ST+' stroke-width="2"/>'+
    '<circle cx="74" cy="64" r="6" fill="#FFC53D" '+ST+' stroke-width="2"/>'+
    '<circle cx="54" cy="72" r="4" fill="#4CC9F0" '+ST+' stroke-width="2"/>'+
    '<circle cx="68" cy="72" r="4" fill="#FF70A6" '+ST+' stroke-width="2"/>'+
    '<rect x="54" y="80" width="12" height="12" rx="2" fill="#FFC53D" '+ST+' stroke-width="2.5"/>'
  );},
  slipper(){ return svgWrap(   // 水晶鞋：玻璃质感、两点闪光
    '<path d="M20 78 Q22 60 40 58 Q58 56 66 68 Q92 72 100 88 Q104 100 88 100 H36 Q22 100 20 90 Z" fill="#DFF6FF" opacity=".95" '+ST+' stroke-width="4"/>'+
    '<path d="M40 60 Q44 76 38 92" fill="none" stroke="#9AD3FF" stroke-width="4"/>'+
    '<path d="M66 70 Q84 78 96 90" fill="none" stroke="#9AD3FF" stroke-width="4"/>'+
    '<path d="M92 58 L95 66 L103 69 L95 72 L92 80 L89 72 L81 69 L89 66 Z" fill="#fff" stroke="#4CC9F0" stroke-width="2"/>'+
    '<circle cx="34" cy="74" r="2" fill="#fff"/><circle cx="74" cy="84" r="2" fill="#fff"/>'
  );},
  carriage(){ return svgWrap(   // 南瓜马车：南瓜车身、金色轮子
    '<ellipse cx="56" cy="62" rx="38" ry="30" fill="#FF9F1C" '+ST+'/>'+
    '<path d="M56 32 V92 M34 40 Q40 62 34 84 M78 40 Q72 62 78 84" fill="none" stroke="#E76F00" stroke-width="4"/>'+
    '<path d="M40 62 Q40 46 56 46 Q72 46 72 62 V78 H40 Z" fill="#FFF3E0" stroke="'+INK+'" stroke-width="3"/>'+
    '<path d="M48 46 Q56 38 64 46" fill="none" stroke="#7B2CBF" stroke-width="3"/>'+
    '<circle cx="32" cy="96" r="11" fill="#8A5A33" '+ST+'/>'+
    '<circle cx="80" cy="96" r="11" fill="#8A5A33" '+ST+'/>'+
    '<circle cx="32" cy="96" r="4" fill="#FFC53D"/><circle cx="80" cy="96" r="4" fill="#FFC53D"/>'+
    '<path d="M94 46 L96 54 L104 56 L96 58 L94 66 L92 58 L84 56 L92 54 Z" fill="#FFC53D" '+ST+' stroke-width="2"/>'
  );},
  cave(){ return svgWrap(   // 山洞：岩石拱门、黑洞口
    '<path d="M10 106 Q12 44 44 24 Q60 12 76 24 Q108 44 110 106 Z" fill="#8B8B99" '+ST+'/>'+
    '<path d="M38 106 Q40 66 60 58 Q80 66 82 106 Z" fill="#2B2A3E" stroke="'+INK+'" stroke-width="3"/>'+
    '<path d="M22 84 Q34 80 40 88 M80 74 Q90 72 96 82" fill="none" stroke="#6B6B7B" stroke-width="4" stroke-linecap="round"/>'+
    '<path d="M24 106 Q30 96 42 100" fill="none" stroke="#6B6B7B" stroke-width="4" stroke-linecap="round"/>'
  );},
  bandit(){ return svgWrap(   // 强盗：黑头巾、红蒙面、深色衣
    '<path d="M60 44 L34 104 H86 Z" fill="#3A3A4E" '+ST+'/>'+
    '<path d="M34 78 H86" stroke="#2B2A3E" stroke-width="7"/>'+
    '<path d="M50 56 L40 80 M70 56 L80 80" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
    '<path d="M50 56 L40 80 M70 56 L80 80" stroke="#C98A4B" stroke-width="7" stroke-linecap="round"/>'+
    '<circle cx="60" cy="30" r="14" fill="#C98A4B" '+ST+'/>'+
    '<path d="M44 28 Q44 10 60 10 Q76 10 76 28 Q60 20 44 28" fill="#2B2A3E" '+ST+' stroke-width="4"/>'+
    '<path d="M44 30 H76 V38 H44 Z" fill="#E63946" stroke="'+INK+'" stroke-width="2.5"/>'+
    '<circle cx="54" cy="34" r="2.4" fill="#fff"/><circle cx="66" cy="34" r="2.4" fill="#fff"/>'+
    '<path d="M52 46 Q60 50 68 46" fill="none" '+ST+' stroke-width="3"/>'
  );},
  redhood(){ return svgWrap(   // 小红帽：红斗篷、红帽子、手里的小篮子
    '<path d="M60 44 Q34 62 30 104 H90 Q86 62 60 44" fill="#E63946" '+ST+'/>'+
    '<path d="M60 44 Q60 78 60 104" stroke="#C1121F" stroke-width="3" opacity=".8"/>'+
    '<circle cx="60" cy="30" r="14" fill="#FFD9B3" '+ST+'/>'+
    '<path d="M42 34 Q42 6 60 6 Q78 6 78 34 Q70 18 60 18 Q50 18 42 34" fill="#E63946" '+ST+' stroke-width="4"/>'+
    '<path d="M42 34 Q34 44 40 52 Q46 44 50 36" fill="#E63946" '+ST+' stroke-width="3"/>'+
    '<circle cx="55" cy="32" r="2.5" fill="'+INK+'"/><circle cx="65" cy="32" r="2.5" fill="'+INK+'"/>'+
    '<path d="M56 39 Q60 43 64 39" fill="none" '+ST+' stroke-width="3"/>'+
    '<path d="M84 70 Q96 70 98 80 Q100 90 88 90 H80 Q76 80 84 70 Z" fill="#D9A566" '+ST+' stroke-width="3"/>'+
    '<path d="M82 74 Q88 78 86 86" fill="none" stroke="#8A5A33" stroke-width="2.5"/>'
  );},
  char(ch, color){
    // 和 shape() 同型的地雷：sceneSVG 走 artInner 是无参调用，漏了参数就在色块上写一个
    // 字面 "undefined"，孩子看到的是什么也说不清。兜底一个字，和 glyph() 一个规矩
    if(!ch) ch = '日';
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
  home:'<path d="M3 11.5 L12 3.5 L21 11.5 M5.5 10.5 V20.5 H18.5 V10.5 M10 20.5 V14.5 H14 V20.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  back:'<path d="M20 12 H5 M11.5 5 L4.5 12 L11.5 19" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  soundOn:'<path d="M4 9.5 H7.5 L12.5 5 V19 L7.5 14.5 H4 Z" fill="currentColor"/><path d="M15.5 9 Q18 12 15.5 15 M18 6.5 Q22 12 18 17.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  soundOff:'<path d="M4 9.5 H7.5 L12.5 5 V19 L7.5 14.5 H4 Z" fill="currentColor"/><path d="M15.5 9.5 L21 15 M21 9.5 L15.5 15" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8 10.5 V7.5 A4 4 0 0 1 16 7.5 V10.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="15.5" r="1.8" fill="currentColor"/>',
  clock:'<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 7.5 V12 L15.5 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  chart:'<path d="M4 20 H20 M7 20 V12 M12 20 V6 M17 20 V9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  shield:'<path d="M12 3 L20 6 V12 C20 17 16.5 20 12 21.5 C7.5 20 4 17 4 12 V6 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M8.5 12 L11 14.5 L15.5 9.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  replay:'<path d="M4.5 12 A7.5 7.5 0 1 1 7 17.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M4.5 12 L2.5 8.5 M4.5 12 L8.5 10.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  sprout:'<path d="M12 21 V11 M12 11 Q12 5 6 4 Q5 10 12 11 M12 13 Q13 7 19 6 Q19 12 12 13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  rocket:'<path d="M12 2.5 Q17 6 17 12 L14.5 16 H9.5 L7 12 Q7 6 12 2.5 Z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 16 L8 20.5 L12 18.5 L16 20.5 L14.5 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  star:'<path d="M12 2.5 L14.6 8.6 L21.2 9.2 L16.2 13.6 L17.7 20.1 L12 16.7 L6.3 20.1 L7.8 13.6 L2.8 9.2 L9.4 8.6 Z" fill="#FFC53D" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  eye:'<path d="M2.5 12 Q12 3.5 21.5 12 Q12 20.5 2.5 12 Z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>',
  hand:'<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M12 7.5 V12 L15 14.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
  heart:'<path d="M12 20.5 C4.5 15 3.2 9.5 7 7.2 C9.6 5.8 12 8 12 9.5 C12 8 14.4 5.8 17 7.2 C20.8 9.5 19.5 15 12 20.5 Z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
  wifiOff:'<path d="M3 3 L21 21 M8.5 8.5 Q12 6.5 15.5 8.5 M5 5.5 Q12 1.5 19 5.5 M9.5 12.5 Q12 11 14.5 12.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><circle cx="12" cy="17" r="1.8" fill="currentColor"/>',
  music:'<path d="M9 18.5 V6 L19 4 V16.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="6.8" cy="18.5" rx="2.8" ry="2.2" fill="currentColor"/><ellipse cx="16.8" cy="16.5" rx="2.8" ry="2.2" fill="currentColor"/>',
  book:'<path d="M4 5 Q8 3.5 12 5 Q16 3.5 20 5 V19 Q16 17.5 12 19 Q8 17.5 4 19 Z M12 5 V19" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
  gear:'<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M12 3.5 V6 M12 18 V20.5 M3.5 12 H6 M18 12 H20.5 M6 6 L7.8 7.8 M16.2 16.2 L18 18 M18 6 L16.2 7.8 M7.8 16.2 L6 18" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
  frame:'<rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="7.5" y="7.5" width="9" height="9" rx="1.8" fill="none" stroke="currentColor" stroke-width="2.2"/>',
  sparkle:'<path d="M12 2.5 L13.8 9.2 L20.5 11 L13.8 12.8 L12 19.5 L10.2 12.8 L3.5 11 L10.2 9.2 Z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
  refresh:'<path d="M4.5 12 A7.5 7.5 0 1 1 7 17.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M4.5 12 L2.5 8.5 M4.5 12 L8.5 10.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  dice:'<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="8.4" cy="8.4" r="1.7" fill="currentColor"/><circle cx="15.6" cy="8.4" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="8.4" cy="15.6" r="1.7" fill="currentColor"/><circle cx="15.6" cy="15.6" r="1.7" fill="currentColor"/>',
  moonI:'<path d="M19 14.5 A8 8 0 1 1 9.5 5 A6.5 6.5 0 0 0 19 14.5 Z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>',
  check:'<path d="M4.5 12.5 L9.5 17.5 L19.5 6.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
  next:'<path d="M7.5 4.5 L19 12 L7.5 19.5 Z" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  pause:'<rect x="6.6" y="4.5" width="3.8" height="15" rx="1.9" fill="currentColor"/><rect x="13.6" y="4.5" width="3.8" height="15" rx="1.9" fill="currentColor"/>',
  talk:'<path d="M3 5.5 H21 V15 H12.5 L8 18.8 V15 H3 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M7 8.8 H17 M7 11.8 H13.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  mic:'<rect x="9" y="2.5" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M5.5 11.5 A6.5 6.5 0 0 0 18.5 11.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M12 18 V21 M8.5 21 H15.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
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

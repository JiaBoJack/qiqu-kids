// 用法：node tools/_edge.mjs [场景名] —— 边界态探针：静音接力、返回键矩阵、星星经济、名字注入、贴纸耗尽、跨天、坏存档、限额边界
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const ROOT = path.join(import.meta.dirname, '..');
const CHROME = (process.env.CHROME_BIN || (typeof process.getBuiltinModule === "function" ? ["C:/Program Files/Google/Chrome/Application/chrome.exe","C:/Program Files (x86)/Google/Chrome/Application/chrome.exe","/usr/bin/chromium-browser","/usr/bin/chromium","/usr/bin/google-chrome","/snap/bin/chromium","/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => process.getBuiltinModule("fs").existsSync(p)) : "chrome") || "chrome");
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const PRELUDE = `<script>
window.__err=[];
window.addEventListener('error',function(e){ __err.push('onerror: '+String(e.message||e.error)); });
window.addEventListener('unhandledrejection',function(e){ __err.push('reject: '+String(e.reason)); });
var oe=console.error; console.error=function(){ __err.push('console: '+[].slice.call(arguments).join(' ').slice(0,140)); try{oe.apply(console,arguments);}catch(x){} };
function typeAns(){ var g=''; try{ g=String(gateAns); }catch(e){} g.split('').forEach(function(ch){ var b=document.querySelector('#gatePad [data-k="'+ch+'"]'); if(b) b.click(); }); }
function guard(ms, fn, out){ setTimeout(function(){ try{ fn(); }catch(e){ out.push('@'+ms+'ms 抛错: '+String(e&&e.message||e)); } },ms); }
function done(out){ var p=document.createElement('pre'); p.id='geo'; p.textContent=JSON.stringify({结果:out,报错:window.__err.slice(0,12)},null,1); document.body.appendChild(p); }
</script>`;

const scen = {
  // 进儿歌详情就自己唱、逐字亮、下一首能接着唱；静音时安静地不开腔
  'rhyme-auto': () => `<script>
  setTimeout(function(){
    var out=[];
    var r=RHYMES.filter(function(x){return x.id==='hama';})[0];
    go('rhyme'); openRhyme(r.id);
    var play=function(){ return document.querySelector('#wrap-rhyme [data-action="r-play"]'); };
    var sc=function(){ return document.querySelector('#wrap-rhyme .read-scene'); };
    out.push('进详情 自动唱='+Rhyme.playing+' 模式='+Rhyme.mode+' 按钮='+play().textContent.trim()+' 场景动='+(!!sc()&&/is-singing/.test(sc().className)));
    setTimeout(function(){
      var lit=document.querySelectorAll('#wrap-rhyme .rc.lit').length;
      var on=document.querySelector('#wrap-rhyme .rhyme-line.on');
      out.push('1.4秒后 亮字='+lit+' 当前句='+(on?on.textContent.slice(0,6):'无')+' 有下一首='+!!document.querySelector('#wrap-rhyme [data-action="r-next"]'));
      document.querySelector('#wrap-rhyme [data-action="r-next"]').click();
      out.push('按下一首 换歌='+(Rhyme.id!==r.id)+' 还在唱='+Rhyme.playing+' 标题='+document.querySelector('#wrap-rhyme .read-title').textContent);
      var ln=[].slice.call(document.querySelectorAll('#wrap-rhyme .rhyme-line'));
      ln[3].click();
      setTimeout(function(){
        var on=[].slice.call(document.querySelectorAll('#wrap-rhyme .rhyme-line')).findIndex(function(e){return e.classList.contains('on');});
        out.push('点第4句 从这句唱 当前句='+on+' 在唱='+Rhyme.playing+' 亮字='+document.querySelectorAll('#wrap-rhyme .rc.lit').length);
        stopRhyme(); S.sound=false; renderSoundBtn(); openRhyme(r.id);
        out.push('静音进详情 在唱='+Rhyme.playing+' 按钮='+play().textContent.trim()+' 场景动='+(!!sc()&&/is-singing/.test(sc().className)));
        S.sound=true; renderSoundBtn();
        completeGame('rhyme', r.id);
        out.push('弹窗有下一首='+!$('#modalNext').hidden);
        $('#modalNext').click();
        out.push('点弹窗下一首 弹窗关='+!$('#celebrate').classList.contains('show')+' 在唱='+Rhyme.playing);
        stopRhyme(); done(out);
      }, 500);
    },1400);
  },300);
  </script>`,

  // 两岁孩子戳哪都能进：开机屏戳小熊就进首页；游戏里 9 秒没动静要自己亮出该点的
  'small-help': () => `<script>
  setTimeout(function(){
    var out=[];
    document.querySelector('#startMascot').click();
    out.push('戳小熊进首页='+(current==='home'));
    S.sound=true; enterGame('colors');
    if(typeof lastSay!=='undefined') lastSay='';
    document.querySelector('#wrap-colors .prompt-mascot').click();
    out.push('戳题目小熊重讲='+(typeof lastSay!=='undefined'&&lastSay.indexOf('气球')>=0));
    S.sound=false; enterGame('colors');
    setTimeout(function(){
      var w=document.querySelector('#wrap-colors');
      var h=w.querySelector('.opt.hint'), right=w.querySelector('[data-correct="1"]');
      out.push('颜色无操作9秒 亮提示='+(!!h)+' 指向正确='+(h===right));
      right.click();
      setTimeout(function(){
        enterGame('order');
        setTimeout(function(){
          var w2=document.querySelector('#wrap-order');
          var hs=[].slice.call(w2.querySelectorAll('.order-item.hint'));
          out.push('排队无操作9秒 提示数='+hs.length+' 指向最小='+(hs.length===1&&+hs[0].dataset.rank===Round.data.order[0]));
          done(out);
        },9000);
      },600);
    },9000);
  },300);
  </script>`,

  // 跟唱自然唱完：按钮要从「停止」落回「再唱一遍」，并结算/弹窗
  'rhyme-settle': () => `<script>
  setTimeout(function(){
    var out=[];
    go('rhyme'); openRhyme('hama');
    setTimeout(function(){
      var btn=document.querySelector('#wrap-rhyme [data-action="r-play"]');
      out.push('唱完 done='+Rhyme.done+' 在唱='+Rhyme.playing+' 按钮='+btn.textContent.trim()+' 弹窗='+$('#celebrate').classList.contains('show'));
      stopRhyme(); done(out);
    },30000);
  },300);
  </script>`,

  // 故事/诗词的插图也能戳：孩子戳画要有回弹，不能像块死图
  'scene-tap': () => `<script>
  setTimeout(function(){
    var out=[];
    var pid=ageList(POEMS,'poem')[0].id; go('poem'); openPoem(pid);
    var ps=document.querySelector('#wrap-poem .read-scene');
    ps.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    out.push('诗词点图回弹='+ps.classList.contains('tapped'));
    var sid=ageList(STORIES,'story')[0].id; go('story'); openStory(sid);
    var ss=document.querySelector('#wrap-story .read-scene');
    ss.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    out.push('故事点图回弹='+ss.classList.contains('tapped'));
    stopPoem(); done(out);
  },300);
  </script>`,

  // 数鱼：一个泡泡一声，不能语音还没数到、鱼已经全破完（原来 820ms 就破一个）
  'count-pace': () => `<script>
  setTimeout(function(){
    var out=[];
    S.age='big'; S.sound=true;
    var rnd=Math.random; Math.random=function(){return .35;};
    enterGame('counting'); Math.random=rnd;
    var w=document.querySelector('#wrap-counting');
    out.push('题 答案='+Round.data.answer);
    w.querySelector('[data-correct="1"]').click();
    var pops=function(){ return w.querySelectorAll('.bubble-slot.pop').length; };
    setTimeout(function(){ out.push('1.2秒 已破='+pops()+'/'+Round.data.answer); },1200);
    setTimeout(function(){ out.push('3.5秒 已破='+pops()+'/'+Round.data.answer); },3500);
    setTimeout(function(){
      out.push('8秒 已破='+pops()+'/'+Round.data.answer+' 轮次='+Round.i+
        ' 气泡='+w.querySelector('.prompt-bubble').textContent.trim());
      done(out);
    },8000);
  },300);
  </script>`,

  // 静音时整首诗是不是按真实朗读时长走（现在进去就自动念，不用按）
  'mute-poem': () => `<script>
  setTimeout(function(){
    S.sound=false; renderSoundBtn(); go('poem');
    var pid=POEMS.filter(function(p){return p.lines.length>=4;})[0].id; openPoem(pid);
    var tl=['进去没按按钮 自动念? playing='+Poem.playing+' 按钮='+$('#wrap-poem [data-action="p-read"]').textContent.trim()];
    var t=0, iv=setInterval(function(){
      t+=400;
      var on=[].slice.call(document.querySelectorAll('#wrap-poem .poem-line')).findIndex(function(e){return e.classList.contains('on');});
      tl.push(t+'ms 播放中='+Poem.playing+' 高亮行='+on+' 按钮='+$('#wrap-poem [data-action="p-read"]').textContent.trim());
      if(t>=12000){ clearInterval(iv);
        var lines=POEMS.find(function(p){return p.id===pid;}).lines.length;
        // 念到一半按暂停，再按继续
        $('#wrap-poem [data-action="p-read"]').click();
        tl.push('按暂停后 playing='+Poem.playing+' 按钮='+$('#wrap-poem [data-action="p-read"]').textContent.trim()+' seq='+Poem.seq);
        $('#wrap-poem [data-action="p-read"]').click();
        tl.push('按继续后 playing='+Poem.playing+' 按钮='+$('#wrap-poem [data-action="p-read"]').textContent.trim());
        setTimeout(function(){
          $('#wrap-poem [data-action="p-talk"]')&&$('#wrap-poem [data-action="p-talk"]').click();
          tl.push('按赏析后 面板='+(!$('#poemTalk').hidden)+' 高亮='+[].slice.call(document.querySelectorAll('#wrap-poem .poem-line')).findIndex(function(e){return e.classList.contains('on');})+' 按钮='+$('#wrap-poem [data-action="p-read"]').textContent.trim()+' 副按钮='+[].slice.call(document.querySelectorAll('#wrap-poem .pri-sub .m-btn')).map(function(b){return b.textContent.trim();}).join('/')+' 有口语字='+/讲讲|跟读/.test($('#wrap-poem').textContent));
          done({诗:pid,行数:lines,时间线:tl});
        },1500);
      }
    },400);
  },300);
  </script>`,

  // 演唱还没起来就切「跟唱」：被 pause 掉的 play() 会拿 AbortError 回来，
  // 不能把刚按下的跟唱旋律一起停掉
  'rhyme-abort': () => `<script>
  setTimeout(function(){
    var out=[];
    var r=RHYMES[0]; SONG_HAS[r.id]=true;
    go('rhyme'); openRhyme(r.id);
    var origPlay=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      var e=new Error('interrupted by pause'); e.name='AbortError';
      return Promise.reject(e);
    };
    document.querySelector('#wrap-rhyme [data-action="r-song"]').click();
    document.querySelector('#wrap-rhyme [data-action="r-play"]').click();
    Promise.resolve().then(function(){ Promise.resolve().then(function(){
      out.push('切跟唱后 模式='+Rhyme.mode+' 在响='+Rhyme.playing+
        ' 按钮='+document.querySelector('#wrap-rhyme [data-action="r-play"]').textContent.trim());
      HTMLMediaElement.prototype.play=origPlay;
      stopRhyme();
      done(out);
    });});
  },300);
  </script>`,

  // 句间到底空多久：拿实测的音频时长桩掉 voiceEl，量相邻两句真正开播的时刻差
  'poem-gap': () => `<script>
  var REAL={p_moon_0:3096,p_moon_1:2160,p_moon_2:2160,p_moon_3:2064,p_moon_4:2160,
            s_rabbit_1:7128,s_rabbit_2:7008,s_rabbit_3:7992};
  var TAIL={p:670,s:950}, LEAD={p:210,s:190};   // tools/audio-silence.mjs 实测的头尾静音中位数
  var LOG=[];
  function keyOf(v){ return String(v).replace('audio/','').replace('.mp3',''); }
  setTimeout(function(){
    voiceEl={duration:0, onloadedmetadata:null, onended:null, onerror:null,
      pause:function(){}, play:function(){ LOG.push([keyOf(this.src), Date.now()]); return null; }};
    Object.defineProperty(voiceEl,'src',{ set:function(v){
      this._s=v; var d=REAL[keyOf(v)]; this.duration=d?d/1000:0;
      setTimeout(function(){ if(voiceEl.onloadedmetadata) voiceEl.onloadedmetadata(); },15);
    }, get:function(){ return this._s||''; }});
    S.age='big';   // 4-5 岁档，2-3 岁每处再加 90ms（年龄档开关已在家长中心，探针只改档不点 UI）
    go('poem'); openPoem('moon');
    setTimeout(function(){ go('story'); openStory('rabbit'); },11300);
    setTimeout(function(){
      var out=[];
      for(var i=1;i<LOG.length;i++){
        var a=LOG[i-1], b=LOG[i], kind=a[0].charAt(0)==='s'?'s':'p';
        var blank=(b[1]-a[1]) + LEAD[kind] - (REAL[a[0]] - TAIL[kind]);
        out.push(a[0]+' → '+b[0]+' 隔'+(b[1]-a[1])+'ms 听上去空'+blank+'ms'+(a[0].charAt(0)!==b[0].charAt(0)?'（探针固定时刻换页，不算句间）':''));
      }
      out.push('老写法对照：静夜思第1句到第2句听上去空约 810ms（PD 2290 扣 520 再 +140，又等 180）');
      out.push('设计值：逗号 430 / 句末 670 / 报题后 600，2-3 岁每处再加 90；量到的数比设计值多约 85ms，是音频头尾静音比扣掉的数长出来的');
      done({播过:LOG.map(function(x){return x[0];}), 空白:out, 播了几条:LOG.length});
    },33000);
  },300);
  </script>`,

  // 到点休息 → 家长门解锁回到原屏：被 clearTimers 掐断的那一步必须自己接上
  'rest-resume': () => `<script>
  setTimeout(function(){
    S.sound=false; renderSoundBtn();
    window.sayMs=function(){ return 400; };
    window.openGate=function(cb){ cb&&cb(); };   // 家长门是乘法题，探针直接放行，走真实按钮的接线
    var out=[];
    function unlock(){ $('#restUnlock').click(); }
    // A 答题游戏：答对后立刻到点
    go('home'); enterGame('animals');
    var s0=S.stars, q0=Round.i;
    document.querySelector('#wrap-animals [data-correct="1"]').click();
    showRest();
    out.push('答对后到点 locked='+Round.locked+' 休息屏='+$('#rest').classList.contains('show')+' 计时停='+(S.today.seconds));
    unlock();
    setTimeout(function(){
      out.push('A 解锁 屏='+current+' 休息屏='+$('#rest').classList.contains('show')+' 第'+(Round.i+1)+'题 locked='+Round.locked+
        ' 选项数='+document.querySelectorAll('#wrap-animals .opt').length+' 延长='+S.extraMin+'分');
      var c=document.querySelector('#wrap-animals [data-correct="1"]'); if(c) c.click();
      out.push('A 再答一题 星星+'+(S.stars-s0)+' 从第'+(q0+1)+'题起');
      // B 记忆翻牌：两张不匹配的翻开瞬间到点
      go('home'); enterMemory();
      setTimeout(function(){
      // enterMemory 亮牌那步在 rAF 里，抢在它前面点「开始翻牌」会被它又把 6 张全翻回去
      document.querySelector('#wrap-memory [data-action="peek-go"]').click();
      var ks=Memory.cards.map(function(c){return c.k;}), i1=0, i2=1;
      for(var i=0;i<ks.length;i++){ if(ks[i]!==ks[i1]){ i2=i; break; } }
      document.querySelector('#wrap-memory [data-midx="'+i1+'"]').click();
      document.querySelector('#wrap-memory [data-midx="'+i2+'"]').click();
      out.push('B 翻开两张 lock='+Memory.lock+' 张开的='+Memory.open.length);
      showRest(); unlock();
      setTimeout(function(){
        out.push('B 解锁 lock='+Memory.lock+' 张开的='+Memory.open.length+' 翻着的牌='+document.querySelectorAll('#wrap-memory .mcard.up').length+
          ' peeking='+Memory.peeking+' 牌面标记='+Memory.cards.map(function(c){return (c.up?'u':'-')+(c.done?'d':'.');}).join(' '));
        var nb=document.querySelector('#wrap-memory [data-midx="'+i1+'"]'); nb.click();
        out.push('B 解锁后还能翻 up='+nb.classList.contains('up'));
        // C 喂一喂：喂对后到点
        go('home'); enterFeed(); var fc=Feed.round;
        feedTry(Feed.pair.food);
        showRest(); unlock();
        setTimeout(function(){
          out.push('C 解锁 轮次 '+fc+'→'+Feed.round+' locked='+Feed.locked+' 盘面='+(document.querySelectorAll('#wrap-feed .feed-food').length)+'个食物');
          // D 故事：念到一半到点
          go('home'); go('story');
          var st=STORIES.slice().sort(function(a,b){return a.pages.length-b.pages.length;})[0];
          openStory(st.id);
          setTimeout(function(){
            var pg=Story.page;
            showRest(); unlock();
            setTimeout(function(){
              out.push('D 解锁 段 '+pg+'→'+Story.page+' playing='+Story.playing+' 按钮='+$('#wrap-story [data-action="s-next"]').textContent.trim());
              // E 诗词：念到第 2 句时到点，要接着那句
              go('home'); go('poem'); openPoem('moon');
              setTimeout(function(){
                var at=Poem.at;
                showRest(); unlock();
                setTimeout(function(){
                  var hi=[].slice.call(document.querySelectorAll('#wrap-poem .poem-line')).findIndex(function(e){return e.classList.contains('on');});
                  out.push('E 解锁 断在第'+at+'句 接回 playing='+Poem.playing+' 亮行='+hi+' 按钮='+$('#wrap-poem [data-action="p-read"]').textContent.trim());
                  // F 答题（is-quiz）：答对的那 950ms 里到点
                  go('home'); go('poem'); openPoem('moon');
                  setTimeout(function(){
                    stopPoem();
                    $('#wrap-poem [data-action="p-quiz"]').click();
                    var qb=document.querySelector('#wrap-poem [data-correct="1"]');
                    if(qb) qb.click();
                    out.push('F 答对 quizPending='+(typeof quizPending));
                    showRest(); unlock();
                    setTimeout(function(){
                      out.push('F 解锁 屏='+current+' 庆祝屏='+$('#celebrate').classList.contains('show')+' quizPending='+quizPending);
                      // G 庆祝屏正开着时到点：只把它放回去，不能重复发星星
                      var s1=S.stars;
                      $('#celebrate').classList.add('show');
                      showRest();
                      out.push('G 到点收走庆祝屏='+!$('#celebrate').classList.contains('show'));
                      unlock();
                      setTimeout(function(){
                        out.push('G 解锁 庆祝屏='+$('#celebrate').classList.contains('show')+' 星星变化='+(S.stars-s1));
                        done({时间线:out, 报错:(window.__err||[]).slice(0,10)});
                      },400);
                    },900);
                  },1200);
                },900);
              },3400);   // 报题目那条音频 3.2s（刨掉静音后 2.4s）+ 600ms 停顿，等 3.4s 才断在正文第 1 句
            },900);
          },1200);
        },900);
      },400);
      },300);   // B：等 enterMemory 的 rAF 亮完牌再开始翻
    },700);
  },300);
  </script>`,

  // 故事屋：整篇摊开、一路念到底、亮段跟着走、点某段单听那段、念完才出读完啦
  'story-auto': () => `<script>
  function hi(){ return [].slice.call(document.querySelectorAll('#wrap-story .story-line')).findIndex(function(e){return e.classList.contains('on');}); }
  function dn(){ return document.querySelectorAll('#wrap-story .story-line.done').length; }
  function btn(){ var b=$('#wrap-story [data-action=\"s-next\"]'); return b?b.textContent.trim():'无'; }
  function scene(){ var s=$('#storyScene'); return s?String(s.innerHTML).slice(0,26):'无'; }
  setTimeout(function(){
    S.sound=false; renderSoundBtn();
    window.sayMs=function(){ return 500; };   // 静音接力按估算走，探针里把估算压短才跑得完整篇
    go('story');
    var st=STORIES.slice().sort(function(a,b){return a.pages.length-b.pages.length;})[0];
    openStory(st.id);
    var tl=['开局 段数='+document.querySelectorAll('#wrap-story .story-line').length+'/应有 '+st.pages.length+
      ' 标题='+$('#wrap-story .read-title').textContent+' 高亮='+hi()+' 按钮='+btn()+' 有图='+(scene().length>10)];
    var t=0, iv=setInterval(function(){
      t+=700;
      tl.push(t+'ms 高亮='+hi()+'/'+st.pages.length+' 读过的='+dn()+' playing='+Story.playing+' done='+Story.done+' 按钮='+btn());
      if(t>=7000){ clearInterval(iv);
        document.querySelectorAll('#wrap-story .story-line')[2].click();
        tl.push('点第3段 高亮='+hi()+' playing='+Story.playing+' done='+Story.done+' 按钮='+btn());
        $('#wrap-story [data-action=\"s-next\"]').click();
        tl.push('按继续 高亮='+hi()+' playing='+Story.playing+' 按钮='+btn());
        setTimeout(function(){
          tl.push('一路念完 高亮='+hi()+' done='+Story.done+' playing='+Story.playing+' 按钮='+btn()+' 读过的='+dn());
          $('#wrap-story [data-action=\"s-next\"]').click();
          tl.push('点读完啦 答题界面='+$('#wrap-story').classList.contains('is-quiz')+' 选项数='+document.querySelectorAll('#wrap-story .opt').length+' 屏='+current);
          $('#wrap-story [data-action=\"s-list\"]')&&$('#wrap-story [data-action=\"s-list\"]').click();
          go('story'); renderStoryList();
          tl.push('列表文案='+(/段 · 听完答/.test($('#wrap-story').textContent)?'已改成段':'还写着页'));
          done({故事:st.id,段数:st.pages.length,时间线:tl,报错:window.__err.slice(0,12)});
        },9000);
      }
    },700);
  },300);
  </script>`,

  // 自动念到一半按返回键 / 切走页面：链条必须死掉，不能在后台偷偷翻页
  'reader-back': () => `<script>
  setTimeout(function(){
    S.sound=false; renderSoundBtn(); go('story');
    var st=STORIES.slice().sort(function(a,b){return a.pages.length-b.pages.length;})[0];
    openStory(st.id);
    var out=['开局 页='+Story.page+' seq='+Story.seq];
    setTimeout(function(){ out.push('3s 页='+Story.page+' playing='+Story.playing); },3000);
    setTimeout(function(){ out.push('8s 页='+Story.page+'(自己翻的)'); },8000);
    setTimeout(function(){ var r=window.__qBack(); out.push('返回键→'+r+' 屏='+current+' playing='+Story.playing+' seq='+Story.seq); },8600);
    setTimeout(function(){ out.push('返回后 3s 屏='+current+' 故事页='+Story.page+'(不该再动) 今日秒='+S.today.seconds);
      go('story'); openStory(st.id); var s2=Story.seq;
      Poem.id=POEMS[0].id; go('poem'); renderPoem();
      out.push('进诗词 自动念='+Poem.playing+' 按钮='+$('#wrap-poem [data-action="p-read"]').textContent.trim());
      setTimeout(function(){ out.push('诗词2s 高亮='+[].slice.call(document.querySelectorAll('#wrap-poem .poem-line')).findIndex(function(e){return e.classList.contains('on');})+' 回首页');
        go('home');
        setTimeout(function(){ out.push('回首页后 seq守卫生效? 诗playing='+Poem.playing+' 故事playing='+Story.playing+' 首页屏='+current); done(out); },3000);
      },2000);
    },12000);
  },300);
  </script>`,

  'digits': () => `<script>
  S.sound=false; var got=[];
  var realSpeak = speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak = function(u){ got.push(u.text); };
  window.AndroidTts = null;
  // speak() 在静音时直接 return，所以这里绕过开关只看转换：直接调 speakTts
  speakTts('左边有 3 个，右边有 2 个，3 比 2 大，左边更多！');
  speakTts('从 1 数到 10，一共 10 条。');
  speakTts('还差 '+(60-35)+' 颗星。');
  speakTts('拼好啦！4 块拼成房子！');
  speakTts('2 秒，105 秒，第 2 个，12 号，二比三大。');
  speakCn('数一数，有 5 条鱼。');
  speechSynthesis.speak = realSpeak;
  var out=got.map(function(s,i){ return i+': '+s; });
  done({送进合成引擎的文本:out, 还有阿拉伯数字的:got.filter(function(s){return /[0-9]/.test(s);})});
  </script>`,

  // 故事屋摊开一整篇以后，最长的故事在横屏/竖屏里是否还塞得下（主按钮必须在屏内）
  'story-geo': () => `<script>
  setTimeout(function(){
    S.sound=false; window.sayMs=function(){ return 400; };
    go('story');
    var st=STORIES.slice().sort(function(a,b){ return b.pages.length-a.pages.length; })[0];
    openStory(st.id);
    var vh=window.innerHeight, vw=window.innerWidth;
    var lines=document.querySelector('#wrap-story .story-lines');
    var btn=document.querySelector('#wrap-story [data-action="s-next"]').getBoundingClientRect();
    var sc=document.querySelector('#storyScene').getBoundingClientRect();
    var scr=document.querySelector('.screen.active');
    var cur=document.querySelector('#wrap-story .story-line.on');
    var q=cur && cur.getBoundingClientRect();
    done({故事:st.id+'（'+st.pages.length+' 段，最长的一篇）', 视口:vw+'x'+vh,
      文本块:'宽'+Math.round(lines.getBoundingClientRect().width)+' 高'+Math.round(lines.getBoundingClientRect().height)+' 内容'+lines.scrollHeight,
      文本块能滚:lines.scrollHeight>lines.clientHeight,
      图块:[Math.round(sc.width),Math.round(sc.height)]+' 底'+Math.round(sc.bottom),
      主按钮:[Math.round(btn.width),Math.round(btn.height)]+' 底'+Math.round(btn.bottom),
      副按钮行底:(function(){var x=document.querySelector('#wrap-story .pri-sub'); return x?Math.round(x.getBoundingClientRect().bottom):'无';})(),
      主按钮掉出屏幕:btn.bottom>vh+1,
      整屏可滚:scr.scrollHeight-scr.clientHeight,
      当前亮段在屏内:!!q && q.top>=-1 && q.bottom<=vh+1});
  },300);
  </script>`,

  // 一句话只留一个声音：新句子必须先把上一句掐掉、同一句不重念、换页立刻收声
  'voice-single': () => `<script>
  setTimeout(function(){
    S.sound=true; renderSoundBtn();
    var sp=0, ca=0, seq=[];
    speechSynthesis.speak=function(u){ sp++; seq.push('说['+String(u.text).slice(0,8)+']'); };
    speechSynthesis.cancel=function(){ ca++; seq.push('停'); };
    var out=[];
    speak('第一句呀。'); speak('第二句呀。');
    out.push('两句各念一次 说='+sp+' 停='+ca+' 顺序='+seq.join(''));
    speak('第二句呀。'); out.push('紧跟着同一句被拦掉 说='+sp+'(应为 2)');
    seq.length=0;
    speak('朗读甲。','p_'+POEMS[0].id+'_1');
    var vp=0; if(voiceEl){ voiceEl.pause=function(){ vp++; }; }
    speak('朗读乙。','p_'+POEMS[0].id+'_2');
    out.push('新朗读会先 pause 上一句 mp3 pause次数='+vp+' 说='+sp);
    seq.length=0; sp=0; ca=0;
    enterGame('counting');
    out.push('进游戏 说='+sp);
    var before=ca; go('home');
    out.push('退出游戏立刻收声 新增停='+(ca-before)+' 屏='+current);
    seq.length=0; sp=0; ca=0;
    speakThen('接力甲。', null, function(){ out.push('接力回调到了'); }, 200);
    out.push('speakThen 也会先停 停='+ca+' 顺序='+seq.join(''));
    seq.length=0; sp=0; ca=0;
    speakThen('同一句。', null, function(){}, 200);
    speakThen('同一句。', null, function(){}, 200);
    out.push('暂停后马上按继续要重念 说='+sp+'(应为 2)');
    out.push('原生壳能调 hush='+typeof window.hush);
    var es=0, realEnd=AudioFX.endSong; AudioFX.endSong=function(){ es++; };
    Rhyme.id=RHYMES[0].id; go('rhyme'); renderRhyme();
    $('#wrap-rhyme [data-action="r-play"]').click();
    var p1=Rhyme.playing, e1=es; go('home');
    out.push('跟唱中换页 伴奏被拆='+(es>e1)+' 正在唱='+p1+'→Rhyme.playing='+Rhyme.playing+' 屏='+current);
    AudioFX.endSong=realEnd;
    setTimeout(function(){
      hush();
      done({探针:out, 有伴奏接口:typeof AudioFX.endSong});
    },300);
  },300);
  </script>`,

  // 安卓返回键在每种状态下的返回值
  'back-matrix': () => `<script>
  var out=[];
  function bk(tag){ var r=window.__qBack(); out.push(tag+' → '+r+' 屏='+current+' 休息='+restActive+' 弹窗='+$('#celebrate').classList.contains('show')+' 门禁='+$('#gate').classList.contains('show')); }
  go('start'); bk('start');
  go('home'); bk('home');
  enterGame('counting'); bk('游戏内');
  $('#celebrate').classList.add('show'); bk('庆祝层');
  $('#celebrate').classList.remove('show');
  var fired=false; openGate(function(){ fired=true; }); bk('门禁中'); out.push('取消后回调触发='+fired+' gateCb='+(typeof gateCb!=='undefined'?String(gateCb):'?'));
  openGate(function(){ fired=true; }); typeAns(); out.push('答对后回调触发='+fired+' 门禁显示='+$('#gate').classList.contains('show')); fired=false;
  showRest(); bk('休息中'); out.push('休息强制退出后 restActive='+restActive); hideRest();
  done(out);
  </script>`,

  // 星星不够 / 足够 / 重复购买 / 未拥有就切主题
  shop: () => `<script>
  go('shop');
  function snap(){ return '星星'+S.stars+' 拥有['+S.themes.join(',')+'] 在用='+S.theme; }
  function tap(id){ var b=document.querySelector('#wrap-shop [data-buy="'+id+'"]')||document.querySelector('#wrap-shop [data-theme="'+id+'"]'); if(!b){ return '找不到按钮'; } b.click(); return ''; }
  var out=[];
  S.stars=0; renderShop();
  out.push('0星买海洋 → '+tap('ocean')+' '+snap()+' 提示='+$('#toast').textContent);
  tap('ocean');
  S.stars=999; renderShop();
  var cost=THEMES.reduce(function(a,t){return a+t.cost;},0);
  THEMES.forEach(function(t){ tap(t.id); });
  out.push('999星全买 → '+snap());
  THEMES.forEach(function(t){ out.push(t.id+':'+tap(t.id)); });
  out.push('重复再买 → '+snap()+' 应扣='+cost+' 实扣='+(999-S.stars)+' 主题卡数='+document.querySelectorAll('#wrap-shop .theme-card').length);
  S.themes=['cream']; S.stars=0; S.theme='cream'; renderShop();
  out.push('未拥有直接切葡萄 → '+tap('grape')+' '+snap());
  var oc=THEMES.filter(function(t){return t.id==='ocean';})[0].cost;
  S.stars=oc; S.themes=['cream']; renderShop(); tap('ocean');
  out.push('刚好'+oc+'星买海洋 → '+snap()+' meta='+document.querySelector('meta[name=theme-color]').content);
  // 相框：0 星买不动 → 刚好够 → 贴纸册里只给已解锁的格子上框
  var fr=FRAMES.filter(function(f){return f.id==='rainbow';})[0].cost;
  shopTab='frame'; S.stars=0; S.frames=['none']; S.frame='none'; S.stickers=STICKERS.slice(0,3).map(function(s){return s.key;}); renderShop();
  document.querySelector('[data-buy-frame="rainbow"]').click();
  out.push('0星买彩虹相框 → 星星'+S.stars+' 拥有['+S.frames.join(',')+']');
  S.stars=fr; renderShop(); document.querySelector('[data-buy-frame="rainbow"]').click();
  out.push('刚好'+fr+'星买彩虹相框 → 星星'+S.stars+' 拥有['+S.frames.join(',')+'] 在用='+S.frame+' 卡数='+document.querySelectorAll('.theme-card').length);
  go('stickers');
  out.push('贴纸格 已解锁带框='+document.querySelectorAll('.sticker-cell:not(.locked).frame-rainbow').length+' 锁格带框='+document.querySelectorAll('.sticker-cell.locked.frame-rainbow').length);
  // 挂饰：买完立刻挂到首页小熊头顶
  var dc=DECORS.filter(function(d){return d.id==='balloon';})[0].cost;
  shopTab='decor'; S.stars=0; S.decors=['none']; S.decor='none'; go('shop');
  document.querySelector('[data-buy-decor="balloon"]').click();
  out.push('0星买气球挂饰 → 星星'+S.stars+' 拥有['+S.decors.join(',')+']');
  S.stars=dc; renderShop(); document.querySelector('[data-buy-decor="balloon"]').click();
  out.push('刚好'+dc+'星买气球挂饰 → 星星'+S.stars+' 拥有['+S.decors.join(',')+'] 在用='+S.decor+' 首页挂饰='+(document.querySelector('#homeDecor').innerHTML?'有':'空'));
  // 帽子：和小熊同一个盒子，买完戴到头上，原挂饰位要让出来
  var bw=DECORS.filter(function(d){return d.id==='bow';})[0].cost;
  S.stars=bw; S.decors=['none']; S.decor='none'; renderShop();
  document.querySelector('[data-buy-decor="bow"]').click();
  out.push('刚好'+bw+'星买蝴蝶结 → 星星'+S.stars+' 拥有['+S.decors.join(',')+'] 在用='+S.decor+
    ' 帽子='+(document.querySelector('#homeHat').innerHTML?'有':'空')+' 挂饰='+(document.querySelector('#homeDecor').innerHTML?'有':'空'));
  // 花纹：0 星买不动 → 刚好够 → 底色 data-pattern 跟着换
  var pt=PATTERNS.filter(function(p){return p.id==='dots';})[0].cost;
  shopTab='pattern'; S.stars=0; S.patterns=['none']; S.pattern='none'; go('shop');
  document.querySelector('[data-buy-pattern="dots"]').click();
  out.push('0星买波点花纹 → 星星'+S.stars+' 拥有['+S.patterns.join(',')+'] 底色='+document.documentElement.dataset.pattern);
  S.stars=pt; renderShop(); document.querySelector('[data-buy-pattern="dots"]').click();
  out.push('刚好'+pt+'星买波点花纹 → 星星'+S.stars+' 拥有['+S.patterns.join(',')+'] 在用='+S.pattern+' 底色='+document.documentElement.dataset.pattern);
  done(out);
  </script>`,

  // 名字里的 HTML / 超长 / 空 / emoji
  name: () => `<script>
  var out=[];
  function probe(n){
    S.name=n; renderHome(); renderStickers(); renderShop(); renderParent();
    var card=[].slice.call(document.querySelectorAll('.lc-txt b')).filter(function(e){return /收集册/.test(e.textContent);})[0];
    out.push(JSON.stringify(n.slice(0,14))+' → nick='+JSON.stringify(nick())+' 码元='+Array.from(nick()).length+' 注入标签='+document.querySelectorAll('u,onerror,x').length+' 卡片文字='+JSON.stringify(card?card.textContent:'无')+' 输入框='+JSON.stringify($('#pName')?$('#pName').value:'无此id'));
  }
  probe('<u>UU</u>柠檬柠檬柠檬柠檬');
  probe('🍋'.repeat(9));
  probe('a'.repeat(30));
  probe('   ');
  probe('LiMonShadowKid');
  done(out);
  </script>`,

  // 完成游戏后星星到底进没进账（动画没跑完 / 页面切走时会不会丢）
  'star-award': () => `<script>
  var out=[];
  S.earned=0; S.stars=0; updateStars();
  completeGame('animals','probe-1');
  out.push('completeGame 立刻 星星='+S.stars);
  setTimeout(function(){ out.push('+600ms 星星='+S.stars); },600);
  setTimeout(function(){
    out.push('+2.5s 星星='+S.stars+' 累计='+S.earned+' 面板='+$('#starCount').textContent+' 在飞的星星元素='+document.querySelectorAll('.fly-star').length);
    go('home');   // 切走页面
    completeGame('colors','probe-2');
    setTimeout(function(){ out.push('换页后再+2.5s 星星='+S.stars+' 累计='+S.earned); done(out); },2600);
  },2500);
  </script>`,

  // 贴纸发完还能不能继续 push / 越界
  stickers: () => `<script>
  var out=[];
  var all=STICKERS.map(s=>s.key);
  S.stickers=all.slice(0,all.length-2).slice();
  out.push('剩2张: '+[0,0,0,0].map(()=>{ var n=unlockSticker(); return n?n.key:'null'; }).join(','));
  out.push('册子长度='+S.stickers.length+'/'+all.length+' 重复='+S.stickers.filter((k,i)=>S.stickers.indexOf(k)!==i).join(','));
  S.stickers=[]; out.push('全回收后第一张='+unlockSticker().key+' 长度='+S.stickers.length);
  S.stickers=all.slice(); out.push('全拥有时='+String(unlockSticker()));
  S.stickers=[all[0]];
  var before=S.stickers.length; for(var i=0;i<40;i++) completeGame('animals','t'+i);
  out.push('狂点完成40次: 长度 '+before+' → '+S.stickers.length+' 重复='+S.stickers.filter((k,j)=>S.stickers.indexOf(k)!==j).length+' 星星='+S.stars+' 越界索引='+(S.stickers.filter(k=>!all.includes(k))).join(','));
  done(out);
  </script>`,

  // 玩游戏玩到半夜跨天
  rollover: () => `<script>
  S.today={date:'2020-01-01',seconds:300,correct:7,completions:2,bonus:false,items:[],per:{}};
  GAME_IDS.forEach(function(id){ S.today.per[id]={sec:5,correct:1,done:1}; });
  S.history=[{date:'2019-12-31',sec:60,correct:1,done:1,skill:{}}];
  S.extraMin=9; enterGame('counting');
  var out=[];
  setTimeout(function(){
    out.push('跨天后 屏='+current+' 今天日期='+S.today.date+' 秒='+S.today.seconds+' extra='+S.extraMin);
    out.push('history长度='+S.history.length+' 末条='+JSON.stringify(S.history[S.history.length-1]));
    out.push('per.counting='+JSON.stringify(S.today.per.counting)+' 连续天数='+streakDays());
    out.push('界面卡片数='+document.querySelectorAll('#wrap-counting .opt').length+' 气泡='+(($('#wrap-counting .prompt-bubble')||{}).textContent||'-'));
  },2600);
  setTimeout(function(){ out.push('+2s后 秒='+S.today.seconds+' 屏='+current); done(out); },5200);
  </script>`,

  // 各种坏存档 / 老版本存档
  'bad-save': () => 'PRELOAD',

  // 限额到点 → 解锁 → 计时恢复 → 再到点
  'rest-limit': () => `<script>
  var out=['脚本已注入'];
  guard(100,function(){
    S.limitMin=10; S.extraMin=0; S.today=freshToday(); S.today.seconds=598;
    enterMemory(); out.push('进入记忆翻牌 屏='+current+' 秒='+S.today.seconds);
  },out);
  guard(2300,function(){ out.push('2s后 秒='+S.today.seconds+' 休息='+restActive+' 遮罩='+$('#rest').classList.contains('show')+' 屏='+current); },out);
  guard(2700,function(){
    if(!restActive){ out.push('!! 没触发休息'); return; }
    var before=current; $('#restUnlock').click();
    out.push('解锁按钮后 门禁='+$('#gate').classList.contains('show')+' 休息='+restActive+' 题目='+$('#gateQ').textContent);
    document.querySelector('#gateCancel').click();
    out.push('取消后 休息='+restActive+' 屏='+current+' 门禁='+$('#gate').classList.contains('show'));
    $('#restUnlock').click(); typeAns();
    out.push('答对后 休息='+restActive+' extra='+S.extraMin+' 屏='+current+'(原'+before+') 门禁='+$('#gate').classList.contains('show')+' 遮罩='+$('#rest').classList.contains('show'));
  },out);
  guard(4900,function(){ out.push('解锁后2s 秒='+S.today.seconds+' 休息='+restActive+' 卡片='+document.querySelectorAll('#wrap-memory .mcard').length); },out);
  guard(5200,function(){ S.limitMin=0; hideRest(); restActive=false; go('counting'); out.push('改成不限时 秒='+S.today.seconds); },out);
  guard(7400,function(){ out.push('不限时 秒='+S.today.seconds+' 休息='+restActive+' 遮罩='+$('#rest').classList.contains('show')); },out);
  guard(8200,function(){ done(out); },out);
  </script>`,

  // 一份正常存档过读档，字段一个都不能丢
  'good-save': () => `<script>
  var out=[];
  out.push('stars='+S.stars+' earned='+S.earned+' 贴纸='+S.stickers.length+' 成就='+Object.keys(S.ach).length);
  out.push('history='+JSON.stringify(S.history)+' limit='+S.limitMin+' extra='+S.extraMin);
  out.push('today sec='+S.today.seconds+' 完成='+S.today.completions+' items='+JSON.stringify(S.today.items)+' per.counting='+JSON.stringify(S.today.per.counting));
  out.push('learned='+JSON.stringify(S.learned)+' name='+S.name+' theme='+S.theme+' themes='+JSON.stringify(S.themes)+' age='+S.age+' sound='+S.sound);
  out.push('连续='+streakDays()+' 首页卡片='+document.querySelectorAll('#gameGrid [data-game]').length);
  try{ go('parent'); out.push('家长中心统计卡='+document.querySelectorAll('#wrap-parent .stat-card').length+' 有NaN='+/NaN/.test($('#wrap-parent').textContent)); }catch(e){ out.push('家长中心抛错:'+e.message); }
  done(out);
  </script>`,

  // 答对后的夸奖有延迟（动物先叫、形状先飞回家）时，下一题必须等夸奖念完，
  // 不能从按键那一刻起按 sayMs 到点就切，把后半句「为什么对」拦腰截断
  'speak-cut': () => `<script>
  setTimeout(function(){
    var out=[], T0=performance.now(), log=[];
    S.sound=true; renderSoundBtn();
    var rs=speechSynthesis.speak, rc=speechSynthesis.cancel, ra=AudioFX.animal;
    speechSynthesis.speak=function(u){ log.push({at:performance.now()-T0, text:String(u.text)}); };
    speechSynthesis.cancel=function(){};
    AudioFX.animal=function(){ return 1.9; };
    go('home'); enterGame('animals');
    var a=Round.data.target, praiseA=a.name+'！'+a.fact;
    document.querySelector('#wrap-animals [data-correct="1"]').click();
    setTimeout(function(){
      var pi=log.findIndex(function(x){ return x.text.indexOf(a.fact)>=0; });
      var nx=log[pi+1];
      var end=pi>=0 ? log[pi].at+sayMs(praiseA) : 0;
      out.push('动物 夸奖@'+Math.round(pi>=0?log[pi].at:-1)+' 下一题@'+Math.round(nx?nx.at:-1)+
        ' 夸奖应到@'+Math.round(end)+' 提前='+Math.round(end-(nx?nx.at:0))+'ms');
      log=[]; T0=performance.now();
      enterGame('shapes');
      var sh=Round.data.target, praiseS=sh.name+'回家啦！'+sh.hint;
      document.querySelector('#wrap-shapes [data-correct="1"]').click();
      setTimeout(function(){
        var qi=log.findIndex(function(x){ return x.text.indexOf('回家啦')>=0; });
        var qn=log[qi+1];
        var qe=qi>=0 ? log[qi].at+sayMs(praiseS) : 0;
        out.push('形状 夸奖@'+Math.round(qi>=0?log[qi].at:-1)+' 下一题@'+Math.round(qn?qn.at:-1)+
          ' 夸奖应到@'+Math.round(qe)+' 提前='+Math.round(qe-(qn?qn.at:0))+'ms');
        speechSynthesis.speak=rs; speechSynthesis.cancel=rc; AudioFX.animal=ra;
        done(out);
      }, 9000);
    }, 9000);
  },300);
  </script>`,

  // 出题器不变量：两种年龄档 × 三档掌握度各跑一批，选项必须恰好一个对、
  // key 不重、一个空图都没有；数量/答案范围也要落在配置里，不能出现两个都对的题
  'inv': () => `<script>
  setTimeout(function(){
    var out=[], bad=[];
    function chk(cond, msg){ if(!cond) bad.push(msg); }
    S.sound=false;
    Object.keys(GAME_CFG).forEach(function(id){
      [ ['small',0],['small',1],['small',2],['big',0],['big',1],['big',2] ].forEach(function(cfg){
        S.age=cfg[0]; S.skill[id]=[0,.6,.9][cfg[1]];
        for(var k=0;k<120;k++){
          var tag=id+'/'+cfg[0]+'/lv'+cfg[1];
          var r;
          try{ r=GAME_CFG[id].make(); }catch(e){ bad.push(tag+' 抛错 '+e.message); break; }
          chk(r && typeof r.prompt==='string' && r.prompt, tag+' 没题干');
          chk(r && typeof r.speak==='string' && r.speak, tag+' 没语音稿');
          if(r && r.opts){   // listen 的选项靠 seq 出场顺序判对，不是 correct 标记
            if(id!=='listen'){
              var nCor=r.opts.filter(function(o){return o.correct;}).length;
              chk(nCor===1, tag+' 正确项='+nCor);
            }
            var keys=r.opts.map(function(o){return o.key;});
            chk(new Set(keys).size===keys.length, tag+' key重复 '+keys.join(','));
            r.opts.forEach(function(o){ chk(o.label&&(o.svg||id==='math'), tag+' 选项空 '+o.key); });
          }
          if(id==='counting'){
            var hit=r.nums.filter(function(n){return n===r.answer;}).length;
            chk(hit===1, tag+' 数字盘正确个数='+hit);
            chk(r.slots.length===r.answer, tag+' 泡泡数≠答案 '+r.slots.length+'/'+r.answer);
            var max=adapt(id).countMax;
            chk(r.answer>=1&&r.answer<=max, tag+' 答案越界 '+r.answer+'/'+max);
            if(cfg[0]==='big') chk(r.answer>=2, tag+' 大档答案<2');
          }
          if(id==='math'){
            chk(r.opts.filter(function(o){return o.correct;}).length===1, tag+' 正确项不唯一');
            chk(r.ans===(r.sub?r.a-r.b:r.a+r.b), tag+' 算式和答案对不上');
            chk(r.a>0&&r.b>0&&r.ans>0, tag+' 出现非正数 '+r.a+','+r.b+'='+r.ans);
            var vals=r.opts.map(function(o){return o.v;});
            chk(new Set(vals).size===vals.length, tag+' 选项数字重复');
            chk(r.opts.every(function(o){return o.v>0&&o.v<=10;}), tag+' 选项越界 '+vals.join(','));
          }
          if(id==='order'){
            chk(r.sizes.length===r.n && new Set(r.sizes).size===r.n, tag+' 尺寸不唯一');
            chk(r.slots.slice().sort(function(a,b){return a-b;}).every(function(v,i){return v===i;}), tag+' 槽位不是排列');
            chk(r.order.slice().sort(function(a,b){return a-b;}).every(function(v,i){return v===i;}), tag+' 顺序不是排列');
            chk(!r.slots.every(function(v,i){return v===r.order[i];}), tag+' 开局已排好');
          }
          if(id==='listen'){
            chk(r.seq.length===r.steps, tag+' 指令长度≠步数');
            chk(new Set(r.seq).size===r.seq.length, tag+' 指令目标重复');
            var ks=r.opts.map(function(o){return o.key;});
            chk(r.seq.every(function(x){return ks.indexOf(x)>=0;}), tag+' 指令目标不在选项里');
          }
          if(id==='sort'){
            var bel=r.items.filter(function(x){return x.belong;}).length;
            chk(bel===r.belongN, tag+' 属于筐的个数='+bel+'/'+r.belongN);
            var ik=r.items.map(function(x){return x.key;});
            chk(new Set(ik).size===ik.length, tag+' 素材重复');
            chk(r.items.every(function(x){return x.svg;}), tag+' 素材空图');
          }
          if(id==='compare'){
            var side=r.answer==='left'?'left':'right', oth=side==='left'?'right':'left';
            var cv=function(s){ return r[s].n!=null ? r[s].n : r[s].px; };
            chk(cv(side)>cv(oth), tag+' 答案不是更大/更多/更长 '+JSON.stringify([r[side],r[oth]]));
          }
          if(id==='mix'){
            var good=r.opts.filter(function(o){return o.correct;})[0];
            chk(good && good.key===r.color.key+'-'+r.shape.key, tag+' 正确项不是目标组合');
          }
          if(id==='pattern'){
            var good2=r.opts.filter(function(o){return o.correct;})[0];
            chk(good2 && good2.key===r.answer.key, tag+' 正确项不是规律下一项');
            chk(r.seq.length>=4, tag+' 规律太短');
          }
        }
      });
    });
    out.push('组合='+(Object.keys(GAME_CFG).length*6*120)+' 问题='+bad.length);
    out.push(bad.slice(0,12).join(' | ') || '没有问题');
    // 恢复年龄档，别影响后面的探针
    S.age='small'; S.skill={};
    done(out);
  },300);
  </script>`,

  // 答对后气泡换成了"为什么对"，重听按钮要念气泡，不要还念题干
  'replay-locked': () => `<script>
  var out=[];
  S.sound=false;
  var said=[], real=speak;
  speak=function(t){ said.push(String(t)); };
  go('home'); enterGame('math');
  var q=Round.data.speak;
  document.querySelector('#wrap-math [data-correct="1"]').click();
  var bubble=document.querySelector('#wrap-math .prompt-bubble').textContent.trim();
  said=[];
  document.querySelector('#wrap-math [data-action="replay"]').click();
  var last=said[said.length-1]||'';
  out.push('锁定时重听 念气泡='+(last===bubble)+' 不是题干='+(last!==q)+' 气泡='+bubble);
  speak=real;
  done(out);
  </script>`,

  // 一首弹完的奖励已经进槽，不该因为孩子接着按「自动弹」再碰一下琴键就被清掉
  'music-pending': () => `<script>
  setTimeout(function(){
    var out=[];
    S.sound=false; go('music'); renderMusic();
    Music.song={name:'测试曲',seq:[0,1,2],beat:[1,1,1]};
    document.querySelector('#wrap-music [data-action="song"]').click();
    pressKey(0); pressKey(1); pressKey(2);
    var pend1=!!musicPending;
    document.querySelector('#wrap-music [data-action="auto"]').click();
    var auto1=autoOn;
    pressKey(3);   // 孩子一上手，自动弹停；以前这里连补发奖励的定时器一起清掉了
    var pend2=!!musicPending, auto2=autoOn;
    setTimeout(function(){
      out.push('弹完 pending='+pend1+' 开自动='+auto1+' 再按琴键后 pending='+pend2+' auto='+auto2);
      out.push('6.5 秒后 完成数='+S.today.per.music.done+' 庆祝屏='+document.getElementById('celebrate').classList.contains('show')+' 星星='+S.stars);
      done(out);
    },6500);
  },300);
  </script>`,

  // 清空存档要两次确认。第一次点完再改个设置会重画家长中心，按钮文字回到默认，
  // 但「已武装」的标记若还留着，下一次点就会直接清空——等于没有二次确认
  'wipe-confirm': () => `<script>
  var out=[];
  S.sound=false;
  try{ localStorage.setItem('qiqu-v1','SENTINEL'); }catch(e){}
  go('parent');
  document.querySelector('#wipeBtn').click();
  out.push('第一次点 文字='+document.querySelector('#wipeBtn').textContent+' 已武装='+wipeArmed);
  document.querySelector('#wrap-parent [data-limit-step="1"]').click();   // 限额加减号 +5 重画家长中心（第十六批起没有预设档）
  var b2=document.querySelector('#wipeBtn');
  out.push('改限额后 文字='+b2.textContent+' 已武装='+wipeArmed);
  b2.click();   // 再点：应该重新要求确认，而不是直接清空
  setTimeout(function(){
    var b3=document.querySelector('#wipeBtn');
    out.push('第二次点后 文字='+(b3?b3.textContent:'（页面已重载）')+' 存档还在='+(localStorage.getItem('qiqu-v1')==='SENTINEL'));
    // 第二十二批：清空真发生时先写一份副本再删主档。副本没出现＝没清（另一条独立证据，
    // 单看 SENTINEL 会被「清了但没落盘」糊过去）
    out.push('副本键='+(localStorage.getItem('qiqu-v1-undo')===null?'没写（没清空）':'写了！已误清'));
    out.push('按钮文案取自常量='+(typeof WIPE_LABEL==='string'&&typeof WIPE_ARMED==='string'
      ? WIPE_LABEL+'/'+WIPE_ARMED : '常量读不到')+' 不含「演示」='+(b3?b3.textContent.indexOf('演示')<0:'页面已重载'));
    done(out);
  },120);
  </script>`,

  // 自动弹刚按下又关又开：第一颗 900ms 的启动定时器如果没记进 autoTimer，
  // 两次链会各弹一遍（同一首曲子成了差半拍的二重奏），谁先弹完谁把另一条一起停掉
  'auto-chain': () => `<script>
  setTimeout(function(){
    var out=[];
    S.sound=false;
    var hits=0, real=AudioFX.piano;
    AudioFX.piano=function(){ hits++; };
    go('music'); renderMusic();
    Music.song={name:'测试曲',seq:[0,1,2],beat:[1,1,1]};
    var btn=document.querySelector('#wrap-music [data-action="auto"]');
    btn.click();                                      // 开
    setTimeout(function(){ btn.click(); },100);       // 900ms 内关
    setTimeout(function(){ btn.click(); },200);       // 再开
    setTimeout(function(){ hits=0; },700);            // 从 0.7s 起数琴音：只有一条链应是 3 个
    setTimeout(function(){
      out.push('琴音次数='+hits+'（只有一条链应为 3） autoOn='+autoOn);
      out.push('3.5 秒后 musicTxt='+document.getElementById('musicTxt').textContent);
      AudioFX.piano=real;
      done(out);
    },3500);
  },300);
  </script>`,

  // 跟读录到一半把「跟我读」关掉：麦克风要收，朗读也得接上
  // 原来只 repeatStop 断掉麦克风，poemRead 那条链就停在半空：按钮还是「暂停」，却再没声音
  'repeat-off': () => `<script>
  setTimeout(function(){
    var out=[];
    S.sound=false; S.repeatOn=true;
    var AMP=[0];
    window.AudioContext=function(){ return {
      close:function(){},
      createMediaStreamSource:function(){ return {connect:function(){}}; },
      createAnalyser:function(){ return {fftSize:1024,getFloatTimeDomainData:function(b){ for(var i=0;i<b.length;i++) b[i]=AMP[0]; }}; }
    }; };
    navigator.mediaDevices.getUserMedia=function(){ return Promise.resolve({getTracks:function(){return [{stop:function(){}}];}}); };
    go('poem'); openPoem('moon');
    var rep=document.querySelector('#wrap-poem [data-action="p-repeat"]');
    out.push('有跟读按钮='+!!rep);
    rep.click();
    var waited=0, iv=setInterval(function(){
      waited+=100;
      if(Poem.recAbort){
        clearInterval(iv);
        var at0=Poem.at;
        rep.click();                                  // 正在录的时候关掉
        out.push('关掉后 playing='+Poem.playing+' 在录='+!!Poem.recAbort+
          ' 按钮='+document.querySelector('#wrap-poem [data-action="p-read"]').textContent.trim()+' 进度='+at0);
        setTimeout(function(){
          out.push('4 秒后 playing='+Poem.playing+' 进度='+Poem.at+'（关前 '+at0+'）完成='+Poem.done);
          done(out);
        },4000);
      }else if(waited>9000){
        clearInterval(iv); out.push('9 秒内没进入跟读 at='+Poem.at); done(out);
      }
    },100);
  },300);
  </script>`,

  // 家长中心「立即休息」只是提前锁屏：孩子没到点时解锁，不该偷偷把当天限额加长
  // 到点自动进休息屏那一条仍然要补 5 分钟，否则一解锁下一秒又弹回来
  'manual-rest': () => `<script>
  setTimeout(function(){
    var out=[];
    S.sound=false;
    var realGate=openGate;
    openGate=function(cb){ if(cb) cb(); };
    S.limitMin=15; S.extraMin=0; S.today=freshToday(); S.today.seconds=300;
    go('parent');
    document.querySelector('#wrap-parent [data-action="rest-now"]').click();
    out.push('立即休息 屏='+current+' 休息='+restActive+' extra='+S.extraMin);
    document.querySelector('#restUnlock').click();
    out.push('未到点解锁 extra='+S.extraMin+' 休息='+restActive+' 提示='+document.getElementById('toast').textContent);
    S.limitMin=10; S.extraMin=0; S.today=freshToday(); S.today.seconds=605;
    showRest();
    document.querySelector('#restUnlock').click();
    out.push('到点解锁 extra='+S.extraMin+' 提示='+document.getElementById('toast').textContent);
    openGate=realGate;
    done(out);
  },300);
  </script>`,

  // 音乐/儿歌完成一次要记进掌握度：它们没有对错题，不补这一笔家长屏永远是 60%
  'skills': () => `<script>
  var out=[];
  S.sound=false; S.skill={};
  completeGame('music');
  out.push('音乐完成一次 skill='+S.skill.music+' 等级='+levelOf('music'));
  completeGame('rhyme');
  out.push('儿歌完成一次 skill='+S.skill.rhyme+' 等级='+levelOf('rhyme'));
  completeGame('music'); completeGame('rhyme');
  out.push('各两次 音乐='+S.skill.music+'/掌握='+(levelOf('music')===2)+' 儿歌='+S.skill.rhyme+'/掌握='+(levelOf('rhyme')===2));
  done(out);
  </script>`,

  // 念诗途中点某一句重听：点句是新起点，旧那条朗读链必须当场断掉。
  // 不断的话，旧链的接力定时器到点会把刚点的这一句掐掉，再按旧进度往下念
  'poem-line-tap': () => `<script>
  setTimeout(function(){
    var out=[];
    S.sound=true;
    var played=[];
    voiceEl={duration:0,onloadedmetadata:null,onended:null,onerror:null,_src:'',
      pause:function(){},
      play:function(){ played.push(String(this._src).replace('audio/','').replace('.mp3','')); return null; }};
    Object.defineProperty(voiceEl,'src',{get:function(){return this._src;},set:function(v){this._src=v;}});
    go('poem'); openPoem('moon');
    out.push('自动念 播放中='+Poem.playing+' 进度='+Poem.at+' 已播='+played.join(','));
    var t=0, iv=setInterval(function(){
      t+=100;
      if(t===1000){
        document.querySelectorAll('#wrap-poem .poem-line')[2].click();
        out.push('点第三句后 播放中='+Poem.playing+' 进度='+Poem.at+
          ' 按钮='+document.querySelector('#wrap-poem [data-action="p-read"]').textContent.trim()+
          ' 已播='+played.join(',')+
          ' 高亮='+[].slice.call(document.querySelectorAll('#wrap-poem .poem-line')).findIndex(function(e){return e.classList.contains('on');}));
      }
      if(t>=5000){
        clearInterval(iv);
        out.push('5秒后 播放中='+Poem.playing+' 进度='+Poem.at+
          ' 按钮='+document.querySelector('#wrap-poem [data-action="p-read"]').textContent.trim()+
          ' 已播='+played.join(','));
        document.querySelector('#wrap-poem [data-action="p-read"]').click();
        out.push('按大按钮后 播放中='+Poem.playing+' 进度='+Poem.at);
        setTimeout(function(){
          out.push('又2秒 进度='+Poem.at+' 已播='+played.join(','));
          done(out);
        },2000);
      }
    },100);
  },300);
  </script>`,

  // 列表滚到一半点进详情，返回要接上原位；回首页再进来要从头；换筛选要回顶部
  // 真正滚动的是 .screen 本身（列表和详情共用同一个 section），不是 #wrap-*
  'scroll-carry': () => `<script>
  setTimeout(function(){
    var out=[]; S.sound=false;
    function scr(k){ return document.querySelector('.screen[data-screen="'+k+'"]'); }
    go('story'); renderStoryList();
    var s=scr('story');
    s.scrollTop=1600; void s.scrollHeight;
    var at0=s.scrollTop;
    document.querySelectorAll('#wrap-story [data-story]')[5].click();
    out.push('故事 进详情前='+at0+' 进详情后='+s.scrollTop+' 列表='+document.querySelector('#wrap-story').classList.contains('is-list'));
    document.querySelector('#backBtn').click();
    out.push('故事 返回后='+s.scrollTop+'（期望≈'+at0+'）');
    go('home'); renderHome(); go('story'); renderStoryList();
    out.push('故事 回首页再进='+s.scrollTop+'（期望 0）');
    go('poem'); renderPoemList();
    var p=scr('poem');
    p.scrollTop=2000; void p.scrollHeight;
    var pb0=p.scrollTop;
    document.querySelectorAll('#wrap-poem [data-kind]')[1].click();
    out.push('诗词 滚到='+pb0+' 换筛选后='+p.scrollTop+'（期望 0）');
    p.scrollTop=1500; void p.scrollHeight;
    var pb1=p.scrollTop;
    document.querySelectorAll('#wrap-poem [data-poem]')[3].click();
    document.querySelector('#backBtn').click();
    out.push('诗词 返回后='+p.scrollTop+'（期望≈'+pb1+'）');
    go('rhyme'); renderRhymeList();
    var r=scr('rhyme');
    r.scrollTop=900; void r.scrollHeight;
    var rb=r.scrollTop;
    document.querySelectorAll('#wrap-rhyme [data-rhyme]')[2].click();
    document.querySelector('#backBtn').click();
    out.push('儿歌 返回后='+r.scrollTop+'（期望≈'+rb+'）');
    S.age='big'; go('hanzi'); renderHanziList();
    var h=scr('hanzi');
    h.scrollTop=600; void h.scrollHeight;
    var hb=h.scrollTop;
    document.querySelectorAll('#wrap-hanzi [data-hanzi]')[2].click();
    document.querySelector('#backBtn').click();
    out.push('汉字 返回后='+h.scrollTop+'（期望≈'+hb+'）');
    done(out);
  },300);
  </script>`,

  // 家长中心里改限额/方向会整页重建：家长正看到下半页，不该被弹回顶部
  'parent-scroll': () => `<script>
  setTimeout(function(){
    var out=[]; S.sound=false;
    go('parent');
    var sc=document.querySelector('.screen[data-screen="parent"]');
    sc.scrollTop=600; void sc.scrollHeight;
    var at=sc.scrollTop;
    document.querySelector('#wrap-parent [data-limit-step]').click();
    out.push('改限额 前='+at+' 后='+sc.scrollTop+' 限额='+S.limitMin);
    sc.scrollTop=500; void sc.scrollHeight;
    var at2=sc.scrollTop;
    document.querySelector('#wrap-parent [data-orient]').click();
    out.push('改方向 前='+at2+' 后='+sc.scrollTop+' 方向='+S.orient);
    done(out);
  },300);
  </script>`,

  // 诗词按「词」筛选不该把今天推荐的那一批改写掉：切回「全部」看板要还是原来两三首
  'poem-today-filter': () => `<script>
  setTimeout(function(){
    var out=[]; S.sound=false;
    // 先钉一批「诗」当今日推荐，切到「词」时一首都不在里面，最容易被整批覆盖
    S.today.picks.poem = POEMS.filter(function(p){return p.kind!=='ci';}).slice(0,3).map(function(p){return p.id;});
    var before = S.today.picks.poem.slice();
    go('poem'); renderPoemList();
    document.querySelectorAll('#wrap-poem [data-kind]')[2].click();   // 词
    var after = S.today.picks.poem.slice();
    document.querySelectorAll('#wrap-poem [data-kind]')[0].click();   // 全部
    var back = S.today.picks.poem.slice();
    out.push('原='+before.join(',')+' 切词后='+after.join(',')+' 回全部='+back.join(','));
    out.push('今日推荐被筛选改写='+(before.join()!==back.join()));
    done(out);
  },300);
  </script>`,

  // 连点两次「导入」：第一次的异步解码晚回来，不能把第二次的坏码提示盖掉，
  // 更不能把旧数据落进存档（最后一次点击说了算）
  'import-race': () => `<script>
  setTimeout(function(){
    var out=[]; S.sound=false;
    var orig = decodeSaveCode, n = 0;
    decodeSaveCode = function(){
      n++;
      if(n===1) return new Promise(function(res){ setTimeout(function(){ res({stars:999}); }, 250); });
      return Promise.reject(new Error('坏码'));
    };
    go('parent'); renderParent();
    backupImport();   // 第一次：慢慢成功
    backupImport();   // 第二次：立刻失败，这才是最后一次点击
    setTimeout(function(){
      decodeSaveCode = orig;
      out.push('最后提示='+$('#backupMsg').textContent);
      out.push('星星='+S.stars+'（旧导入不该落地）');
      done(out);
    },700);
  },300);
  </script>`,

  // 从汉字详情/考考我按返回，离开时那股语音要收掉，不能跟到列表上继续念
  'hanzi-leave-mute': () => `<script>
  setTimeout(function(){
    var out=[]; var cancels=0, speaks=0;
    window.AndroidTts = {speak:function(){speaks++;}, enqueue:function(){}, cancel:function(){cancels++;}, setRate:function(){}};
    S.sound=true;
    go('hanzi'); openHanzi(HANZI[0].id);
    var c0=cancels, s0=speaks;
    document.querySelector('#backBtn').click();
    out.push('打开时开口='+(s0>0)+' 返回后 cancel 次数='+(cancels-c0));
    done(out);
  },300);
  </script>`,

  // 转屏/窗口缩放后彩花画布要跟着重算，否则还按开机时的 px 尺寸画，只盖住半个屏
  'fx-resize': () => `<script>
  setTimeout(function(){
    var out=[]; S.sound=false;
    var cv=document.getElementById('fx');
    var before=cv.width+'x'+cv.height;
    app.style.width='400px'; app.style.height='700px';
    window.dispatchEvent(new Event('resize'));
    out.push('开机='+before+' 缩放后画布='+cv.width+'x'+cv.height+' 容器='+app.clientWidth+'x'+app.clientHeight);
    out.push('画布跟上容器='+(cv.width===app.clientWidth && cv.height===app.clientHeight));
    done(out);
  },300);
  </script>`,

  // 自动弹放完整首：进度条最后一格也要点亮，不能停在「少一个音」的样子
  'auto-pips': () => `<script>
  setTimeout(function(){
    var out=[]; S.sound=false;
    go('music'); renderMusic();
    document.querySelector('#wrap-music [data-action="auto"]').click();
    var total=Music.song.seq.length;
    setTimeout(function(){
      var pips=document.querySelectorAll('#songProg i');
      var lit=[].slice.call(pips).filter(function(p){return p.classList.contains('done');}).length;
      out.push('曲目='+Music.song.name+' 音数='+total+' 进度条='+lit+'/'+pips.length+' 自动弹='+autoOn);
      out.push('文案='+document.querySelector('#musicTxt').textContent);
      done(out);
    }, 12000);
  },300);
  </script>`,

  // 儿歌的节奏（第十四批立，第三十八批改口径）：句间的停顿只能**写在谱上**——谱面写了休止音（音高 0）
  // 才有气口，代码一律不许自己补。所以「句子起点全在整拍上」如今是曲谱内容的性质（每句时值凑满整拍），
  // 不是 arrange 拿休止填出来的。既不能退回「每句硬塞 0.28s」，也不能像改前那样自动补到整拍。
  'rhyme-gap': () => `<script>
  setTimeout(function(){
    var out=[]; S.sound=false;
    var L=[{text:'一',notes:[[261.63,1]]},{text:'二',notes:[[293.66,2]]}];
    var p=AudioFX.arrange(L,{beat:.5});
    out.push('占满整拍的两句 starts='+JSON.stringify(p.starts)+' total='+p.total+' 期望[0,0.5]/1.5 紧挨='+(p.starts[1]===0.5 && Math.abs(p.total-1.5)<1e-9));
    var H=[{text:'一',notes:[[261.63,1.5]]},{text:'二',notes:[[293.66,1]]}];
    var h=AudioFX.arrange(H,{beat:.4});
    out.push('谱面没写休止→一个字都不补：差半拍的句末气口='+(h.starts[1]-1.5*.4).toFixed(3)+'s 期望 0 · 后一句起点='+h.starts[1].toFixed(3)+' 期望 0.600（踩在半拍上，因为谱上没停）='+(Math.abs(h.starts[1]-0.6)<1e-9 && h.starts[1]-0.6<1e-9));
    var H2=[{text:'一',notes:[[261.63,1.5],[0,.5]]},{text:'二',notes:[[293.66,1]]}];
    var h2=AudioFX.arrange(H2,{beat:.4});
    out.push('停顿只能写在谱上：休止音补出的气口='+(h2.starts[1]-1.5*.4).toFixed(3)+'s 期望 0.2 · 后一句起点='+h2.starts[1].toFixed(3)+' 期望 0.800 · 总时长='+h2.total.toFixed(3)+' 期望 1.200（休止照拍走）='+(Math.abs(h2.starts[1]-0.8)<1e-9 && Math.abs(h2.total-1.2)<1e-9));
    var g=AudioFX.arrange(L,{beat:.5,gap:.9});
    out.push('固定 gap 已摘掉（传 gap:.9 也不会长出空档）='+(g.starts[1]===0.5 && Math.abs(g.total-1.5)<1e-9));
    var rests=0, offBeat=[], air=[];
    RHYMES.forEach(function(r){
      var b=r.beat||.48, q=AudioFX.arrange(r.lines, r.beat?{beat:r.beat}:null);
      r.lines.forEach(function(ln,i){
        ln.notes.forEach(function(n){ if(!n[0]) rests++; });
        if(Math.abs(q.starts[i]/b-Math.round(q.starts[i]/b))>1e-6) offBeat.push(r.id+'#'+(i+1)+' 起点'+(q.starts[i]/b).toFixed(2)+'拍');
        if(i+1<r.lines.length){
          var used=0; ln.notes.forEach(function(n){ used+=(n[1]||1); });
          var a=q.starts[i+1]-(q.starts[i]+used*b);
          if(a>1e-9) air.push(+a.toFixed(3));
        }
      });
    });
    out.push(RHYMES.length+' 首句起点全在整拍上='+(offBeat.length===0)+' 违例='+offBeat.slice(0,6).join(','));
    out.push('代码自己补出来的句间气口 '+air.length+' 处（期望 0）'+(air.length?' 最短 '+Math.min.apply(null,air)+'s 最长 '+Math.max.apply(null,air)+'s':'')+' · 谱面显式休止 '+rests+' 个（停顿只认这一种写法）');
    done(out);
  },300);
  </script>`,

  // 每首歌的音必须落在同一个自然大调里，且句内不出现凭空一个大八度的跳进（孩子会听成「跑调」）。
  // 只剩生日快乐第三句的高八度是曲谱本来就有的。
  'rhyme-key': () => `<script>
  setTimeout(function(){
    var out=[]; S.sound=false;
    var MAJ=[0,2,4,5,7,9,11], ROOTS=[0,5,7,2,10,3,9,4]; // C F G D Bb Eb A E
    var pc=function(f){ var x=Math.round(1200*Math.log2(f/261.63)/100); return ((x%12)+12)%12; };
    var white={ 'bday#3#1':1 };
    var badKey=[], badJump=[];
    RHYMES.forEach(function(r){
      var pcs={}, all=[];
      r.lines.forEach(function(l){ l.notes.forEach(function(n){ var p=pc(n[0]); pcs[p]=1; if(all.indexOf(p)<0) all.push(p); }); });
      var ok=ROOTS.some(function(o){ return all.every(function(p){ return MAJ.indexOf(((p-o)%12+12)%12)>=0; }); });
      if(!ok) badKey.push(r.id+'['+all.join(',')+']');
      r.lines.forEach(function(l,li){
        for(var i=1;i<l.notes.length;i++){
          var iv=Math.round(12*Math.log2(l.notes[i][0]/l.notes[i-1][0]));
          if(Math.abs(iv)>=12 && !white[r.id+'#'+(li+1)+'#'+(i-1)]) badJump.push(r.id+'#L'+(li+1)+'N'+(i+1)+'='+iv);
        }
      });
    });
    out.push('调内='+(badKey.length===0)+' 违例='+badKey.join(' '));
    out.push('无多余八度跳='+(badJump.length===0)+' 违例='+badJump.join(' '));
    done(out);
  },300);
  </script>`,

  // 小燕子按 1=Bb 4/4 原谱（王云阶曲）逐音对：唱名和高低八度、每个音的时值都要对上。
  // 音高早就没错，错的是时值——原来「小燕子」四个音各占一拍，孩子听到的是一字一顿，
  // 原谱是两句八分音符接一个二分音符，唱出来才是「小燕子」一口气滑上去
  'rhyme-xiaoyanzi': () => `<script>
  setTimeout(function(){
    var out=[];
    var r=RHYMES.filter(function(x){return x.id==='xiaoyanzi';})[0];
    var NAME={0:'1',2:'2',4:'3',5:'4',7:'5',9:'6',11:'7'};
    var deg=function(f){
      var x=f, oct=0;
      while(x>520){ x/=2; oct++; }
      while(x<250){ x*=2; oct--; }
      var n=NAME[Math.round(12*Math.log2(x/261.63))%12];
      return n ? n+(oct>0?'^':oct<0?'_':'') : '?'+Math.round(f);
    };
    var got=[];
    r.lines.forEach(function(l){ l.notes.forEach(function(n){ got.push(deg(n[0])+':'+String(n[1]).replace(/^0/,'')); }); });
    var exp=[
      ['3:.5','5:.5','1^:.5','6:.5','5:2'],                                                   // 小燕子
      ['3:.5','5:.5','6:.5','1^:.5','5:2'],                                                   // 穿花衣
      ['1^:1.5','3^:.5','2^:1','1^:1','2^:.5','1^:.5','6:.5','1^:.5','5:2'],                  // 年年春天来这里
      ['3:1.5','5:.5','6:1','5:.5','6:.5','1^:1','2^:.5','5:.5','6:2'],                       // 我问燕子你为啥来
      ['3:.5','2:.5','1:1','2:2'],                                                            // 燕子说
      ['2:1','2:.5','3:.5','5:1','5:1','1^:1','2^:.5','3^:.5','5:2'],                          // 这里的春天最美丽
      ['3:.5','5:.5','1^:.5','6:.5','5:2'],                                                   // 小燕子
      ['3:.5','5:.5','6:.5','1^:.5','5:2'],                                                   // 告诉你
      ['1^:1.5','3^:.5','2^:1','1^:1'],                                                       // 今年这里
      ['2^:.5','1^:.5','6:.5','1^:.5','5:2'],                                                 // 更美丽
      ['3:1.5','5:.5','6:1','5:.5','6:.5','1^:1','2^:.5','5:.5','6:2'],                       // 我们盖起了大工厂
      ['3:1.5','1^:.5','6:1','5:1','3:.5','2:.5','1:1','2:2'],                                // 装上了新机器
      ['2:1.5','3:.5','5:2','1^:1.5','3^:.5','2^:1','1^:1','2^:.5','1^:.5','5:.5','6:.5','1^:2'] // 欢迎你长期住在这里
    ];
    var flat=[].concat.apply([],exp);
    var bad=[];
    flat.forEach(function(e,i){ if(got[i]!==e) bad.push('#'+(i+1)+' 期望'+e+' 实际'+(got[i]||'无')); });
    var beats=0; r.lines.forEach(function(l){ l.notes.forEach(function(n){ beats+=n[1]; }); });
    var plan=AudioFX.arrange(r.lines,{beat:r.beat});
    out.push('音数='+got.length+' 期望='+flat.length+' 全对='+(bad.length===0)+' 违例='+bad.slice(0,8).join('; '));
    out.push('总拍='+beats+' 期望=80 时长='+plan.total.toFixed(2)+'s 期望='+(80*r.beat).toFixed(2)+'s');
    out.push('句起点='+JSON.stringify(plan.starts.map(function(s){return +s.toFixed(2);}))+' 无空档='+(plan.starts.every(function(s,i){ return i===0 || Math.abs(s-plan.starts[i-1]-r.lines[i-1].notes.reduce(function(a,n){return a+n[1]*r.beat;},0))<1e-6; })));
    done(out);
  },300);
  </script>`,

  // 静音这把闸必须管住最后一条漏网的 <audio>：静音时点「听演唱」不能出声，
  // 演唱中途按静音要立刻把这一屏的歌停干净，结算定时器到点也不能再发星星
  'rhyme-mute': () => `<script>
  setTimeout(function(){
    var out=[];
    var r=RHYMES[0]; SONG_HAS[r.id]=true;
    var played=0;
    Object.defineProperty(HTMLMediaElement.prototype,'duration',{configurable:true,get:function(){return 2;}});
    Object.defineProperty(HTMLMediaElement.prototype,'src',{configurable:true,get:function(){return '';},set:function(){}});
    HTMLMediaElement.prototype.play=function(){ played++; return Promise.resolve(); };
    HTMLMediaElement.prototype.pause=function(){};
    function btn(t){ return document.querySelector('#wrap-rhyme [data-action="'+t+'"]'); }
    function lit(){ return [].slice.call(document.querySelectorAll('#wrap-rhyme .rhyme-line')).filter(function(e){return e.classList.contains('on')||e.classList.contains('done');}).length; }
    go('rhyme'); openRhyme(r.id);
    S.sound=false; renderSoundBtn();
    btn('r-song').click();
    out.push('静音起点 出声='+(played>0)+' playing='+Rhyme.playing+' 模式='+JSON.stringify(Rhyme.mode)+' 提示='+/已静音/.test($('#toast').textContent));
    var stars0=S.stars, had0=(S.learned.rhyme||[]).indexOf(r.id)>=0;
    S.sound=true; renderSoundBtn();
    btn('r-song').click();
    out.push('开声后 出声='+(played>0)+' playing='+Rhyme.playing+' 模式='+Rhyme.mode+' 按钮='+btn('r-song').textContent.trim());
    setTimeout(function(){
      out.push('唱到一半 高亮行='+lit()+' 按钮='+btn('r-song').textContent.trim());
      $('#soundBtn').click();
      out.push('按静音后 playing='+Rhyme.playing+' 模式='+JSON.stringify(Rhyme.mode)+' 高亮行='+lit()+' 按钮='+btn('r-song').textContent.trim()+' sound='+S.sound);
      var played1=played;
      btn('r-song').click();
      out.push('静音时再点听演唱 出声='+(played>played1)+' playing='+Rhyme.playing+' 提示='+/已静音/.test($('#toast').textContent));
      setTimeout(function(){
        var had1=(S.learned.rhyme||[]).indexOf(r.id)>=0;
        out.push('结算时点过后 星星加='+(S.stars-stars0)+' 记为已学='+(had1&&!had0));
        out.push('静音中途停 不结星='+(S.stars===stars0 && had1===had0));
        $('#soundBtn').click();
        btn('r-song').click();
        setTimeout(function(){
          var had2=(S.learned.rhyme||[]).indexOf(r.id)>=0;
          out.push('重新完整听完 星星加='+(S.stars-stars0)+' 记为已学='+had2+' playing='+Rhyme.playing+' 按钮='+btn('r-song').textContent.trim());
          out.push('正常结算='+(S.stars>stars0 && had2 && !Rhyme.playing));
          done(out);
        }, 5000);
      }, 5000);
    }, 600);
  },300);
  </script>`,

  // 自动弹中途被孩子按琴键接管/自己关掉：这一遍没听完，半截进度条要收起，
  // 不能留在屏幕上不动，看着像卡住了
  'auto-stop': () => `<script>
  setTimeout(function(){
    var out=[]; S.sound=false;
    go('music'); renderMusic();
    // 换一首够长的，保证中途停的时候还没弹完
    Music.song={name:'测试曲',seq:[0,1,2,3,4,5,6,7,8,9],beat:[1,1,1,1,1,1,1,1,1,1]};
    renderMusic();
    document.querySelector('#wrap-music [data-action="auto"]').click();
    setTimeout(function(){
      var p=document.querySelectorAll('#songProg i');
      var lit=[].slice.call(p).filter(function(x){return x.classList.contains('done');}).length;
      out.push('中途 显示='+document.getElementById('songProg').style.display+' 点亮='+lit+'/'+p.length);
      // 孩子按一个琴键接管
      document.querySelector('#wrap-music [data-key-idx="3"]').click();
      var q=document.querySelectorAll('#songProg i');
      var lit2=[].slice.call(q).filter(function(x){return x.classList.contains('done');}).length;
      var disp2=document.getElementById('songProg').style.display;
      out.push('按琴键接管 显示='+disp2+' 点亮='+lit2+' 自动弹='+autoOn);
      out.push('按琴键后已收起='+(disp2==='none' && lit2===0 && !autoOn));
      // 再开一次，用「自动弹」按钮自己关
      document.querySelector('#wrap-music [data-action="auto"]').click();
      setTimeout(function(){
        document.querySelector('#wrap-music [data-action="auto"]').click();
        var r=document.querySelectorAll('#songProg i');
        var lit3=[].slice.call(r).filter(function(x){return x.classList.contains('done');}).length;
        var disp3=document.getElementById('songProg').style.display;
        out.push('按钮再关 显示='+disp3+' 点亮='+lit3+' 自动弹='+autoOn);
        out.push('按钮关也已收起='+(disp3==='none' && lit3===0 && !autoOn));
        done(out);
      },1600);
    },1700);
  },300);
  </script>`,

  // 拼图互换两块时的彩花：必须在重画之前放，否则炸在一张已经摘下来的旧方块上（坐标全 0）
  'puzzle-burst': () => `<script>
  setTimeout(function(){
    var out=[]; S.sound=false;
    var calls=[];
    FX.burstAt=function(el,n){
      var r=el?el.getBoundingClientRect():null;
      calls.push({连在页面:!!(el&&el.isConnected), 宽:r?Math.round(r.width):-1, 左:r?Math.round(r.left):-1});
    };
    go('puzzle'); enterPuzzle();
    var ps=document.querySelectorAll('#wrap-puzzle .puzzle-piece');
    ps[0].click(); ps[1].click();
    out.push('交换两块后 burstAt 调用='+JSON.stringify(calls));
    done(out);
  },300);
  </script>`,

  // 今日完成清单里的 kind 来自导入码：constructor / __proto__ 这类键不能把家长中心弄白屏
  'items-proto': () => `<script>
  var out=[];
  S.today.items=['constructor:x','__proto__:y','toString:z','hasOwnProperty:q','story:'+STORIES[0].id];
  try{
    go('parent');
    var txt=$('#wrap-parent').textContent;
    out.push('家长中心渲染 卡片='+document.querySelectorAll('#wrap-parent .stat-card').length+
      ' 有今日完成='+(txt.indexOf('今天完成')>=0)+' 只留真内容='+(txt.indexOf(STORIES[0].title)>=0));
  }catch(e){ out.push('家长中心抛错:'+e.message); }
  done(out);
  </script>`,

  // 名字来自导入码（手写 JSON 也认）：带 emoji 时不能按 UTF-16 单元截。
  // 半个代理对进首页会把渲染进程直接弄崩（headless 实测 SIGILL），也会念不出来
  'name-emoji': () => `<script>
  setTimeout(function(){
    var out=[]; S.sound=false;
    function lone(s){
      for(var j=0;j<s.length;j++){
        var c=s.charCodeAt(j);
        if(c>=0xD800&&c<=0xDBFF){
          var n=s.charCodeAt(j+1);
          if(n>=0xDC00&&n<=0xDFFF){ j++; continue; }   // 成对的是好 emoji，跳过整对
          return true;
        }
        if(c>=0xDC00&&c<=0xDFFF) return true;
      }
      return false;
    }
    var clean = true;
    ['小柠檬🍋🍋','🍋🍋🍋🍋','小柠檬\\ud83c','柠檬'].forEach(function(v){
      S.name=v;
      try{ normalize(); }catch(e){ out.push('normalize抛错 '+e.message); clean=false; return; }
      if(lone(S.name) || Array.from(S.name).length>6) clean=false;
      out.push('输入='+JSON.stringify(v)+' → '+JSON.stringify(S.name)+' 码点='+Array.from(S.name).length+' 断代理='+lone(S.name)+' nick='+JSON.stringify(nick()));
    });
    // 「五个汉字 + emoji」：第 6 个字正好是两单元 emoji，老代码会把它劈成半个
    S.name='一二三四五🍋'; normalize();
    out.push('边界=五个汉字+emoji → '+JSON.stringify(S.name)+' 码点='+Array.from(S.name).length+' 断代理='+lone(S.name));
    clean = clean && !lone(S.name) && Array.from(S.name).length<=6 && S.name.indexOf('🍋')>=0;
    out.push('名字全部合格='+clean);
    var ok=true;
    try{ renderHome(); renderParent(); renderStickers(); }catch(e){ ok=false; out.push('渲染抛错 '+e.message); }
    out.push('三屏渲染='+ok+' 首页出现替换符='+(document.getElementById('app').textContent.indexOf(String.fromCharCode(0xFFFD))>=0));
    done(out);
  },400);
  </script>`,

  // 18 个游戏的出题器：跑遍两档年龄 × 三档掌握度 × 每档 25 局，
  // 只查「一题里不可能出现的坏题」：正确答案不唯一/没有、选项数不对、重复 key、
  // 排序题已经排好、答案数和算式对不上、听指令的点名不在选项里
  'game-invariants': () => `<script>
  setTimeout(function(){
    var bad=[], made=0;
    function chk(id,tag,cond,detail){ if(!cond) bad.push(id+' · '+tag+(detail?(' · '+detail):'')); }
    function uniq(a){ return new Set(a).size===a.length; }
    function nCorrect(opts){ return opts.filter(function(o){return o.correct;}).length; }
    function keys(a){ return a.map(function(x){return x.key;}); }
    var ages=['small','big'], lvs=[0,.5,1];
    Object.keys(GAME_CFG).forEach(function(id){
      ages.forEach(function(age){
        lvs.forEach(function(skv){
          S.age=age; S.skill[id]=skv;
          var want=adapt(id).opts;
          for(var t=0;t<25;t++){
            var r;
            try{ r=GAME_CFG[id].make(); }
            catch(e){ chk(id,'make 抛错',false,age+'/'+skv+' · '+e.message); break; }
            made++;
            if(id==='animals'||id==='colors'||id==='shapes'||id==='pattern'){
              chk(id,'选项数='+want,r.opts.length===want,age+'/'+skv+' 实际 '+r.opts.length);
              chk(id,'正确答案唯一',nCorrect(r.opts)===1,age+'/'+skv+' 有 '+nCorrect(r.opts)+' 个');
              chk(id,'选项 key 不重复',uniq(keys(r.opts)),keys(r.opts).join(','));
              chk(id,'选项都有图',r.opts.every(function(o){return typeof o.svg==='string'&&o.svg.length>18;}),age+'/'+skv);
            }
            if(id==='mix'){
              var lv=levelOf(id);
              var mixWant=S.age==='small'?(lv===2?3:2):(lv===0?3:lv===2?5:4);
              chk(id,'选项数按难度曲线='+mixWant,r.opts.length===mixWant,age+'/'+skv+' 实际 '+r.opts.length);
              chk(id,'正确答案唯一',nCorrect(r.opts)===1,age+'/'+skv+' 有 '+nCorrect(r.opts)+' 个');
              chk(id,'选项 key 不重复',uniq(keys(r.opts)),keys(r.opts).join(','));
              chk(id,'选项都有图',r.opts.every(function(o){return typeof o.svg==='string'&&o.svg.length>18;}),age+'/'+skv);
              chk(id,'答案组合唯一', nCorrect(r.opts)===1 && r.opts.filter(function(o){return o.correct;})[0].key===r.color.key+'-'+r.shape.key,age+'/'+skv);
            }
            if(id==='animals') chk(id,'target 在选项里且唯一',r.opts.filter(function(o){return o.key===r.target.key;}).length===1,age+'/'+skv);
            if(id==='colors') chk(id,'target 在选项里且唯一',r.opts.filter(function(o){return o.key===r.target.key;}).length===1,age+'/'+skv);
            if(id==='shapes') chk(id,'target 在选项里且唯一',r.opts.filter(function(o){return o.key===r.target.key;}).length===1,age+'/'+skv);
            if(id==='pattern'){
              chk(id,'序列长度',r.seq.length===4||r.seq.length===6,age+'/'+skv+' 实际 '+r.seq.length);
              chk(id,'答案在选项里',r.opts.some(function(o){return o.key===r.answer.key;}),age+'/'+skv);
            }
            if(id==='shadow'){
              chk(id,'正确答案唯一',nCorrect(r.opts)===1,age+'/'+skv);
              chk(id,'选项 key 不重复',uniq(keys(r.opts)),keys(r.opts).join(','));
              chk(id,'target 在选项里且唯一',r.opts.filter(function(o){return o.key===r.target.key;}).length===1,age+'/'+skv);
              chk(id,'至少 2 个影子',r.opts.length>=2,age+'/'+skv+' 实际 '+r.opts.length);
              var clash=function(a,b){ return (SHADOW_SAME[a]||'').split(' ').indexOf(b)>=0||(SHADOW_SAME[b]||'').split(' ').indexOf(a)>=0; };
              var same=false;
              for(var x=0;x<r.opts.length;x++) for(var y=x+1;y<r.opts.length;y++) if(clash(r.opts[x].key,r.opts[y].key)) same=true;
              chk(id,'同框没有两个一样的影子',!same,age+'/'+skv);
            }
            if(id==='compare'){
              chk(id,'答案侧合法',r.answer==='left'||r.answer==='right',age+'/'+skv+' 实际 '+r.answer);
              chk(id,'两边都在',!!(r.left&&r.right),age+'/'+skv);
              if(r.mode==='more'||r.mode==='long'){
                chk(id,'两边数量不等',r.left.n!==r.right.n,age+'/'+skv+' 左 '+r.left.n+' 右 '+r.right.n);
                chk(id,'两边数量为正',r.left.n>0&&r.right.n>0,age+'/'+skv);
                chk(id,'答案侧更多',r.answer==='left'?r.left.n>r.right.n:r.right.n>r.left.n,age+'/'+skv);
              }else{
                chk(id,'大小不同',r.left.px!==r.right.px,age+'/'+skv);
                chk(id,'答案侧更大',r.answer==='left'?r.left.px>r.right.px:r.right.px>r.left.px,age+'/'+skv);
              }
            }
            if(id==='counting'){
              chk(id,'答案在范围内',r.answer>=1&&r.answer<=adapt(id).countMax,age+'/'+skv+' 答案 '+r.answer);
              chk(id,'小鱼数=答案',r.slots.length===r.answer,age+'/'+skv+' '+r.slots.length+'!='+r.answer);
              chk(id,'数字盘 1..10',r.nums.length===10&&r.nums.join(',')==='1,2,3,4,5,6,7,8,9,10',age+'/'+skv);
              chk(id,'正确数字唯一',r.nums.filter(function(n){return n===r.answer;}).length===1,age+'/'+skv);
            }
            if(id==='order'){
              var n=r.n;
              chk(id,'slots 是排列',uniq(r.slots)&&r.slots.length===n&&r.slots.every(function(v){return v>=0&&v<n;}),age+'/'+skv+' '+r.slots.join(','));
              chk(id,'order 是排列',r.order.length===n&&r.order.every(function(v,i){return v===i;})||r.order.join(',')===r.order.slice().sort(function(a,b){return b-a;}).join(','),age+'/'+skv+' '+r.order.join(','));
              chk(id,'大小各不相同',uniq(r.sizes)&&r.sizes.length===n,age+'/'+skv+' '+r.sizes.join(','));
              chk(id,'没有预先排好',!r.slots.every(function(rank,pos){return rank===r.order[pos];}),age+'/'+skv);
            }
            if(id==='listen'){
              chk(id,'点名不重复',uniq(r.seq)&&r.seq.length===r.steps,age+'/'+skv+' '+r.seq.join(','));
              chk(id,'点名都在选项里',r.seq.every(function(k){return r.opts.some(function(o){return o.key===k;});}),age+'/'+skv);
              chk(id,'点名和标签对齐',r.labels.length===r.steps&&r.labels.every(function(x){return !!x;}),age+'/'+skv);
              chk(id,'选项 key 不重复',uniq(keys(r.opts)),keys(r.opts).join(','));
              chk(id,'步骤不超过选项数',r.steps<=r.opts.length,age+'/'+skv+' '+r.steps+'/'+r.opts.length);
            }
            if(id==='sort'){
              var nb=r.items.filter(function(x){return x.belong;}).length;
              chk(id,'该放进去的件数=需要数',nb===r.belongN,age+'/'+skv+' '+nb+'!='+r.belongN);
              chk(id,'选项 key 不重复',uniq(keys(r.items)),keys(r.items).join(','));
              chk(id,'总数在需要数..出题数之间',r.items.length>=r.belongN+1&&r.items.length<=6,age+'/'+skv+' 总 '+r.items.length+' 需 '+r.belongN);
              if(!r.cat.attr){
                chk(id,'干扰项不属于这一筐',r.items.filter(function(x){return !x.belong;}).every(function(x){return x.cat!==r.cat.name;}),age+'/'+skv);
              }else{
                chk(id,'属性筐只放会飞的',r.items.filter(function(x){return x.belong;}).every(function(x){return x.fly==='y';}),age+'/'+skv);
                chk(id,'属性筐干扰项都不会飞',r.items.filter(function(x){return !x.belong;}).every(function(x){return x.fly==='n';}),age+'/'+skv);
              }
            }
            if(id==='math'){
              chk(id,'算式成立',r.sub ? (r.a-r.b===r.ans&&r.a>r.b) : (r.a+r.b===r.ans),age+'/'+skv+' '+r.a+(r.sub?'-':'+')+r.b+'='+r.ans);
              chk(id,'正确答案唯一',nCorrect(r.opts)===1,age+'/'+skv);
              chk(id,'正确档就是答案',r.opts.filter(function(o){return o.correct;})[0].v===r.ans,age+'/'+skv);
              chk(id,'选项数',r.opts.length===want,age+'/'+skv+' 实际 '+r.opts.length);
              chk(id,'选项是正数且不重复',uniq(r.opts.map(function(o){return o.v;}))&&r.opts.every(function(o){return o.v>0&&o.v<=10;}),age+'/'+skv+' '+r.opts.map(function(o){return o.v;}).join(','));
            }
          }
        });
      });
    });
    S.age='small'; S.skill={};
    done({跑了多少题:made, 坏题:bad.slice(0,40), 坏题数:bad.length});
  },300);
  </script>`,

  // 故事/诗词/汉字的答题卡：每张都必须「只有一个正确答案、选项 key 不重复、都有图有字」，
  // 并且默认选项数符合适用年龄。内容表里写成两个 correct 或漏 svg，出题时才看得出来。
  'quiz-invariants': () => `<script>
  setTimeout(function(){
    var bad=[];
    function chk(tag,cond,detail){ if(!cond) bad.push(tag+(detail?(' · '+detail):'')); }
    function audit(tag,q){
      if(!q){ chk(tag+' 整个提问缺失',false,''); return; }
      chk(tag+' 提示为空',!!(q.prompt&&String(q.prompt).trim()),'');
      chk(tag+' 选项>=2',!!(q.opts&&q.opts.length>=2),'实际 '+((q.opts||[]).length));
      var opts=q.opts||[];
      var corr=opts.filter(function(o){return o.correct;}).length;
      chk(tag+' 正确答案唯一',corr===1,'有 '+corr+' 个');
      var ks=opts.map(function(o){return o.key;});
      chk(tag+' 选项 key 不重复',new Set(ks).size===ks.length,ks.join(','));
      chk(tag+' 都有 label',opts.every(function(o){return typeof o.label==='string'&&o.label.length>0;}),'');
      chk(tag+' 都有 svg',opts.every(function(o){return typeof o.svg==='string'&&o.svg.length>20;}),'');
    }
    STORIES.forEach(function(s){
      audit('故事 '+s.id+' quiz',s.quiz);
      if(s.quiz2) audit('故事 '+s.id+' quiz2',s.quiz2);
    });
    POEMS.forEach(function(p){ audit('诗 '+p.id, p.quiz); });
    ['small','big'].forEach(function(age){
      S.age=age;
      var n=adapt('hanzi').opts, pool=ageList(HANZI,'hanzi');
      HANZI.forEach(function(h){
        if(pool.indexOf(h)<0) return;      // 当前年龄看不到的字不检查
        var others=shuffle(pool.filter(function(x){return x.id!==h.id;})).slice(0,n-1);
        var opts=shuffle([h].concat(others)).map(function(x,i){return {key:x.id,correct:x.id===h.id,label:x.py,svg:ART.char(x.char,'#FFC53D')};});
        audit('汉字 '+age+' '+h.id,{prompt:'「'+h.mean+'」是哪个字？',opts:opts});
        var corr=opts.filter(function(o){return o.correct;}).length;
        chk('汉字 '+age+' '+h.id+' 正确数=1',corr===1,'有 '+corr+' 个');
        chk('汉字 '+age+' '+h.id+' 选项数',opts.length===n,'实际 '+opts.length);
      });
    });
    S.age='small';
    var storyQ=STORIES.reduce(function(a,s){return a+(s.quiz?1:0)+(s.quiz2?1:0);},0);
    done({故事题:storyQ, 诗题:POEMS.filter(function(p){return !!p.quiz;}).length, 坏卡:bad.slice(0,40), 坏卡数:bad.length});
  },300);
  </script>`
};

const BAD = [
  ['垃圾字符串', 'not json at all {{{'],
  ['null', 'null'],
  ['数组', '[1,2,3]'],
  ['负数星星+空today', '{"stars":-8,"earned":"x","today":null,"learned":null,"themes":"cream","theme":"nope","history":"nope","skill":null,"ach":null,"name":"   ","limitMin":-5,"extraMin":null,"age":null,"sound":null,"stickers":null}'],
  ['history里有null', '{"history":[null,{"date":"2026-01-01"}],"today":{"date":"2020-01-01","seconds":3},"achievements":null}'],
  ['贴纸里有鬼', '{"stickers":[null,"nope","cat"],"stars":5,"today":{"date":"2020-01-01","seconds":9}}'],
  ['日期里塞HTML', '{"history":[{"date":"2026-11-30<img src=x onerror=\\"window.__pwn=1\\">","sec":60}],"today":{"date":"2026-12-08","seconds":9},"name":"小柠檬"}'],
  ['主题重复', '{"themes":["ocean","ocean","cream"],"theme":"ocean","stars":5,"today":{"date":"2020-01-01","seconds":9}}'],
  ['进度写成数组', '{"learned":[],"skill":[],"ach":{},"today":{"date":"2026-12-08","seconds":0,"per":[],"picks":{}},"stars":5}']
];

function run(body, extraHead, w = 900, h = 420){
  const file = path.join(ROOT, '_edge.html');
  fs.writeFileSync(file, html
    .replace('<body>', '<body>' + (extraHead || ''))
    .replace('</body>', '<style>*{animation:none!important;transition:none!important}</style>' + PRELUDE + body + '\n</body>'), 'utf8');
  const dom = execFileSync(CHROME, ['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files',
    '--window-size='+w+','+h,'--force-device-scale-factor=1','--virtual-time-budget=40000','--dump-dom',
    'file:///'+file.replace(/\\/g,'/')], {maxBuffer:1e8, encoding:'utf8'});
  return (dom.match(/<pre id="geo">(.*?)<\/pre>/s) || ['','【无输出】'])[1]
    .replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
}

const want = process.argv[2];
const SEED_ONLY = ['bad-save','good-save'];
const names = Object.keys(scen).filter(n => !SEED_ONLY.includes(n) && (!want || n === want));
for(const n of names){
  console.log('\n===== ' + n + ' =====');
  let out = '';
  try{ out = run(scen[n]()); }catch(e){ out = 'THROW ' + String(e.message).slice(0,300); }
  console.log(out);
}
if(!want || want === 'story-geo'){
  console.log('\n===== story-geo 竖屏 500x900 =====');
  console.log(run(scen['story-geo'](), '', 500, 900));
}
if(!want || want === 'bad-save'){
  for(const [tag, payload] of BAD){
    console.log('\n===== 存档:' + tag + ' =====');
    let out = '';
    try{
      out = run(`<script>
        setTimeout(function(){
          var out=[];
          out.push('stars='+JSON.stringify(S.stars)+' earned='+JSON.stringify(S.earned)+' age='+JSON.stringify(S.age)+' sound='+JSON.stringify(S.sound));
          out.push('limit='+JSON.stringify(S.limitMin)+' extra='+JSON.stringify(S.extraMin)+' theme='+JSON.stringify(S.theme)+' themes='+JSON.stringify(S.themes));
          out.push('today.date='+S.today.date+' sec='+S.today.seconds+' per.counting='+JSON.stringify(S.today.per&&S.today.per.counting));
          out.push('history='+JSON.stringify(S.history).slice(0,90)+' stickers='+JSON.stringify(S.stickers).slice(0,60));
          out.push('name='+JSON.stringify(nick()));
          try{ renderHome(); renderParent(); renderShop(); renderStickers(); out.push('渲染OK 卡片='+document.querySelectorAll('#gameGrid [data-game]').length+' 连续='+streakDays()); }catch(e){ out.push('渲染抛错: '+e.message); }
          out.push('xss='+(!!window.__pwn)+' 坏日期已丢='+!S.history.some(function(h){return /</.test(h.date);})+' 主题已去重='+(new Set(S.themes).size===S.themes.length));
          try{
            recordSkill('animals', true);
            if(!S.today.per || typeof S.today.per!=='object' || Array.isArray(S.today.per)) S.today.per = {};
            S.today.per.animals = S.today.per.animals || {sec:0,n:0,ok:0};
            S.today.per.animals.sec = 7;
            saveNow();
            var back = JSON.parse(localStorage.getItem('qiqu-v1') || '{}');
            out.push('落盘后 数组型 learned='+Array.isArray(back.learned)+' skill='+Array.isArray(back.skill)+' ach='+Array.isArray(back.ach)+' per='+Array.isArray(back.today&&back.today.per));
            out.push('落盘后 字符串键 skill.animals='+JSON.stringify(back.skill&&back.skill.animals)+' per.animals.sec='+JSON.stringify(back.today&&back.today.per&&back.today.per.animals&&back.today.per.animals.sec));
          }catch(e){ out.push('落盘检查抛错: '+e.message); }
          done(out);
        },400);
      </script>`, '<script>try{localStorage.setItem("qiqu-v1",'+JSON.stringify(payload)+');}catch(e){window.__preErr=String(e);}</script>');
    }catch(e){ out = 'THROW ' + String(e.message).slice(0,300); }
    console.log(out);
  }
}
if(!want || want === 'good-save'){
  const seed = `<script>
    var d=new Date(); var k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    try{ localStorage.setItem('qiqu-v1', JSON.stringify({
      stars:42, earned:57, stickers:['cat','dog','nope','fish'], age:'big', sound:false,
      limitMin:25, extraMin:5, orient:'portrait', name:'小柠檬',
      learned:{story:['s1','s2'],poem:['p1'],rhyme:[],hanzi:['h1']},
      skill:{animals:.8,poem:.3},
      history:[{date:'2026-11-28',sec:600,correct:9,done:3,skill:{animals:.7}},{date:'2026-11-29',sec:300,correct:4,done:1,skill:{}},{date:'2026-11-27',sec:120,correct:2,done:1}],
      themes:['cream','ocean','grape'], theme:'ocean', ach:{first:true,star50:false},
      today:{date:k,seconds:421,correct:6,completions:2,bonus:true,items:['poem:x'],per:{animals:{sec:30,correct:1,done:1}}}
    })); }catch(e){}
  </script>`;
  console.log('\n===== 正常存档往返 =====');
  let out = '';
  try{ out = run(scen['good-save'](), seed); }catch(e){ out = 'THROW ' + String(e.message).slice(0,300); }
  console.log(out);
}
fs.unlinkSync(path.join(ROOT, '_edge.html'));

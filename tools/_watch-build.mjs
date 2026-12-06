// 用法：node tools/_watch-build.mjs <sha>  —— 轮询这次提交的 APK 构建（不装环境，本地只查 Actions）
const sha = process.argv[2];
const API = 'https://api.github.com/repos/JiaBoJack/qiqu-kids';
const get = async (u) => (await fetch(u, {headers: {'User-Agent':'qiqu-build-watch', 'Accept':'application/vnd.github+json'}})).json();

let run = null;
for(let i=0; i<20 && !run; i++){
  const rs = await get(API + '/actions/runs?per_page=20');
  run = (rs.workflow_runs||[]).find(r => r.head_sha.startsWith(sha) && /APK/i.test(r.name||''));
  if(!run) await new Promise(r=>setTimeout(r,5000));
}
if(!run){ console.log('NO_RUN_FOUND'); process.exit(0); }
console.log('RUN ' + run.id + ' ' + run.name + ' -> ' + run.html_url);
let last = '';
for(;;){
  const r = await get(API + '/actions/runs/' + run.id);
  const line = r.status + ' ' + (r.conclusion||'');
  if(line !== last){ console.log('  ' + new Date().toTimeString().slice(0,8) + ' ' + line); last = line; }
  if(r.status === 'completed') break;
  await new Promise(x=>setTimeout(x,15000));
}
const art = await get(API + '/actions/runs/' + run.id + '/artifacts');
console.log('ARTIFACTS ' + (art.artifacts||[]).map(a => a.name + ' ' + (a.size_in_bytes/1048576).toFixed(1) + 'MB').join(', ') || 'none');

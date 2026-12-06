// 用法：node tools/_get-apk.mjs [run号] —— 把 Actions 打好的 qiqu-kids-apk 取到本地 apk/app-debug.apk
// 本机不装 gh 也不装别的工具链：token 从 git 的凭据管理器现取（只在内存里，不落盘、不打印），
// 然后直接打 GitHub API 下载 artifact zip，用系统自带的 tar 解开。
import {execFileSync} from 'child_process';
import fs from 'fs';
import path from 'path';
const ROOT = path.join(import.meta.dirname, '..');
const REPO = 'JiaBoJack/qiqu-kids';
const API = 'https://api.github.com';

function token(){
  const out = execFileSync('git', ['credential', 'fill'], {input:'protocol=https\nhost=github.com\n\n', encoding:'utf8'});
  const m = /^password=(.+)$/m.exec(out);
  if(!m) throw new Error('拿不到 github 凭据，先在浏览器里登录一次或配置 git 凭据');
  return m[1].trim();
}
const api = (u, t) => JSON.parse(execFileSync('curl', ['-sS','-H','Authorization: Bearer '+t,
  '-H','Accept: application/vnd.github+json','-H','X-GitHub-Api-Version: 2022-11-28', u], {maxBuffer:1e7, encoding:'utf8'}));

const t = token();
let runId = process.argv[2];
if(!runId){
  const r = api(`${API}/repos/${REPO}/actions/workflows/android.yml/runs?branch=main&status=success&per_page=1`, t);
  if(!r.workflow_runs || !r.workflow_runs.length) throw new Error('没有成功的构建记录');
  runId = r.workflow_runs[0].id;
}
const arts = api(`${API}/repos/${REPO}/actions/runs/${runId}/artifacts`, t).artifacts || [];
const apk = arts.find(a=>a.name==='qiqu-kids-apk');
if(!apk) throw new Error('run ' + runId + ' 里没有 qiqu-kids-apk 这个 artifact（现有：' + arts.map(a=>a.name).join(',') + '）');
console.log('run', runId, '·', apk.name, (apk.size_in_bytes/1048576).toFixed(1)+'MB', '·', apk.expired ? '已过期' : '可下载');

const zip = path.join(ROOT, '_apk.zip');
execFileSync('curl', ['-sSL','-H','Authorization: Bearer '+t,'-o',zip, apk.archive_download_url], {maxBuffer:1e7});
if(!fs.existsSync(zip) || fs.statSync(zip).size < 1000) throw new Error('下载到的 zip 不对，检查凭据或网络');
const dir = path.join(ROOT, '_apk_unzip');
fs.rmSync(dir, {recursive:true, force:true}); fs.mkdirSync(dir, {recursive:true});
execFileSync('C:/Windows/System32/tar.exe', ['-xf', zip, '-C', dir]);
const found = [];
(function walk(d){ for(const f of fs.readdirSync(d,{withFileTypes:true})){
  const p = path.join(d,f.name); if(f.isDirectory()) walk(p); else if(/\.apk$/i.test(f.name)) found.push(p); } })(dir);
if(!found.length) throw new Error('zip 里没有 apk 文件');
fs.mkdirSync(path.join(ROOT,'apk'), {recursive:true});
const dst = path.join(ROOT,'apk','app-debug.apk');
fs.copyFileSync(found[0], dst);
fs.rmSync(zip, {force:true}); fs.rmSync(dir, {recursive:true, force:true});
console.log('->', dst, (fs.statSync(dst).size/1048576).toFixed(1)+'MB');

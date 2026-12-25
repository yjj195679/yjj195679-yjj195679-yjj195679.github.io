(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const PRIVATE = 'https://iz2ze7ctyv63iadmgm9iarz.tail655bb5.ts.net';
  const API = location.hostname.endsWith('.ts.net') ? location.origin : PRIVATE;
  const editor = $('code');
  const workspace = $('workspace');
  const storeKey = 'tpm.compiler.workspace.v2';
  const templates = {
    cpp17: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n    cout << a + b << endl;\n    return 0;\n}\n',
    c17: '#include <stdio.h>\n\nint main(void) {\n    int a, b;\n    if (scanf("%d%d", &a, &b) != 2) return 1;\n    printf("%d\\n", a + b);\n    return 0;\n}\n'
  };
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);
  let files = [{id:newId(),name:'main.cpp',language:'cpp17',code:templates.cpp17,stdin:'10 20'}];
  let activeId = files[0].id;
  let authorization = '';
  let connected = false;
  let busy = false;
  let aiController = null;
  let history = [];
  let diagnosticsText = '';
  let toastTimer;
  let saveTimer;
  let renameMode = false;
  const current = () => files.find(f=>f.id === activeId) || files[0];
  const languageName = value => ({c17:'C17',cpp17:'C++17',cpp20:'C++20'}[value] || value);
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey) || 'null');
    if (saved && Array.isArray(saved.files) && saved.files.length) {
      const valid = saved.files.filter(f=>typeof f.id==='string' && typeof f.name==='string' && typeof f.code==='string' && f.code.length<=50000 && ['c17','cpp17','cpp20'].includes(f.language)).slice(0,20);
      if (valid.length) {files=valid;activeId=valid.some(f=>f.id===saved.activeId)?saved.activeId:valid[0].id;}
    } else if (location.hostname.endsWith('.ts.net') && localStorage.getItem('code')) {
      files[0].code=localStorage.getItem('code').slice(0,50000);
      files[0].stdin=(localStorage.getItem('stdin')||'').slice(0,20000);
      const lang=localStorage.getItem('language');
      if (['c17','cpp17','cpp20'].includes(lang)) files[0].language=lang;
    }
  } catch (_) {}
  files.forEach(f=>{delete f.buildId; delete f.builtCode;});
  try {document.body.classList.toggle('dark',(localStorage.getItem('tpm.compiler.theme')|| (matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))==='dark');} catch (_) {}
  if (innerWidth<=620) workspace.classList.add('no-ai');
  for (const id of ['private-link','login-private']) $(id).href=PRIVATE;
  if (API===location.origin) {
    $('private-link').textContent='返回个人网站 ↗';
    $('private-link').href='https://1956799.xyz/';
    $('connection-banner').querySelector('span').textContent='私有工作台 · 登录后可编译运行，并使用 DeepSeek 助教。';
  }
  function toast(text) {
    $('toast').textContent=text; $('toast').hidden=false;
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('toast').hidden=true,3500);
  }
  function save() {
    clearTimeout(saveTimer);
    saveTimer=setTimeout(()=>{
      try {
        localStorage.setItem(storeKey,JSON.stringify({files:files.map(({id,name,code,language,stdin})=>({id,name,code,language,stdin})),activeId}));
        $('save-state').textContent='已自动保存到此设备';
      } catch (_) {$('save-state').textContent='存储空间不足，请下载源码';}
    },250);
  }
  function setStatus(text){$('status').textContent=text;}
  const escapeHTML = s => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const keyword = new Set(('alignas alignof auto bool break case catch char class const constexpr consteval continue decltype default delete do double else enum explicit extern false float for friend if inline int long namespace new noexcept nullptr operator private protected public register return short signed sizeof static struct switch template this throw true try typedef typename union unsigned using virtual void volatile while include define cin cout endl std string vector map set sort main printf scanf size_t concept requires').split(' '));
  function highlight(code) {
    const tokens=/(\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|^\s*#[^\n]*|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b|\b[a-zA-Z_]\w*\b)/gm;
    let html='',last=0,match;
    while ((match=tokens.exec(code))) {
      html+=escapeHTML(code.slice(last,match.index));
      const token=match[0];
      const kind=token.startsWith('//')||token.startsWith('/*')?'comment':token[0]==='"'||token[0]==="'"?'string':/^\s*#/.test(token)?'pre':/^\d/.test(token)?'number':keyword.has(token)?'key':'';
      html+=kind?'<span class="tok-'+kind+'">'+escapeHTML(token)+'</span>':escapeHTML(token);
      last=tokens.lastIndex;
    }
    return html+escapeHTML(code.slice(last))+'\n';
  }
  function renderEditor() {
    $('highlight').innerHTML=highlight(editor.value);
    $('line-numbers').textContent=Array.from({length:editor.value.split('\n').length},(_,i)=>i+1).join('\n');
    syncScroll();cursor();
  }
  function syncScroll(){ $('highlight').style.transform=`translate(${-editor.scrollLeft}px,${-editor.scrollTop}px)`; $('line-numbers').style.transform=`translateY(${-editor.scrollTop}px)`; }
  function cursor(){const before=editor.value.slice(0,editor.selectionStart).split('\n');$('cursor').textContent=`Ln ${before.length}, Col ${before.at(-1).length+1}`;}
  function renderFiles(){
    $('file-list').replaceChildren();$('file-tabs').replaceChildren();
    files.forEach(file=>{
      const item=document.createElement('button');item.className='file-item'+(file.id===activeId?' active':'');
      const icon=document.createElement('span');icon.className='file-icon';icon.textContent=file.language==='c17'?'C':'C++';
      const name=document.createElement('span');name.textContent=file.name;item.append(icon,name);item.onclick=()=>activate(file.id);$('file-list').append(item);
      const tab=document.createElement('button');tab.className='file-tab';tab.setAttribute('role','tab');tab.setAttribute('aria-selected',String(file.id===activeId));tab.title=file.name;
      const label=document.createElement('span');label.textContent=file.name;
      const close=document.createElement('span');close.className='tab-close';close.textContent='×';close.setAttribute('aria-label','关闭 '+file.name);close.onclick=e=>{e.stopPropagation();closeFile(file.id);};
      tab.append(label,close);tab.onclick=()=>activate(file.id);tab.ondblclick=()=>{activate(file.id);openFileDialog(true);};$('file-tabs').append(tab);
    });
    $('title-file').textContent=current().name;document.title=current().name+' · C/C++ 工作台';
  }
  function activate(id){
    if (busy) return toast('请先等待当前任务完成。');
    activeId=id;const file=current();editor.value=file.code;$('stdin').value=file.stdin||'';$('language').value=file.language;
    $('status-language').textContent=languageName(file.language);renderEditor();renderFiles();save();
  }
  function changed(){
    const file=current();file.code=editor.value;delete file.buildId;delete file.builtCode;
    $('save-state').textContent='正在保存…';renderEditor();save();
  }
  function replaceSelection(text){editor.setRangeText(text,editor.selectionStart,editor.selectionEnd,'end');changed();editor.focus();}
  function applyCode(text){
    const file=current();file.previousCode=editor.value;editor.value=text.slice(0,50000);changed();toast('已应用代码；可从编辑菜单撤销本次替换。');
  }
  function closeFile(id){
    if (busy) return toast('请等待任务完成。');
    if (files.length===1) return toast('请至少保留一个源文件。');
    // 关闭仅移除工作区标签；先保留一次可恢复的关闭记录。
    const file=files.find(f=>f.id===id);
    try {localStorage.setItem('tpm.compiler.lastClosed',JSON.stringify(file));} catch (_) {}
    files=files.filter(f=>f.id!==id);activate(activeId===id?files[0].id:activeId);toast('已关闭文件，可从「文件」菜单恢复最近关闭的一份。');
  }
  function openFileDialog(rename=false){
    renameMode=rename;$('file-dialog-title').textContent=rename?'重命名文件':'新建源文件';$('filename').value=rename?current().name:'main'+(files.length+1)+'.cpp';$('filename-error').textContent='';$('file-dialog').showModal();$('filename').select();
  }
  $('file-form').onsubmit=e=>{
    e.preventDefault();const name=$('filename').value.trim();
    if (!/^[^/\\\x00-\x1f]{1,80}\.(?:c|cpp|cc|cxx|h|hpp)$/i.test(name)) return $('filename-error').textContent='请输入 .c 或 .cpp 等源文件名，不包含路径。';
    if (files.some(f=>f.name===name && (!renameMode||f.id!==activeId))) return $('filename-error').textContent='已有同名文件。';
    if (renameMode) {current().name=name;renderFiles();save();}
    else {if(files.length>=20)return $('filename-error').textContent='最多打开 20 个文件。';const language=/\.c$/i.test(name)?'c17':'cpp17';const file={id:newId(),name,language,code:templates[language],stdin:''};files.push(file);activate(file.id);}
    $('file-dialog').close();editor.focus();
  };
  $('close-file-dialog').onclick=()=>$('file-dialog').close();
  $('open-file').onchange=async e=>{
    const chosen=[...e.target.files];
    for (const file of chosen) {
      if (files.length>=20 || file.size>60000) {toast('文件过大或打开文件已达 20 个。');continue;}
      let name=file.name.slice(0,80);if(files.some(f=>f.name===name))name='copy-'+Date.now()+'-'+name;
      const entry={id:newId(),name,language:/\.c$/i.test(name)?'c17':'cpp17',code:(await file.text()).slice(0,50000),stdin:''};files.push(entry);activate(entry.id);
    }
    e.target.value='';
  };
  function download(){const file=current();const url=URL.createObjectURL(new Blob([editor.value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setStatus('已下载 '+file.name);}
  function showPane(name){
    document.querySelectorAll('[data-pane]').forEach(b=>{const yes=b.dataset.pane===name;b.classList.toggle('active',yes);b.setAttribute('aria-selected',String(yes));});
    ['diagnostics','stdin','stdout'].forEach(p=>$('pane-'+p).hidden=p!==name);
  }
  document.querySelectorAll('[data-pane]').forEach(b=>b.onclick=()=>showPane(b.dataset.pane));
  $('stdin').oninput=()=>{current().stdin=$('stdin').value.slice(0,20000);save();};
  $('language').onchange=()=>{current().language=$('language').value;delete current().buildId;$('status-language').textContent=languageName(current().language);renderFiles();save();};
  editor.addEventListener('input',()=>{if(editor.value.length>50000){editor.value=editor.value.slice(0,50000);toast('源代码上限为 50,000 字符。');}changed();});
  editor.addEventListener('scroll',syncScroll);['click','keyup','select'].forEach(event=>editor.addEventListener(event,cursor));
  function markConnected(yes){
    connected=yes;$('connect').classList.toggle('connected',yes);$('connection-text').textContent=yes?'已连接 · admin':'连接服务器';
    setStatus(yes?'服务器已连接':'尚未连接服务器');
  }
  async function request(path,body,signal){
    let response;
    try {response=await fetch(API+path,{method:body===undefined?'GET':'POST',credentials:'omit',headers:{Authorization:authorization,...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),signal});}
    catch(error){if(error.name==='AbortError')throw error;throw new Error('无法连接私有服务器。请检查 Tailscale，或点击「打开私有工作台」。');}
    if(response.status===401){markConnected(false);authorization='';throw new Error('登录已失效，请重新连接服务器。');}
    if(!response.ok){let data;try{data=await response.json();}catch(_){}throw new Error(typeof data?.detail==='string'?data.detail:'服务器请求失败（'+response.status+'）');}
    return response;
  }
  function needLogin(){if(connected)return false;$('login-error').textContent='';$('login-dialog').showModal();$('password').focus();return true;}
  $('connect').onclick=()=>{$('login-error').textContent='';$('login-dialog').showModal();$('password').focus();};
  $('close-login').onclick=()=>$('login-dialog').close();
  $('login-form').onsubmit=async e=>{
    e.preventDefault();$('login-submit').disabled=true;$('login-error').textContent='正在连接…';
    const raw=$('username').value+':'+$('password').value;
    authorization='Basic '+btoa(String.fromCharCode(...new TextEncoder().encode(raw)));
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),15000);
    try {
      const response=await request('/api/session',undefined,controller.signal);const session=await response.json();markConnected(true);
      $('ai-model').textContent=session.model==='deepseek-flash'?'DeepSeek V4.1 Flash':session.model;
      $('ai-state').textContent=session.ai_ready?'深度思考已就绪':'服务器尚未配置 AI';
      $('password').value='';$('login-dialog').close();toast('已连接，可以编译运行。');
    }catch(error){authorization='';markConnected(false);$('login-error').textContent=error.name==='AbortError'?'连接超时，请先开启 Tailscale。':error.message;}
    finally{clearTimeout(timer);$('login-submit').disabled=false;}
  };
  function setBusy(yes,text='就绪'){
    busy=yes;document.querySelectorAll('.build-action').forEach(b=>b.disabled=yes);$('stop').disabled=!yes;$('language').disabled=yes;editor.readOnly=yes;$('task-info').textContent=text;setStatus(text);
  }
  function renderDiagnostics(result){
    diagnosticsText=result.output||'';const target=$('pane-diagnostics');target.replaceChildren();
    const summary=document.createElement('div');summary.className='diagnostic-summary '+(result.ok?'success':'error');summary.textContent=(result.ok?'编译成功':'编译失败')+' · '+result.duration_ms+' ms';target.append(summary);
    const rows=[];const regex=/(?:\/work\/)?main\.(?:cpp|c):(\d+):(\d+):\s*(fatal error|error|warning|note):\s*(.*)/g;
    let match;while((match=regex.exec(diagnosticsText)))rows.push({line:Number(match[1]),column:Number(match[2]),kind:match[3],message:match[4]});
    const errors=rows.filter(r=>r.kind.includes('error')).length;$('error-badge').textContent=errors?String(errors):'';
    if(rows.length){const table=document.createElement('table');table.className='diagnostic-table';const body=document.createElement('tbody');rows.forEach(row=>{const tr=document.createElement('tr');for(const [value,cls] of [[row.line+':'+row.column,'line'],[row.kind,'kind'],[row.message,'message']]){const td=document.createElement('td');td.textContent=value;td.className=cls;tr.append(td);}tr.onclick=()=>goToLine(row.line,row.column);body.append(tr);});table.append(body);target.append(table);}
    if(diagnosticsText){const log=document.createElement('pre');log.className='raw-log';log.textContent=diagnosticsText;target.append(log);}
  }
  function goToLine(line,column=1){const lines=editor.value.split('\n');let pos=0;for(let i=0;i<Math.min(line-1,lines.length);i++)pos+=lines[i].length+1;pos+=Math.max(0,column-1);editor.focus();editor.setSelectionRange(pos,pos);editor.scrollTop=Math.max(0,(line-5)*23);cursor();}
  async function execute(action){
    if(busy || needLogin())return;
    const file=current();setBusy(true,action==='run'?'正在运行…':'正在编译…');
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),40000);
    try {
      if(action!=='run' && !(action==='buildrun' && file.buildId && file.builtCode===editor.value && Date.now()-(file.builtAt||0)<1700000)){
        showPane('diagnostics');const response=await request('/api/build',{code:editor.value,language:file.language},controller.signal);const result=await response.json();renderDiagnostics(result);
        if(!result.ok){setStatus('编译失败，请查看编译信息');return;}
        file.buildId=result.build_id;file.builtCode=editor.value;file.builtAt=Date.now();
        if(action==='build'){setStatus('编译成功，可以运行');return;}
      }
      if(!file.buildId || file.builtCode!==editor.value)throw new Error('当前代码尚未编译，或编译后已修改。请先编译，或点击「编译运行」。');
      $('task-info').textContent='正在运行…';setStatus('正在运行…');showPane('stdout');$('stdout').textContent='正在运行…';$('run-summary').textContent='';
      const response=await request('/api/run',{build_id:file.buildId,stdin:$('stdin').value},controller.signal);const result=await response.json();
      $('stdout').textContent=result.output||'（程序没有输出）';$('run-summary').textContent=`退出码 ${result.exit_code} · ${result.duration_ms} ms · 运行上限 3 秒 / 256 MB`;
      setStatus(result.ok?'运行完成':'程序已结束，退出码 '+result.exit_code);
    }catch(error){const message=error.name==='AbortError'?'任务等待超时，请重试。':error.message;toast(message);setStatus(message);if(action==='run'||action==='buildrun')$('stdout').textContent=message;}
    finally{clearTimeout(timer);const text=$('status').textContent;setBusy(false,text);}
  }
  async function stop(){if(!busy)return;try{await request('/api/stop',{});setStatus('已发送停止请求');}catch(error){toast(error.message);}}
  $('clear-console').onclick=()=>{const active=document.querySelector('[data-pane].active').dataset.pane;if(active==='diagnostics'){$('pane-diagnostics').replaceChildren();diagnosticsText='';$('error-badge').textContent='';}if(active==='stdout'){$('stdout').textContent='';$('run-summary').textContent='';}if(active==='stdin'){$('stdin').value='';current().stdin='';save();}};
  function findNext(){const term=$('find-text').value;if(!term)return;const start=editor.selectionEnd;let pos=editor.value.indexOf(term,start);if(pos<0)pos=editor.value.indexOf(term);$('find-count').textContent=pos<0?'未找到':editor.value.split(term).length-1+' 处';if(pos>=0){editor.focus();editor.setSelectionRange(pos,pos+term.length);const line=editor.value.slice(0,pos).split('\n').length;editor.scrollTop=Math.max(0,(line-5)*23);cursor();}}
  $('find-next').onclick=findNext;$('find-text').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();findNext();}};
  $('replace-one').onclick=()=>{const term=$('find-text').value;if(term && editor.value.slice(editor.selectionStart,editor.selectionEnd)===term)replaceSelection($('replace-text').value);findNext();};
  $('replace-all').onclick=()=>{const term=$('find-text').value;if(!term||busy)return;const count=editor.value.split(term).length-1;applyCode(editor.value.split(term).join($('replace-text').value));$('find-count').textContent='已替换 '+count+' 处';};
  $('close-find').onclick=()=>{$('findbar').hidden=true;editor.focus();};
  function comment(){
    if(busy)return;const start=editor.value.lastIndexOf('\n',Math.max(0,editor.selectionStart-1))+1;let end=editor.value.indexOf('\n',editor.selectionEnd);if(end<0)end=editor.value.length;
    const selected=editor.value.slice(start,end).split('\n');const uncomment=selected.every(l=>!l.trim()||/^\s*\/\//.test(l));const text=selected.map(l=>uncomment?l.replace(/^(\s*)\/\/ ?/,'$1'):'// '+l).join('\n');
    editor.setSelectionRange(start,end);replaceSelection(text);editor.setSelectionRange(start,start+text.length);
  }
  const snippets={main:'int main() {\n    \n    return 0;\n}\n',for:'for (int i = 0; i < n; ++i) {\n    \n}\n',while:'while (condition) {\n    \n}\n',vector:'vector<int> values;\n',sort:'sort(values.begin(), values.end());\n'};
  document.querySelectorAll('[data-snippet]').forEach(b=>b.onclick=()=>{replaceSelection(snippets[b.dataset.snippet]);$('snippets').hidden=true;});
  const actions={new:()=>openFileDialog(),rename:()=>openFileDialog(true),open:()=>$('open-file').click(),save:download,undo:()=>{if(current().previousCode!==undefined){const old=current().previousCode;delete current().previousCode;editor.value=old;changed();}else{editor.focus();document.execCommand('undo');}},find:()=>{$('findbar').hidden=false;$('find-text').focus();},comment,snippet:()=>$('snippets').hidden=!$('snippets').hidden,selectall:()=>{editor.focus();editor.select();},build:()=>execute('build'),run:()=>execute('run'),buildrun:()=>execute('buildrun'),stop,togglefiles:()=>workspace.classList.toggle('no-files'),toggleai:()=>workspace.classList.toggle('no-ai'),fontup:()=>font(1),fontdown:()=>font(-1)};
  actions.restore=()=>{try{const file=JSON.parse(localStorage.getItem('tpm.compiler.lastClosed')||'null');if(!file||typeof file.code!=='string')return toast('没有可恢复的文件。');if(files.length>=20)return toast('最多打开 20 个文件。');file.id=newId();if(files.some(f=>f.name===file.name))file.name='restored-'+file.name;files.push(file);activate(file.id);}catch(_){toast('未找到可恢复的文件。');}};
  function font(delta){const currentSize=parseInt(getComputedStyle(document.documentElement).getPropertyValue('--editor-size'));const size=Math.min(24,Math.max(11,currentSize+delta));document.documentElement.style.setProperty('--editor-size',size+'px');document.documentElement.style.setProperty('--editor-line',Math.round(size*1.65)+'px');syncScroll();}
  document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{document.querySelectorAll('.menubar details').forEach(d=>d.open=false);const action=b.dataset.action;if(busy && ['new','open','rename','undo','comment','snippet'].includes(action))return toast('请等待当前任务完成。');actions[action]?.();});
  document.addEventListener('click',e=>{if(!e.target.closest('.menubar'))document.querySelectorAll('.menubar details').forEach(d=>d.open=false);});
  $('theme').onclick=()=>{document.body.classList.toggle('dark');try{localStorage.setItem('tpm.compiler.theme',document.body.classList.contains('dark')?'dark':'light');}catch(_){};};
  document.addEventListener('keydown',e=>{
    const mod=e.ctrlKey||e.metaKey;const inDialog=!!document.querySelector('dialog[open]');const aiFocused=e.target===$('question');
    if(aiFocused && mod && e.key==='Enter'){e.preventDefault();$('ai-form').requestSubmit();return;}
    if(inDialog||aiFocused)return;
    if(['F9','F10','F11'].includes(e.key)){e.preventDefault();execute(({F9:'build',F10:'run',F11:'buildrun'})[e.key]);return;}
    if(e.key==='Escape'){if(busy)stop();$('snippets').hidden=true;return;}
    if(!mod)return;const key=e.key.toLowerCase();
    const map={s:'save',o:'open',n:'new',f:'find',h:'find','/':'comment',' ':'snippet'};
    if(map[key]){e.preventDefault();if(!busy||['save','find'].includes(map[key]))actions[map[key]]();}
  });
  editor.addEventListener('keydown',e=>{
    if(busy||e.ctrlKey||e.metaKey)return;
    if(e.key==='Tab'){e.preventDefault();if(e.shiftKey){const pos=editor.selectionStart;const start=editor.value.lastIndexOf('\n',Math.max(0,pos-1))+1;const indent=editor.value.slice(start).match(/^ {1,4}/)?.[0]||'';if(indent){editor.setSelectionRange(start,start+indent.length);replaceSelection('');}}else replaceSelection('    ');}
    if(e.key==='Enter'){e.preventDefault();const before=editor.value.slice(0,editor.selectionStart).split('\n').at(-1);const indent=before.match(/^\s*/)[0]+(before.trimEnd().endsWith('{')?'    ':'');replaceSelection('\n'+indent);}
    const pairs={'(':')','[':']','{':'}'};if(pairs[e.key]){e.preventDefault();const selected=editor.value.slice(editor.selectionStart,editor.selectionEnd);const pos=editor.selectionStart;replaceSelection(e.key+selected+pairs[e.key]);editor.setSelectionRange(pos+1,pos+1+selected.length);cursor();}
  });
  function message(role,text){
    $('chat').querySelector('.ai-welcome')?.remove();const node=document.createElement('div');node.className='chat-message '+role;
    const label=document.createElement('div');label.className='chat-label';label.textContent=role==='user'?'你':'DeepSeek';
    const content=document.createElement('div');content.className='text';content.textContent=text;node.append(label,content);$('chat').append(node);$('chat').scrollTop=$('chat').scrollHeight;return {node,content};
  }
  function renderAnswer(target,text){
    target.replaceChildren();const regex=/```([^\n]*)\n([\s\S]*?)```/g;let last=0,match;
    while((match=regex.exec(text))){if(match.index>last){const span=document.createElement('span');span.textContent=text.slice(last,match.index);target.append(span);}const code=match[2];const pre=document.createElement('pre');pre.textContent=code;target.append(pre);const bar=document.createElement('div');bar.className='code-actions';const copy=document.createElement('button');copy.textContent='复制代码';copy.onclick=async()=>{try{await navigator.clipboard.writeText(code);toast('已复制代码');}catch(_){toast('无法访问剪贴板，请长按代码复制。');}};const apply=document.createElement('button');apply.textContent='替换当前文件';apply.onclick=()=>{if(busy)return toast('请等待运行完成。');applyCode(code);};bar.append(copy,apply);target.append(bar);last=regex.lastIndex;}
    if(last<text.length){const span=document.createElement('span');span.textContent=text.slice(last);target.append(span);}
  }
  async function ask(question){
    if(aiController||needLogin())return;workspace.classList.remove('no-ai');
    const prompt=question.trim();if(!prompt)return;const attached=$('attach-code').checked;
    message('user',prompt);const reply=message('assistant','正在深度思考…');let answer='',failed=false,done=false;
    aiController=new AbortController();const timer=setTimeout(()=>aiController?.abort(),240000);
    $('ai-send').disabled=true;$('ai-cancel').hidden=false;$('ai-state').textContent='正在深度思考…';$('question').value='';
    try{
      const response=await request('/api/ai',{question:prompt,language:current().language,code:attached?editor.value:'',diagnostics:attached?diagnosticsText:'',history:history.slice(-8)},aiController.signal);
      const reader=response.body.getReader();const decoder=new TextDecoder();let buffer='';
      const packet=event=>{
        if(event.type==='status'){$('ai-state').textContent=event.text;}
        if(event.type==='delta'){answer+=event.text;reply.content.textContent=answer;$('ai-state').textContent='正在回答…';$('chat').scrollTop=$('chat').scrollHeight;}
        if(event.type==='error'){failed=true;reply.node.classList.add('error');reply.content.textContent=event.text;$('ai-state').textContent='请求未完成';}
        if(event.type==='done'){done=true;$('ai-state').textContent='回答完成';}
      };
      while(true){const part=await reader.read();if(part.done)break;buffer+=decoder.decode(part.value,{stream:true});const lines=buffer.split('\n');buffer=lines.pop();for(const line of lines){if(line.trim())packet(JSON.parse(line));}}
      buffer+=decoder.decode();if(buffer.trim())packet(JSON.parse(buffer));
      if(!done&&!failed)throw new Error('回复连接中断，请重试。');
      if(answer&&!failed){renderAnswer(reply.content,answer);history.push({role:'user',content:prompt},{role:'assistant',content:answer.slice(0,6000)});history=history.slice(-8);}
    }catch(error){reply.content.textContent=error.name==='AbortError'?(answer||'已停止本次回答。'):error.message;$('ai-state').textContent=error.name==='AbortError'?'已停止':'连接失败';}
    finally{clearTimeout(timer);aiController=null;$('ai-send').disabled=false;$('ai-cancel').hidden=true;}
  }
  $('ai-form').onsubmit=e=>{e.preventDefault();ask($('question').value);};
  document.querySelectorAll('[data-ask]').forEach(b=>b.onclick=()=>ask(b.dataset.ask));
  $('ai-cancel').onclick=()=>aiController?.abort();
  document.addEventListener('tpm:load-example',event=>{
    if(busy)return toast('请先停止或等待当前任务。');
    const lesson=event.detail;
    if(!lesson||typeof lesson.code!=='string')return;
    applyCode(lesson.code);current().language='cpp17';$('language').value='cpp17';
    current().stdin=lesson.input||'';$('stdin').value=current().stdin;
    $('status-language').textContent='C++17';renderFiles();save();setStatus('已载入教程示例：'+lesson.title);
  });
  activate(activeId);
})();

/* Moodle tools · «سحب مودل». Runs inside a Moodle page you are signed in to (loaded by the Safari bookmark).
   Read-only: it reads the "View all submissions" table, downloads the files with your open session,
   and saves a ZIP of all shown submissions in Moodle's folder format. It never changes anything in Moodle. */
(function(){
'use strict';
if(window.__gradePull){window.__gradePull.remove();}
const VER='moodle-1.1.0';
const D=document;
/* sizes and file names isolated so «4.0 MB» and «name.zip» read the right way inside Arabic text */
const kb=n=>'\u2066'+(n<1024?n+' B':n<1048576?(n/1024).toFixed(0)+' KB':(n/1048576).toFixed(1)+' MB')+'\u2069';

/* ---------- panel (4.78.0, user 2026-12-16: «4.77.0 is too small on the iPad: something inspired by Safari on the iPad,
   with the important details and each stage's completion») ----------
   A card like Safari's Downloads popover on the iPad: blurred glass, system font and sizes (17 / 15 px), system blue,
   a ✓ per stage and a download progress bar. It follows Safari's light/dark setting live (prefers-color-scheme inside
   the shadow root). Bottom centre. Lives in a shadow root so Moodle's styles never mix in. */
const box=D.createElement('div');window.__gradePull=box;
box.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:2147483647;pointer-events:none';
const R=box.attachShadow({mode:'open'});
const STAGES=['صفحة التسليمات','الطلاب والملفات','تنزيل الملفات','حفظ ملف ZIP'];
R.innerHTML=`<style>
:host{--bg:#fff;--edge:rgba(0,0,0,.08);--ink:#000;--ink2:rgba(60,60,67,.6);--sep:rgba(60,60,67,.18);--fill:#f2f2f7;--track:rgba(120,120,128,.24);
  --blue:#007aff;--green:#34c759;--red:#ff3b30;--orange:#ff9500}
@media (prefers-color-scheme:dark){:host{--bg:#1c1c1e;--edge:rgba(255,255,255,.1);--ink:#fff;--ink2:rgba(235,235,245,.6);--sep:rgba(84,84,88,.6);--fill:#2c2c2e;--track:rgba(120,120,128,.36);
  --blue:#0a84ff;--green:#30d158;--red:#ff453a;--orange:#ff9f0a}}
*{box-sizing:border-box}
.w{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;padding:0 16px max(20px,env(safe-area-inset-bottom));transform-origin:50% 100%}
.card{pointer-events:auto;width:min(480px,100%);border-radius:24px;overflow:hidden;
  /* 4.78.2 (user: «no need for transparency, my Safari doesn't use it»): solid. 4.78.3 (user: «in light, the outer frame is white and the inside grey»):
     light = white card + grey #f2f2f7 list, dark = #1c1c1e card + #2c2c2e list */
  background:var(--bg);border:.5px solid var(--edge);box-shadow:0 10px 36px rgba(0,0,0,.2);
  color:var(--ink);font:17px/1.3 -apple-system,BlinkMacSystemFont,system-ui,"SF Pro Text","Segoe UI",sans-serif;-webkit-font-smoothing:antialiased;text-align:start}
.hd{display:flex;align-items:center;gap:12px;padding:16px 16px 12px 20px;padding-inline:20px 14px}
.hd .tx{flex:1;min-width:0}
.t{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c{font-size:15px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.c:empty{display:none}
button{flex:none;border:0;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.x{width:30px;height:30px;border-radius:50%;background:var(--track);color:var(--ink2);display:grid;place-items:center;padding:0}
.x svg{width:12px;height:12px;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;fill:none}
ul{list-style:none;margin:0 16px;padding:0;border-radius:14px;background:var(--fill)}
li{display:flex;align-items:center;gap:12px;min-height:52px;padding:10px 14px;position:relative}
li+li::before{content:"";position:absolute;top:0;inset-inline:50px 0;border-top:.5px solid var(--sep)}
.mk{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:600;border:1.5px solid var(--sep);color:var(--ink2)}
.mk svg{width:14px;height:14px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
li[data-s=ok] .mk{background:var(--green);border-color:var(--green)}
li[data-s=bad] .mk{background:var(--red);border-color:var(--red);color:#fff}
li[data-s=warn] .mk{background:var(--orange);border-color:var(--orange);color:#fff}
li[data-s=run] .mk{border-color:var(--track);border-top-color:var(--blue);animation:sp .8s linear infinite}
@keyframes sp{to{transform:rotate(360deg)}}
li .tx{flex:1;min-width:0}
.n{white-space:nowrap}
.d{font-size:15px;color:var(--ink2);overflow-wrap:anywhere}.d:empty{display:none}
li[data-s=bad] .d{color:var(--red)}li[data-s=warn] .d{color:var(--orange)}
li[data-s=wait] .n{color:var(--ink2)}
li[data-s=now] .mk{border-color:var(--blue);color:var(--blue)}
.bar{height:4px;border-radius:2px;background:var(--track);margin-top:6px;overflow:hidden;display:none}
.bar i{display:block;height:100%;width:0;background:var(--blue);border-radius:2px;transition:width .2s}
li.p .bar{display:block}
.ft{padding:16px}
.go{width:100%;height:50px;border-radius:14px;background:var(--blue);color:#fff;font-weight:600}
.go.g{background:var(--fill);color:var(--blue)}
.go:disabled{opacity:.4;cursor:default}.go[hidden]{display:none}
.h{font-size:13px;color:var(--ink2);text-align:center;margin:10px 0 0}.h:empty{display:none}
/* the ZIP's name, editable from the start (an iOS text field) */
.nmw{display:flex;align-items:center;gap:6px;margin-top:8px}.nmw[hidden]{display:none}
.nm{flex:1;min-width:0;height:40px;border:0;border-radius:10px;padding:0 12px;background:var(--bg);color:var(--ink);font:inherit;outline:none;-webkit-appearance:none}
.nm:focus{box-shadow:0 0 0 2px var(--blue)}
.nmw span{color:var(--ink2);font-size:15px}
</style><div class="w"><div class="card" dir="rtl" role="dialog" aria-label="سحب من مودل">
<div class="hd"><div class="tx"><div class="t">سحب من مودل</div><div class="c"></div></div><button class="x" aria-label="إغلاق"><svg viewBox="0 0 12 12"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9"/></svg></button></div>
<ul>${STAGES.map((n,i)=>`<li data-s="wait"><span class="mk">${i+1}</span><div class="tx"><div class="n">${n}</div><div class="d"></div>${i===3?'<div class="nmw" hidden><input class="nm" dir="auto" enterkeyhint="done" autocomplete="off" aria-label="اسم الملف"><span>.zip</span></div>':''}<div class="bar"><i></i></div></div></li>`).join('')}</ul>
<div class="ft"><button class="go" hidden></button><p class="h"></p></div></div></div>`;
D.body.appendChild(box);
/* 4.78.1 (user: «opening Safari's sidebar shrinks everything on screen, the card too»): the card keeps one size on the screen.
   The host box covers what is on screen now (visualViewport), and the card is scaled back by Safari's zoom:
   4.78.2: 4.78.1 read the zoom as outerWidth / visible width, but on the iPad outerWidth is in CSS pixels too, so it stayed 1.
   Safari's own zoom (shrink to fit, pinch) is visualViewport.scale: 1 = normal, 0.7 = the page shown at 70%. */
function fit(){const v=window.visualViewport;if(!v)return;
  let k=v.scale;if(!(k>.2&&k<5))k=1;
  Object.assign(box.style,{left:v.offsetLeft+'px',top:v.offsetTop+'px',width:v.width+'px',height:v.height+'px'});
  const w=R.querySelector('.w');w.style.transform=Math.abs(k-1)<.02?'':`scale(${1/k})`;w.style.width=(v.width*k)+'px';w.style.left=(v.width-v.width*k)/2+'px';w.style.right='auto'}
if(window.visualViewport){visualViewport.addEventListener('resize',fit);visualViewport.addEventListener('scroll',fit);fit()}
const $=s=>R.querySelector(s),go=$('.go'),LI=[...R.querySelectorAll('li')];
$('.x').onclick=()=>box.remove();
const CHECK='<svg viewBox="0 0 14 14"><path d="m3 7.5 2.6 2.6L11 4.5"/></svg>';
/* a stage: wait (its number), run (spinner), ok (✓), warn (!), bad (✕) and a short detail */
function stage(i,s,d){const li=LI[i];li.dataset.s=s;
  li.querySelector('.mk').innerHTML=s==='ok'?CHECK:s==='bad'?'✕':s==='warn'?'!':s==='run'?'':String(i+1);
  if(d!==undefined)li.querySelector('.d').textContent=d}
/* 4.78.2 (user: «a progress bar in every stage»): stages 3 and 4 each show a bar; prog(stage, 0…1) or prog(stage, null) to hide */
const prog=(i,f)=>{LI[i].classList.toggle('p',f!=null);LI[i].querySelector('.bar i').style.width=(Math.min(1,f||0)*100)+'%'};
function button(t,grey){go.hidden=!t;if(t){go.textContent=t;go.classList.toggle('g',!!grey);go.disabled=false}}
const hint=t=>$('.h').textContent=t||'';

/* ---------- 1. the page ---------- */
const url=new URL(location.href);
const cfg=window.M&&M.cfg||{};
const txt=sel=>((D.querySelector(sel)||{}).textContent||'').replace(/\s+/g,' ').trim();
/* 1.1.0 (user: «every file is called تسليمات, I can't tell which is which»): the file is named course - section - exercise.
   The page's own heading («التسليمات», «Submissions»…) is never the exercise's name. Vowel marks are ignored in the comparison. */
const plain=t=>t.replace(/[\u064B-\u0652\u0640\u200e\u200f]/g,'').trim();
const GENERIC=/^((عرض|تقييم|تقدير)\s+)?((جميع|كل|كافة)\s+)?(ال)?(تسليمات|تقديمات|تقييم|تقدير|درجات)(\s+(الطلاب|الطلبة|الواجب|المهمة|التمرين))?$|^((view|grade)\s+)?(all\s+)?(submissions?|grading)$/i;
const named=t=>t&&!GENERIC.test(plain(t))?t:'';
const CRUMB='.breadcrumb a, [aria-label="Breadcrumb"] a, #page-navbar a';
/* the course: its full name is the link's title when Moodle shows the short one */
const courseLink=[...D.querySelectorAll(CRUMB)].find(a=>/\/course\/view\.php/.test(a.href));
let courseName=courseLink?(courseLink.title||courseLink.textContent).replace(/\s+/g,' ').trim():'';
const cmid=url.searchParams.get('id');
/* the exercise: its own link in the breadcrumb, then the headings.
   Older Moodle: h1 = course, h2 = exercise. Moodle 4.5's new submissions page: h1 = exercise, h2 = «التسليمات» */
const crumb=[...D.querySelectorAll(CRUMB)].find(a=>{const u=new URL(a.href||location.href,location.href);
  return /\/mod\/assign\/view\.php/.test(u.pathname)&&u.searchParams.get('id')===cmid&&!u.searchParams.get('action')});
const h1=txt('.page-header-headings h1, #page-header h1, header h1, h1'),h2=named(txt('[role=main] h2, #region-main h2, .page-context-header h2'));
let assignName=named(crumb?crumb.textContent.replace(/\s+/g,' ').trim():'')||h2||(h1!==courseName?named(h1):'');
if(!courseName&&h1!==assignName)courseName=named(h1);
/* the section (a Moodle group), when the table shows one only */
const groupName=(()=>{const sel=D.querySelector('select[name="group"]');
  if(sel)return sel.value&&sel.value!=='0'&&sel.selectedOptions[0]?sel.selectedOptions[0].textContent.trim():'';
  const one=D.querySelector('.groupselector');if(one&&/:/.test(one.textContent))return one.textContent.split(':').pop().trim();
  const cur=D.querySelector('[class*="group"] [data-selected-option]');
  const t=cur?cur.textContent.replace(/\s+/g,' ').trim():'';return /^(كل|جميع|all)(\s|$)/i.test(plain(t))?'':t})();
const safe=s=>s.replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim();
/* the course is the part cut when the name is too long for a file (255 bytes; an Arabic letter takes 2) */
const zipName=(()=>{const tail=[courseName.includes(groupName)?'':groupName,assignName].map(t=>safe(t).slice(0,50).trim()).filter(Boolean);
  const head=safe(courseName).slice(0,110-tail.join(' - ').length).trim();
  return[head,...tail].filter(Boolean).join(' - ')||'Moodle '+new Date().toLocaleDateString('en-CA')})();
const isGrading=/\/mod\/assign\/view\.php/.test(url.pathname)&&url.searchParams.get('action')==='grading';
if(!cfg.wwwroot){stage(0,'bad','هذه ليست صفحة مودل');return}
if(!isGrading){stage(0,'warn','افتح التمرين، ثم «عرض جميع التسليمات»، ثم اضغط الزر من المفضلة');return}
$('.t').textContent=assignName||'سحب من مودل';$('.c').textContent=[courseName,courseName.includes(groupName)?'':groupName].filter(Boolean).join(' · ');
stage(0,'ok',location.host);

/* ---------- 2. the table ---------- */
/* a submitted file's link, in every form met so far:
   …/pluginfile.php/123/assignsubmission_file/submission_files/456/name.jpg?forcedownload=1
   …/pluginfile.php?file=%2F123%2Fassignsubmission_file%2Fsubmission_files%2F456%2Fname.jpg  (no slash arguments)
   …/local/filepreview/preview.php?p=123%2Fassignsubmission_file%2Fsubmission_files%2F456%2Fname.jpg  (the university's preview plugin, 4.78.0)
   Each is turned into the plain pluginfile.php address, which downloads the file itself with your open session. */
const FILE_RE=/^\/?\d+\/assignsubmission_file\/submission_files\/\d+\/[^/]/;
function fileOf(href){let u;try{u=new URL(href,location.href)}catch(_){return null}
  if(u.origin!==location.origin)return null;
  let path=null;
  const m=decodeURIComponent(u.pathname).match(/\/pluginfile\.php(\/.+)$/);
  if(m)path=m[1];
  else for(const v of u.searchParams.values())if(FILE_RE.test(v)){path=v;break}
  if(!path||!FILE_RE.test(path))return null;
  path=path.replace(/^\/?/,'/');
  const root=(cfg.wwwroot||location.origin).replace(/\/$/,'');
  return{url:root+'/pluginfile.php'+path.split('/').map(encodeURIComponent).join('/'),name:path.split('/').pop()}}
const USER_SEL='a[href*="/user/view.php"],a[href*="user/profile.php"]';
const rows=[...D.querySelectorAll('table tbody tr')].filter(tr=>tr.querySelector(USER_SEL));
/* the name without the avatar initials */
const cleanName=a=>{const c=a.cloneNode(true);c.querySelectorAll('.userinitials,img').forEach(e=>e.remove());return c.textContent.trim()};
const students=rows.map(tr=>{
  const links=[...tr.querySelectorAll(USER_SEL)];
  const uid=(links[0].href.match(/[?&]id=(\d+)/)||[])[1]||'';
  const name=links.map(cleanName).sort((p,q)=>q.length-p.length)[0]||'';
  const files=[...tr.querySelectorAll('a[href]')].map(x=>fileOf(x.href)).filter(Boolean);
  const seen=new Set(),uniq=files.filter(f=>!seen.has(f.url)&&seen.add(f.url));
  return{uid,name,files:uniq}}).filter(s=>s.name);
const withFiles=students.filter(s=>s.files.length),nFiles=withFiles.reduce((a,s)=>a+s.files.length,0);
const pager=D.querySelector('.pagination, nav[aria-label*="Page"], .paging');
/* only real links to another page count (Moodle 4.5 shows the one current page «1» as a link too) */
const pagerHasMore=!!pager&&[...pager.querySelectorAll('a[href]')].some(a=>!a.closest('.active,.disabled,[aria-current]')&&!/^#?$/.test(a.getAttribute('href')));
if(!students.length){stage(1,'bad','لا طلاب في الجدول');return}
const without=students.length-withFiles.length;
const count=`${withFiles.length} طالبًا · ${nFiles} ملفًا`+(without?` · ${without} بلا تسليم`:'');
if(!withFiles.length){
  /* links in the table that are not a student's: if there are some, the files may be in a form this tool does not know yet */
  const other=[...new Set(rows.flatMap(tr=>[...tr.querySelectorAll('a[href]')].filter(a=>!a.matches(USER_SEL)).map(a=>a.href)).filter(h=>/pluginfile|file|submission/i.test(h)))];
  if(!other.length){stage(1,'bad',`${students.length} طالبًا · لا ملفات مرفوعة`);return}
  stage(1,'bad','لم أتعرّف على روابط الملفات. انسخ المثال وأرسله إلى Claude');
  button('نسخ المثال',true);
  go.onclick=async()=>{const t=['Moodle pull '+VER,location.host+location.pathname,'Moodle '+(cfg.version||cfg.release||'?'),...other.slice(0,3)].join('\n');
    try{await navigator.clipboard.writeText(t);go.textContent='تم النسخ'}catch(_){prompt('انسخ:',t)}};
  return}
if(pagerHasMore)stage(1,'warn',count+'\nالجدول على صفحات: اختر «الكل» أسفله ثم اضغط الزر مرة أخرى');
else stage(1,'ok',count);
button(pagerHasMore?'تنزيل المعروض فقط':`تنزيل ${nFiles} ملفًا`);
/* the name is there from the start, so it can be changed before or during the download */
const nm=$('.nm'),nameField=on=>{$('.nmw').hidden=!on};
nm.value=zipName;nameField(true);
nm.onkeydown=e=>{if(e.key==='Enter'){nm.blur();if(phase==='save')save()}};

/* the file is read piece by piece so the bar moves inside a big file too (onp gets the bytes so far and the size, 0 if unknown) */
async function fetchFile(f,onp){const res=await fetch(f.url,{credentials:'same-origin',cache:'no-store'});
  if(!res.ok)throw new Error('ردّ مودل برمز '+res.status);
  const ct=res.headers.get('content-type')||'';if(/text\/html/.test(ct))throw new Error('انتهت الجلسة، سجّل الدخول مرة أخرى');
  if(!res.body||!res.body.getReader)return res.blob();
  const rd=res.body.getReader(),parts=[],total=+(res.headers.get('content-length')||0);let got=0;
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onp&&onp(got,total)}
  return new Blob(parts,{type:ct})}
const cache=new Map();

/* ---------- ZIP of all submissions in Moodle's folder format (store-only) ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=t[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}})();
/* async, with a pause between files, so the bar of stage 4 can move (onp gets 0…1) */
async function zip(entries,onp){const enc=new TextEncoder(),parts=[],cd=[];let off=0,k=0;
  for(const e of entries){onp&&onp(k++/entries.length);await new Promise(r=>setTimeout(r));const nm=enc.encode(e.name),crc=CRC(e.data),h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(12,0x5B81,true);h.setUint32(14,crc,true);h.setUint32(18,e.data.length,true);h.setUint32(22,e.data.length,true);h.setUint16(26,nm.length,true);
    parts.push(h,nm,e.data);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(14,0x5B81,true);c.setUint32(16,crc,true);c.setUint32(20,e.data.length,true);c.setUint32(24,e.data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
    cd.push(c,nm);off+=30+nm.length+e.data.length}
  const cdSize=cd.reduce((a,x)=>a+(x.byteLength||x.length),0),end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);end.setUint16(8,entries.length,true);end.setUint16(10,entries.length,true);end.setUint32(12,cdSize,true);end.setUint32(16,off,true);
  return new Blob([...parts,...cd,end],{type:'application/zip'})}
let phase='get',Z=null,failedN=0;
const zipFile=()=>{const n=safe(nm.value.replace(/\.zip$/i,''))||zipName;return new File([Z],n+(failedN?' - ناقص':'')+'.zip',{type:'application/zip'})};
function save(){const f=zipFile();
  const a=D.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;D.body.appendChild(a);a.click();a.remove();
  stage(3,'ok',`\u2068${f.name}\u2069 · ${kb(f.size)}`);
  if(failedN){phase='get';button('أعد محاولة الملفات الفاشلة')}
  else{phase='done';nameField(false);button('تم',true);hint('استورده في التطبيق من + أمام المساق')}}
go.onclick=async()=>{
  if(phase==='done'){box.remove();return}
  if(phase==='save'){save();return}
  go.disabled=true;hint('');
  const failed=[],used=new Set(),list=[];
  for(const st of withFiles)for(const f of st.files)list.push({s:st,f});
  const got=new Array(list.length).fill(null),live=new Map();let doneN=0,bytes=0,next=0;
  /* the bar: finished files, plus the share of the files on the way (by their size when Moodle sends it) */
  const show=()=>{let part=0;for(const v of live.values())part+=v;
    stage(2,'run',`${doneN} من ${nFiles} · ${kb(bytes)}`);prog(2,(doneN+part)/nFiles)};
  stage(2,'run','جارٍ الاتصال بمودل…');stage(3,'wait','');prog(2,.01);prog(3,null);
  try{
    /* three files at a time (Moodle answers each one slowly; three together is about three times faster) */
    async function worker(){while(next<list.length){const j=next++,{s:st,f}=list[j];
      try{let b=cache.get(f.url);
        if(!b){live.set(j,0);
          const onp=(n,size)=>{live.set(j,size?Math.min(.99,n/size):Math.min(.9,n/2e6));show()};
          try{b=await fetchFile(f,onp)}catch(e){if(/الجلسة/.test(e.message))throw e;b=await fetchFile(f,onp)} /* second try */
          cache.set(f.url,b)}
        got[j]=b;bytes+=b.size;
      }catch(e){failed.push(`${st.name}: ${f.name}`);if(/الجلسة/.test(e.message)){next=list.length;throw e}}
      live.delete(j);doneN++;show()}}
    await Promise.all([worker(),worker(),worker()]);
    const entries=[];
    list.forEach(({s:st,f},j)=>{const b=got[j];if(!b)return;
      const dir=`${safe(st.name)}_${st.uid}_assignsubmission_file_/`;
      let path=dir+safe(f.name),n=2;
      while(used.has(path))path=dir+(n++)+' - '+safe(f.name);
      used.add(path);entries.push({name:path,b})});
    for(const e of entries)e.data=new Uint8Array(await e.b.arrayBuffer());
    prog(2,null);
    if(!entries.length)throw new Error('لم ينزل أي ملف');
    stage(2,failed.length?'warn':'ok',failed.length?`نزل ${entries.length} من ${nFiles} · فشل ${failed.length}`:`${entries.length} ملفًا · ${kb(bytes)}`);
    stage(3,'run','');prog(3,0);
    Z=await zip(entries,f=>prog(3,f));failedN=failed.length;
    prog(3,null);
    /* one «تنزيل» saves it under the name in the field, in Safari's Downloads (user: «I don't want to choose the place») */
    stage(3,'run','');
    LI[3].querySelector('.mk').innerHTML='4';LI[3].dataset.s='now';
    phase='save';button('تنزيل');
    if(failed.length)alert('ملفات لم تنزل:\n'+failed.join('\n'));
  }catch(e){prog(2,null);prog(3,null);stage(2,'bad',e.message||String(e));button('أعد المحاولة')}
};
})();

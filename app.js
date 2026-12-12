'use strict';
const K='hesabat-alab-v1',DLIM=151;
let S;try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!S||!S.card||!S.dom)S={card:{cur:null,hist:[]},dom:{cur:null,hist:[]}};
const mig=c=>{if(c&&c.rows){c.rows=c.rows.map(v=>typeof v==='number'?(v?{w:v,m:1,p:0}:0):v);if(!c.mode)c.mode='hi'}return c};
mig(S.card.cur);S.card.hist.forEach(mig);
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){toast('تعذر الحفظ على الجهاز')}};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const fmt=t=>new Date(t).toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'});
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.className='on';clearTimeout(tt);tt=setTimeout(()=>t.className='',2200)}
const mkCard=(o={})=>{const n=o.n||8;return{id:uid(),t1:o.t1||'الفريق الأول',t2:o.t2||'الفريق الثاني',n,mv:o.mv||25,lim:o.lim||200,mode:o.mode||'hi',rows:Array(n).fill(0),ack:false,ts:Date.now()}};
const mkDom=(o={})=>({id:uid(),t1:o.t1||'الفريق الأول',t2:o.t2||'الفريق الثاني',log:[],reopen:false,ack:false,ts:Date.now()});
const cur=g=>S[g].cur||(S[g].cur=g==='card'?mkCard():mkDom());
const cmp=(x,y)=>x===y?0:x>y?1:2;
const cst=(c,k)=>{let w=0,l=0,m=0,q=0;c.rows.forEach(r=>{if(!r)return;if(r.w===k){w++;m+=r.m}else{l++;q+=r.p}});return{w,l,m,q,p:m*c.mv+q}};
const cres=c=>{const a=cst(c,1),b=cst(c,2);let w=null;
 if(c.rows.every(r=>r))w=a.p===b.p?0:((c.mode==='lo'?a.p<b.p:a.p>b.p)?1:2);
 return{a,b,w}};
const dsum=(c,k)=>c.log.filter(e=>e.t===k).reduce((s,e)=>s+e.v,0);
const dres=c=>{const a=dsum(c,1),b=dsum(c,2);return{a,b,w:(a>=DLIM||b>=DLIM)?cmp(a,b):null}};
const wtxt=(h)=>h.w==null?'غير منتهية':h.w===0?'تعادل':'الفائز: '+esc(h['t'+h.w]);

function archive(g){const c=S[g].cur;if(!c)return;
 const act=g==='card'?c.rows.some(Boolean):c.log.length;
 if(act)S[g].hist.unshift(Object.assign({},c,{end:Date.now(),w:(g==='card'?cres(c):dres(c)).w}))}
function fresh(g,keep){const c=cur(g);S[g].cur=g==='card'?mkCard({t1:c.t1,t2:c.t2,n:c.n,mv:c.mv,lim:c.lim,mode:c.mode}):mkDom({t1:c.t1,t2:c.t2})}
function ask(msg,ok){return new Promise(r=>{const m=$('#modal');
 m.innerHTML=`<div class="ov"><div class="box"><p>${msg}</p><div class="row"><button class="btn danger" id="y">${ok}</button><button class="btn ghost" id="n">إلغاء</button></div></div></div>`;
 $('#y').onclick=()=>{m.innerHTML='';r(true)};$('#n').onclick=()=>{m.innerHTML='';r(false)}})}

function roundDlg(wn,ln,lim){return new Promise(r=>{const m=$('#modal');let mk=1;
 m.innerHTML=`<div class="ov"><div class="box"><h3 style="margin-top:0">فاز ${esc(wn)}</h3>
 <div class="row" style="margin-bottom:12px"><button class="btn gold" id="m1">X</button><button class="btn ghost" id="m2">XX</button></div>
 <label style="display:block;text-align:right;color:var(--mut);font-size:13px">نقاط ${esc(ln)} (الخسران) من 0 إلى ${lim}</label>
 <input id="pp" type="number" inputmode="numeric" style="width:100%;text-align:center;font-size:26px;font-weight:700;padding:10px;border:2px solid #cfdcdb;border-radius:14px;margin:6px 0 14px">
 <div class="row"><button class="btn grn" id="ok">تسجيل</button><button class="btn ghost" id="no">إلغاء</button></div></div></div>`;
 const sel=n=>{mk=n;$('#m1').className='btn '+(n===1?'gold':'ghost');$('#m2').className='btn '+(n===2?'gold':'ghost')};
 $('#m1').onclick=()=>sel(1);$('#m2').onclick=()=>sel(2);
 $('#no').onclick=()=>{m.innerHTML='';r(null)};
 $('#ok').onclick=()=>{const v=$('#pp').value.trim(),p=parseInt(v,10);
  if(v===''||isNaN(p)||p<0||p>lim){toast(`اكتب نقاط الخسران من 0 إلى ${lim}`);return}
  m.innerHTML='';r({m:mk,p})};
 setTimeout(()=>$('#pp').focus(),50)})}
/* ---------- views ---------- */
let deferred=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;render()});
window.addEventListener('appinstalled',()=>{deferred=null;render()});
const domIcon='<svg width="40" height="40" viewBox="0 0 40 40"><rect x="9" y="2" width="22" height="36" rx="4" fill="#fff"/><path d="M9 20h22" stroke="#0f3d3e" stroke-width="2"/><g fill="#f2b53d"><circle cx="16" cy="9" r="2.3"/><circle cx="24" cy="14" r="2.3"/></g><g fill="#d64545"><circle cx="16" cy="26" r="2.3"/><circle cx="24" cy="26" r="2.3"/><circle cx="16" cy="32" r="2.3"/><circle cx="24" cy="32" r="2.3"/></g></svg>';
function home(){
 const c=S.card.cur,d=S.dom.cur;
 const cs=c&&c.rows.some(Boolean)?`مباراة جارية: ${cst(c,1).p} - ${cst(c,2).p}`:'ابدأ مباراة جديدة';
 const ds=d&&d.log.length?`مباراة جارية: ${dsum(d,1)} - ${dsum(d,2)}`:'ابدأ مباراة جديدة';
 return `<div class="hero"><div class="logo">♠ ♦</div><h1>حسابات اللعب</h1><p>سجّل نتائج الورق والدومينو بين فريقين</p></div>
 <div class="menu"><a class="game" href="#card"><div class="ic">♠</div><div><h2>لعبة الورق</h2><small>${cs}</small></div></a>
 <a class="game" href="#dom"><div class="ic">${domIcon}</div><div><h2>لعبة الدومينو</h2><small>${ds}</small></div></a>
 ${deferred?'<button class="btn gold" data-a="install">تثبيت التطبيق على جهازك</button>':''}</div>`}
function shell(g,sub,body){
 const t=g==='card'?'لعبة الورق':'لعبة الدومينو';
 return `<div class="top"><div class="bar"><a class="back" href="#">→ الرئيسية</a><span>${t}</span></div>
 <div class="tabs"><a class="tab ${sub?'':'on'}" href="#${g}">المباراة</a><a class="tab ${sub?'on':''}" href="#${g}/h">السجل (${S[g].hist.length})</a></div></div><div class="pad">${body}</div>`}
function winOv(name,sub,draw){
 const cf=Array.from({length:40},()=>`<i class="cf" style="left:${Math.random()*100}%;background:${['#f2b53d','#d64545','#1f9d6b','#3b82f6','#fff'][Math.floor(Math.random()*5)]};animation-duration:${2+Math.random()*2.5}s;animation-delay:${Math.random()*1.2}s"></i>`).join('');
 return `<div class="ov win">${cf}<div class="box"><div class="trophy">🏆</div><h2>${draw?'انتهت المباراة':'مبروك الفوز!'}</h2><h1>${draw?'تعادل':esc(name)}</h1><p>${sub}</p>
 <button class="btn gold" data-a="newm">مباراة جديدة</button><button class="btn ghost" data-a="ack">تعديل النتيجة</button></div></div>`}

function cardPage(){
 const c=cur('card'),r=cres(c),fin=r.w!==null;
 const lastF=c.rows.map((x,i)=>x?i+1:0).reduce((a,b)=>Math.max(a,b),0);
 const tc=(k,s)=>`<div class="team ${r.w===k||(!fin&&s.p>cst(c,3-k).p)?'lead':''}"><div class="nm">${esc(c['t'+k])}</div><div class="pts">${s.q}</div>
  <div class="st"><span>علامات <b>${'X'.repeat(s.m)||'—'}</b></span><span>فوز <b>${s.w}</b></span><span>خسارة <b>${s.l}</b></span></div></div>`;
 const rows=c.rows.map((v,i)=>{
  const cell=k=>v?(v.w===k?`<div class="cell x">${v.m===2?'XX':'X'}</div>`:`<div class="cell xx">${v.p}</div>`):`<button class="cell e" data-a="win" data-i="${i}" data-k="${k}" ${fin?'disabled':''}>فاز</button>`;
  return `<div class="rr"><div class="n">${i+1}</div>${cell(1)}${cell(2)}${v?`<button class="x1" title="إلغاء" data-a="cancel" data-i="${i}">✕</button>`:'<span></span>'}</div>`}).join('');
 const banner=fin&&c.ack?`<div class="banner">${r.w===0?'انتهت المباراة بالتعادل':'🏆 فاز '+esc(c['t'+r.w])} — ألغِ دورة لتعديل النتيجة أو ابدأ مباراة جديدة</div>`:'';
 return shell('card',0,`${banner}
 <details ${c.rows.some(Boolean)?'':'open'}><summary>⚙️ إعدادات المباراة</summary><div class="fld">
 <div><label>اسم الفريق الأول</label><input data-f="t1" value="${esc(c.t1)}" maxlength="20"></div>
 <div><label>اسم الفريق الثاني</label><input data-f="t2" value="${esc(c.t2)}" maxlength="20"></div>
 <div><label>عدد الدورات (الحد الأدنى ${Math.max(1,lastF)})</label><input data-f="n" type="number" inputmode="numeric" value="${c.n}"></div>
 <div><label>أعلى نقاط للدورة الواحدة</label><input data-f="lim" type="number" inputmode="numeric" value="${c.lim}"></div>
 <div><label>نقاط كل علامة X</label><input data-f="mv" type="number" inputmode="numeric" value="${c.mv}"></div>
 <div><label>الفائز بالمباراة</label><select class="full" data-f="mode"><option value="hi" ${c.mode==='lo'?'':'selected'}>الأعلى مجموعاً</option><option value="lo" ${c.mode==='lo'?'selected':''}>الأقل مجموعاً</option></select></div></div></details>
 <div class="teams">${tc(1,r.a)}${tc(2,r.b)}</div>
 <div class="rounds"><div class="rh"><span>#</span><span>${esc(c.t1)}</span><span>${esc(c.t2)}</span><span></span></div>${rows}</div>
 <div class="rounds fin"><h3>🧮 المجموع النهائي</h3><table class="dt"><tr><th></th><th>${esc(c.t1)}</th><th>${esc(c.t2)}</th></tr>
 <tr><td>نقاط الدورات</td><td>${r.a.q}</td><td>${r.b.q}</td></tr>
 <tr><td>عدد X</td><td>${r.a.m}</td><td>${r.b.m}</td></tr>
 <tr><td>قيمة X (× ${c.mv})</td><td>${r.a.m*c.mv}</td><td>${r.b.m*c.mv}</td></tr>
 <tr><th>المجموع</th><th>${r.a.p}</th><th>${r.b.p}</th></tr></table></div>
 <div class="acts"><button class="btn gold" data-a="newm">مباراة جديدة</button><button class="btn danger" data-a="reset">إعادة تعيين</button></div>
 ${fin&&!c.ack?winOv(r.w?c['t'+r.w]:'',`${r.a.p} - ${r.b.p}`,r.w===0):''}`)}

function domPage(){
 const c=cur('dom'),r=dres(c),fin=r.w!==null,lock=fin&&!c.reopen;
 const tc=(k,s)=>`<div class="team ${fin&&r.w===k?'lead':''}"><div class="nm">${esc(c['t'+k])}</div><div class="pts">${s}</div>
  <input class="num" id="in${k}" type="number" inputmode="numeric" placeholder="النقاط" data-k="${k}" ${lock?'disabled':''}>
  <div class="pm"><button class="btn grn" data-a="add" data-k="${k}" data-s="1" ${lock?'disabled':''}>＋</button><button class="btn danger" data-a="add" data-k="${k}" data-s="-1" ${lock?'disabled':''}>－</button></div></div>`;
 const log=c.log.length?c.log.map((e,i)=>({e,i})).reverse().map(({e,i})=>`<div class="li"><span class="v ${e.v>0?'p':'m'}">${e.v>0?'+':''}${e.v}</span><span class="w">${esc(c['t'+e.t])}</span><button class="x1" data-a="dellog" data-i="${i}">✕</button></div>`).join(''):'<div class="empty">لا توجد عمليات بعد</div>';
 const banner=fin&&c.ack?`<div class="banner">🏆 فاز ${esc(c['t'+r.w])} — ${c.reopen?'الإضافة مفتوحة للتعديل':'احذف عملية أو اضغط «تعديل» لإعادة الفتح'}</div>`:'';
 return shell('dom',0,`${banner}
 <details ${c.log.length?'':'open'}><summary>⚙️ أسماء الفريقين</summary><div class="fld">
 <div><label>الفريق الأول</label><input data-f="t1" value="${esc(c.t1)}" maxlength="20"></div>
 <div><label>الفريق الثاني</label><input data-f="t2" value="${esc(c.t2)}" maxlength="20"></div></div></details>
 <div class="teams">${tc(1,r.a)}${tc(2,r.b)}</div>
 <div style="text-align:center;color:var(--mut);margin-top:8px">الفوز عند ${DLIM} نقطة</div>
 <div class="acts"><button class="btn ghost" data-a="undo" ${c.log.length?'':'disabled'}>↩ تراجع عن الأخيرة</button>
 ${fin&&!c.reopen&&c.ack?'<button class="btn ghost" data-a="reopen">✏️ تعديل</button>':''}
 <button class="btn gold" data-a="newm">مباراة جديدة</button><button class="btn danger" data-a="reset">إعادة تعيين</button></div>
 <div class="log">${log}</div>
 ${fin&&!c.ack?winOv(c['t'+r.w],`${r.a} - ${r.b}`,r.w===0):''}`)}

function histPage(g){
 const L=S[g].hist;
 const body=L.length?L.map((h,i)=>{const a=g==='card'?cst(h,1).p:dsum(h,1),b=g==='card'?cst(h,2).p:dsum(h,2);
  return `<div class="hi"><div class="d">${fmt(h.end||h.ts)}</div><div class="s">${esc(h.t1)} ${a} — ${b} ${esc(h.t2)}</div><div class="b">${wtxt(h)}</div>
  <div class="row"><button class="btn" data-a="view" data-i="${i}">عرض</button><button class="btn danger" data-a="delh" data-i="${i}">حذف</button></div></div>`}).join(''):'<div class="empty">لا توجد مباريات سابقة بعد</div>';
 return shell(g,1,body)}
function detail(g,h){
 let b;
 if(g==='card'){b=`<table class="dt"><tr><th>#</th><th>${esc(h.t1)}</th><th>${esc(h.t2)}</th></tr>`+h.rows.map((v,i)=>`<tr><td>${i+1}</td><td>${v?(v.w===1?(v.m===2?'XX':'X'):v.p):'—'}</td><td>${v?(v.w===2?(v.m===2?'XX':'X'):v.p):'—'}</td></tr>`).join('')+
  `<tr><th>النقاط</th><th>${cst(h,1).p}</th><th>${cst(h,2).p}</th></tr><tr><td>فوز/خسارة</td><td>${cst(h,1).w}/${cst(h,1).l}</td><td>${cst(h,2).w}/${cst(h,2).l}</td></tr></table>`}
 else b=`<div class="s" style="font-weight:800">${esc(h.t1)} ${dsum(h,1)} — ${dsum(h,2)} ${esc(h.t2)}</div><div class="log" style="box-shadow:none">`+h.log.map(e=>`<div class="li"><span class="v ${e.v>0?'p':'m'}">${e.v>0?'+':''}${e.v}</span><span class="w">${esc(h['t'+e.t])}</span></div>`).join('')+'</div>';
 $('#modal').innerHTML=`<div class="ov"><div class="box"><h3 style="margin-top:0">${fmt(h.end||h.ts)}<br><small>${wtxt(h)}</small></h3>${b}<button class="btn" style="width:100%;margin-top:14px" id="cl">إغلاق</button></div></div>`;
 $('#cl').onclick=()=>$('#modal').innerHTML=''}

function render(){
 const [g0,sub]=location.hash.replace('#','').split('/');const g=g0==='dom'?'dom':g0==='card'?'card':'';
 $('#app').innerHTML=!g?home():sub==='h'?histPage(g):g==='card'?cardPage():domPage();
 window.scrollTo(0,0===0&&document.querySelector('.ov.win')?0:window.scrollY)}
window.addEventListener('hashchange',()=>{$('#modal').innerHTML='';render();window.scrollTo(0,0)});

/* ---------- actions ---------- */
const G=()=>location.hash.startsWith('#dom')?'dom':'card';
document.addEventListener('change',e=>{
 const f=e.target.dataset.f;if(!f)return;const g=G(),c=cur(g);let v=e.target.value;
 if(f==='t1'||f==='t2'){c[f]=v.trim()||(f==='t1'?'الفريق الأول':'الفريق الثاني')}
 else if(f==='mode'){c.mode=v==='lo'?'lo':'hi';c.ack=false}
 else{v=parseInt(v,10);
  if(f==='n'){const lastF=c.rows.map((x,i)=>x?i+1:0).reduce((a,b)=>Math.max(a,b),0);
   if(!v||v<Math.max(1,lastF)||v>60){toast(`عدد الدورات من ${Math.max(1,lastF)} إلى 60`);return render()}
   c.rows.length=v;c.rows=Array.from({length:v},(_,i)=>c.rows[i]||0);c.n=v}
  else if(f==='mv'){if(!v||v<1||v>500){toast('قيمة غير صالحة');return render()}c.mv=v}
  else if(f==='lim'){if(!v||v<1||v>5000){toast('قيمة غير صالحة');return render()}c.lim=v}
  if(cres(c).w===null)c.ack=false}
 save();render()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('num')){e.preventDefault();doAdd(+e.target.dataset.k,1)}});
function doAdd(k,s){const c=cur('dom');if(dres(c).w!==null&&!c.reopen)return;
 const el=$('#in'+k),n=Math.abs(parseInt(el.value,10));
 if(!n){toast('أدخل عدد النقاط أولاً');el.focus();return}
 c.log.push({t:k,v:s*n,ts:Date.now()});
 if(dres(c).w!==null){c.reopen=false;c.ack=false}
 save();render()}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return;
 const a=b.dataset.a,g=G(),i=+b.dataset.i,k=+b.dataset.k,c=cur(g);
 if(a==='install'&&deferred){deferred.prompt();await deferred.userChoice;deferred=null;return render()}
 if(a==='win'){if(cres(c).w!==null||c.rows[i])return;const o=await roundDlg(c['t'+k],c['t'+(3-k)],c.lim);if(!o)return;c.rows[i]={w:k,m:o.m,p:o.p};c.ack=false}
 else if(a==='cancel'){c.rows[i]=0;if(cres(c).w===null)c.ack=false}
 else if(a==='ack'){c.ack=true}
 else if(a==='add')return doAdd(k,+b.dataset.s);
 else if(a==='undo'){c.log.pop();if(dres(c).w===null){c.reopen=false;c.ack=false}}
 else if(a==='dellog'){c.log.splice(i,1);if(dres(c).w===null){c.reopen=false;c.ack=false}}
 else if(a==='reopen'){c.reopen=true}
 else if(a==='newm'){const act=g==='card'?c.rows.some(Boolean):c.log.length;
  const fin=(g==='card'?cres(c):dres(c)).w!==null;
  if(act&&!fin&&!await ask('المباراة لم تنتهِ. سيتم حفظها في السجل وبدء مباراة جديدة. متابعة؟','نعم، ابدأ'))return;
  archive(g);fresh(g);toast('بدأت مباراة جديدة')}
 else if(a==='reset'){if(!await ask('سيتم حذف نتائج المباراة الحالية نهائياً دون حفظها في السجل. هل أنت متأكد؟','نعم، احذف'))return;fresh(g);toast('تمت إعادة التعيين')}
 else if(a==='view')return detail(g,S[g].hist[i]);
 else if(a==='delh'){if(!await ask('هل تريد حذف هذه المباراة من السجل؟','حذف'))return;S[g].hist.splice(i,1)}
 save();render()});

if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
render();

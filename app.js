const $=s=>document.querySelector(s),K='dennik';
let D={app:K,groups:[],weights:[]},tab=0,g=0,d=0,end=0,locked=false;
try{D=JSON.parse(localStorage.getItem(K))||D}catch(e){locked=true;alert('Uložené dáta sa nedajú načítať. Obnov zálohu.')}
const save=()=>{if(locked)return;try{localStorage.setItem(K,JSON.stringify(D))}catch(e){alert('Uloženie zlyhalo!')}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const today=()=>new Date().toLocaleDateString('sv');
const sk=x=>x?x.split('-').reverse().join('.'):'z Excelu';
const line=h=>`<div><small>${sk(h[0])}</small> ${esc(h[1])}</div>`;
function train(){
 const G=D.groups[g];if(!G)return '<div class="card">Začni v záložke Dáta: načítaj súbor moje-data.json.</div>';
 const day=G.days[d];
 return `<select id="g">${D.groups.map((x,i)=>`<option value="${i}" ${i==g?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
 <select id="d" style="margin-top:.5rem">${G.days.map((x,i)=>`<option value="${i}" ${i==d?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
 <div class="card">${day.ex.map((e,i)=>`<a href="#e${i}" style="display:block;color:inherit">${i+1}. ${esc(e.n)}</a>`).join('')}</div>`+
 day.ex.map((e,i)=>{
  const n=Math.min(+((e.p.match(/(\d+)\s*[s×x]/)||[])[1])||3,6),dr=e.draft||[];
  return `<section class="card" id="e${i}"><h2>${i+1}. ${esc(e.n)}</h2><small>Plán: ${esc(e.p||'–')}${/SS/.test(e.p)?' · superséria':''}</small>
  ${e.h.slice(-3).reverse().map(line).join('')}
  <details><summary>Všetky výkony (${e.h.length})</summary>${[...e.h].reverse().map(line).join('')}</details>
  ${e.note?`<details><summary>Poznámky</summary>${esc(e.note)}</details>`:''}
  ${Array.from({length:n},(_,s)=>`<div class="row">${['kg','opak.'].map((l,k)=>`<input inputmode="decimal" placeholder="${s+1}. ${l}" data-e="${i}" data-k="${s*2+k}" value="${esc(dr[s*2+k]||'')}">`).join('')}</div>`).join('')}
  <button class="p" data-save="${i}">Uložiť cvik</button></section>`}).join('');
}
function weight(){
 const w=D.weights,v=w.map(x=>x[1]),lo=Math.min(...v),r=Math.max(...v)-lo||1;
 return `<div class="card"><h2>Hmotnosť</h2><div class="row"><input id="kg" inputmode="decimal" placeholder="kg"><button class="p" id="addw">Zapísať</button></div>
 ${w.length>1?`<svg viewBox="0 0 100 50" preserveAspectRatio="none"><polyline vector-effect="non-scaling-stroke" points="${v.map((y,i)=>i*100/(v.length-1)+','+(45-(y-lo)/r*40))}"/></svg>`:''}
 ${[...w].reverse().map(x=>`<div><small>${sk(x[0])}</small> ${x[1]} kg</div>`).join('')}</div>`;
}
const data=()=>`<div class="card"><h2>Záloha</h2><p><small>Posledná záloha: ${D.backup?sk(D.backup):'nikdy'}. Ulož ju do Súborov a potvrď nahradenie starého súboru.</small></p>
<button class="p" id="exp">Zálohovať do Excelu</button><label class="file">Načítať zálohu alebo moje-data.json<input type="file" id="imp" accept=".xlsx,.json"></label></div>`;
function render(){
 $('#m').innerHTML=[train,weight,data][tab]();
 $('#tabs').innerHTML=['Tréning','Hmotnosť','Dáta'].map((t,i)=>`<button data-tab="${i}" class="${i==tab?'on':''}">${t}</button>`).join('');
}
function tick(){
 const s=Math.max(0,Math.ceil((end-Date.now())/1000));
 $('#tm').innerHTML=(end?`<button data-t="0">${s?s+' s ✕':'Choď! ✕'}</button>`:'<small>Pauza</small>')+[60,90,120,180].map(x=>`<button data-t="${x}">${x}</button>`).join('');
}
setInterval(()=>{if(end)tick()},500);
function xlsx(){
 const sheet=rows=>`<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows.map(r=>`<row>${r.map(c=>`<c t="inlineStr"><is><t>${esc(c)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`;
 const T=[['Plán','Deň','Cvik','Dátum','Série (kg-opakovania)']];
 D.groups.forEach(G=>G.days.forEach(y=>y.ex.forEach(e=>e.h.forEach(h=>T.push([G.name,y.name,e.n,sk(h[0]),h[1]])))));
 const o='application/vnd.openxmlformats-officedocument.',R='http://schemas.openxmlformats.org/',
 rel=a=>`<Relationships xmlns="${R}package/2006/relationships">${a.map((t,i)=>`<Relationship Id="r${i+1}" Type="${R}officeDocument/2006/relationships/${t[0]}" Target="${t[1]}"/>`).join('')}</Relationships>`;
 return zip({'[Content_Types].xml':`<Types xmlns="${R}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="json" ContentType="application/json"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${o}spreadsheetml.sheet.main+xml"/>${[1,2].map(i=>`<Override PartName="/xl/s${i}.xml" ContentType="${o}spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
 '_rels/.rels':rel([['officeDocument','xl/workbook.xml']]),
 'xl/workbook.xml':`<workbook xmlns="${R}spreadsheetml/2006/main" xmlns:r="${R}officeDocument/2006/relationships"><sheets><sheet name="Treningy" sheetId="1" r:id="r1"/><sheet name="Hmotnost" sheetId="2" r:id="r2"/></sheets></workbook>`,
 'xl/_rels/workbook.xml.rels':rel([['worksheet','s1.xml'],['worksheet','s2.xml']]),
 'xl/s1.xml':sheet(T),'xl/s2.xml':sheet([['Dátum','kg'],...D.weights.map(w=>[sk(w[0]),w[1]])]),
 'data.json':'@@A'+JSON.stringify(D).replace(/@/g,'\\u0040')+'@@Z'});
}
function zip(files){
 const enc=new TextEncoder(),out=[],dir=[];let off=0,size=0;
 const crc=b=>{let c=~0;for(const x of b){c^=x;for(let i=0;i<8;i++)c=c>>>1^(0xEDB88320&-(c&1))}return ~c>>>0};
 const rec=(n,a)=>{const b=new Uint8Array(n),v=new DataView(b.buffer);a.forEach(([p,l,x])=>l==2?v.setUint16(p,x,true):v.setUint32(p,x,true));return b};
 for(const [name,text] of Object.entries(files)){
  const nm=enc.encode(name),b=enc.encode(text),c=crc(b);
  out.push(rec(30,[[0,4,0x04034b50],[4,2,20],[14,4,c],[18,4,b.length],[22,4,b.length],[26,2,nm.length]]),nm,b);
  dir.push(rec(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[16,4,c],[20,4,b.length],[24,4,b.length],[28,2,nm.length],[42,4,off]]),nm);
  off+=30+nm.length+b.length;size+=46+nm.length;
 }
 const k=Object.keys(files).length;
 return new Blob([...out,...dir,rec(22,[[0,4,0x06054b50],[8,2,k],[10,2,k],[12,4,size],[16,4,off]])]);
}
document.onclick=async e=>{
 const b=e.target.closest('button');if(!b)return;const s=b.dataset;
 if(s.tab){tab=+s.tab;render()}
 if(s.t){end=+s.t?Date.now()+s.t*1000:0;tick()}
 if(s.save){const x=D.groups[g].days[d].ex[s.save],v=x.draft||[],sets=[];
  for(let i=0;i<12;i+=2)if(v[i]||v[i+1])sets.push((v[i]||'x')+'-'+(v[i+1]||'x'));
  if(!sets.length)return alert('Zapíš aspoň jednu sériu.');
  x.h.push([today(),sets.join('; ')]);delete x.draft;save();const y=scrollY;render();scrollTo(0,y)}
 if(b.id=='addw'){const v=parseFloat($('#kg').value.replace(',','.'));if(v>20&&v<300){D.weights=D.weights.filter(w=>w[0]!=today()).concat([[today(),v]]);save();render()}}
 if(b.id=='exp'){
  const f=new File([xlsx()],'treningovy-dennik.xlsx',{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});
   else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}
   D.backup=today();save();render()}catch(err){}
 }
};
document.oninput=e=>{const s=e.target.dataset;if(s.e){const x=D.groups[g].days[d].ex[s.e];(x.draft=x.draft||[])[s.k]=e.target.value;save()}};
document.onchange=async e=>{
 const t=e.target;
 if(t.id=='g'){g=+t.value;d=0;render()}
 if(t.id=='d'){d=+t.value;render()}
 if(t.id=='imp'){try{
  let s=await t.files[0].text();
  if(s.startsWith('PK'))s=s.slice(s.indexOf('@@A')+3,s.lastIndexOf('@@Z'));
  const n=JSON.parse(s);if(n.app!=K||!Array.isArray(n.groups))throw 0;
  if(D.groups.length&&!confirm('Nahradiť všetky dáta v appke týmto súborom?'))return;
  D=n;locked=false;g=d=0;save();tab=0;render();
 }catch(err){alert('Tento súbor sa nedá načítať.')}}
};
render();tick();
navigator.storage&&navigator.storage.persist&&navigator.storage.persist();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');

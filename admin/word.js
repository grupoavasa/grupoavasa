'use strict';
function makeWord(bytes,values){
const w='http://schemas.openxmlformats.org/wordprocessingml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',W='word/document.xml';
let total=0;
const z=fflate.unzipSync(bytes,{filter:f=>{total+=f.originalSize;if(total>42000000||/vbaProject|embeddings\/|activeX|\.\.\//i.test(f.name))throw Error('Usa un Word sencillo sin macros ni archivos incrustados.');return true}});
function read(p){
 if(!z[p])throw Error('El archivo debe ser una plantilla de Word .docx válida.');
 const d=new DOMParser().parseFromString(fflate.strFromU8(z[p]),'application/xml');
 if(d.doctype||d.querySelector('parsererror'))throw Error('El XML de la plantilla no es compatible.');return d
}
function save(p,d){z[p]=fflate.strToU8(new XMLSerializer().serializeToString(d))}
const all=(e,n)=>Array.from(e.getElementsByTagNameNS(w,n)),node=(e,n)=>e.ownerDocument.createElementNS(w,'w:'+n);
function append(e,n){return e.appendChild(node(e,n))}
function para(e,text,foot=false){
 const p=node(e,'p');if(foot){const pr=append(p,'pPr'),sp=append(pr,'spacing');for(let a of ['before','after'])sp.setAttributeNS(w,'w:'+a,'0');append(pr,'jc').setAttributeNS(w,'w:val','center')}
 const r=append(p,'r');
 if(!foot){
 const pr=append(p,'pPr');p.insertBefore(pr,r);const sp=append(pr,'spacing');sp.setAttributeNS(w,'w:after','150');sp.setAttributeNS(w,'w:line','280');
 if(text.startsWith('Fecha:'))append(pr,'jc').setAttributeNS(w,'w:val','right');
 const rp=append(r,'rPr');append(rp,'rFonts').setAttributeNS(w,'w:ascii','Calibri');
 if(text.startsWith('Asunto:')){append(rp,'b');append(rp,'color').setAttributeNS(w,'w:val','07394F')}
 append(rp,'sz').setAttributeNS(w,'w:val',text.startsWith('Asunto:')?'26':'23')
 }
 if(foot)append(append(r,'rPr'),'sz').setAttributeNS(w,'w:val','17');
 append(r,'t').textContent=text;return p
}
const d=read(W),body=all(d,'body')[0];if(!body)throw Error('Elige un documento Word estándar.');
const seen=new Set();
function replace(doc,footer){
 for(const p of all(doc,'p')){
  const ts=all(p,'t').filter(t=>{let a=t.parentNode;while(a&&a.localName!='p')a=a.parentNode;return a===p});
  let str='',pos=[];for(const t of ts){pos.push(str.length);str+=t.textContent}
  const matches=Array.from(str.matchAll(/\{\{(asunto|fecha|destinatario|cuerpo|firma|sello)\}\}/g)).reverse();
  for(const m of matches){
   let start=m.index,end=start+m[0].length;
   if(!footer||m[1]=='sello')seen.add(m[1]);
   for(let i=0;i<ts.length;i++){
    let t=ts[i],x=pos[i],y=x+t.textContent.length;
    if(y<=start||x>=end)continue;
    t.textContent=t.textContent.slice(0,Math.max(0,start-x))+(x<=start?values[m[1]]:'')+t.textContent.slice(Math.max(0,end-x));
   }
  }
  for(const t of ts)if(matches.length){
   t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');
   let lines=t.textContent.split('\n');t.textContent=lines.shift();let prev=t;
   for(let line of lines){const br=node(t,'br'),n=t.cloneNode(false);n.textContent=line;prev.after(br,n);prev=n}
  }
 }
}
replace(d,false);
const sect=all(body,'sectPr').find(e=>e.parentNode===body)||append(body,'sectPr');
if(!all(body,'p').length){for(const m of all(sect,'pgMar')){for(const [k,n] of Object.entries({top:2660,bottom:2700,footer:440})){m.setAttributeNS(w,'w:'+k,String(Math.max(n,Number(m.getAttributeNS(w,'w:'+k))||0)))}}}
for(let [key,label] of Object.entries({fecha:'Fecha: ',asunto:'Asunto: ',destinatario:'',cuerpo:'',firma:'Atentamente,\n'}))if(!seen.has(key))for(let line of (label+values[key]).split('\n'))body.insertBefore(para(body,line),sect);
const footPaths=Object.keys(z).filter(p=>/^word\/footer\d*\.xml$/.test(p));
const rr='word/_rels/document.xml.rels',rd=read(rr),types=read('[Content_Types].xml');
let created=false;
for(let sec of all(body,'sectPr')){
 if(!all(sec,'footerReference').some(e=>e.getAttributeNS(w,'type')==='default')){
  if(!created){
   const id='rIdAvasaRegistro',path='word/avasaFooter.xml';
   if(z[path])throw Error('Selecciona el membrete sin un sello anterior.');
   const f=rd.createElementNS(rd.documentElement.namespaceURI,'Relationship');f.setAttribute('Id',id);f.setAttribute('Type',rel+'/footer');f.setAttribute('Target','avasaFooter.xml');rd.documentElement.append(f);save(rr,rd);
   const ct=types.createElementNS(types.documentElement.namespaceURI,'Override');ct.setAttribute('PartName','/'+path);ct.setAttribute('ContentType','application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml');types.documentElement.append(ct);save('[Content_Types].xml',types);
   z[path]=fflate.strToU8('<w:ftr xmlns:w="'+w+'"/>');footPaths.push(path);created=true
  }
  const ref=node(sec,'footerReference');ref.setAttributeNS(rel,'r:id','rIdAvasaRegistro');ref.setAttributeNS(w,'w:type','default');sec.insertBefore(ref,Array.from(sec.children).find(n=>n.localName!='headerReference')||null)
 }
}
for(let path of footPaths){let f=read(path);replace(f,true);let text=all(f,'t').map(e=>e.textContent).join('');
 if(!text.includes(values.sello))f.documentElement.append(para(f.documentElement,'SELLO DIGITAL AVASA · '+values.sello,true));
 if(!text.includes('grupoavasa.mx/sellodigital'))f.documentElement.append(para(f.documentElement,'grupoavasa.mx/sellodigital',true));save(path,f)}
save(W,d);return fflate.zipSync(z,{level:5})
}

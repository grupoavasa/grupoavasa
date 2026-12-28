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
 const rp=append(r,'rPr');append(rp,'rFonts').setAttributeNS(w,'w:ascii','Times New Roman');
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
  const matches=Array.from(str.matchAll(/\{\{(asunto|fecha|destinatario|cuerpo|folio|cierre|firma|sello)\}\}/g)).reverse();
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
const blank=!all(body,'p').length;
const seals=[];
if(blank){
 const ref=!!z['word/media/header.jpg']&&!!z['word/media/footer.jpg'];
 for(const m of all(sect,'pgMar'))if(ref)m.setAttributeNS(w,'w:bottom','4320');else for(const [k,n] of Object.entries({top:2620,bottom:3750,footer:150}))m.setAttributeNS(w,'w:'+k,String(Math.max(n,Number(m.getAttributeNS(w,'w:'+k))||0)));
 function paragraph(text,align,size,bold,before,after,leading,keep=false){
 const p=node(body,'p'),pr=append(p,'pPr');if(keep)append(pr,'keepNext');append(pr,'keepLines');
 const sp=append(pr,'spacing');for(let [k,v] of Object.entries({before:before*20,after:after*20,line:leading*20,lineRule:'exact'}))sp.setAttributeNS(w,'w:'+k,String(v));
 append(pr,'jc').setAttributeNS(w,'w:val',align);
 const run=append(p,'r'),rp=append(run,'rPr'),font=append(rp,'rFonts');for(let a of ['ascii','hAnsi','cs'])font.setAttributeNS(w,'w:'+a,'Times New Roman');
 if(bold)append(rp,'b');append(rp,'sz').setAttributeNS(w,'w:val',String(size*2));
 const t=append(run,'t');t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');t.textContent=text;if(size===8)seals.push(p);else body.insertBefore(p,sect)
 }
 paragraph('Ciudad Juárez, Chihuahua, a '+values.fecha,'right',11,true,0,12,14,true);
 paragraph('FOLIO: '+values.folio,'right',11,true,0,14,14,true);
 paragraph('ASUNTO: '+values.asunto,'left',14,true,0,14,18,true);
 paragraph(values.destinatario,'left',12,true,0,11,17,true);
 const lines=values.cuerpo.split(/\n+/).filter(s=>s.trim());
 for(let [i,line] of lines.entries())paragraph(line.trim(),'both',12,false,0,11,16.5,i===lines.length-1&&line.length<320);
 if(values.cierre)paragraph(values.cierre,'left',14,true,0,0,18,true);
 paragraph('A T E N T A M E N T E','center',14,true,36,13,18,true);
 paragraph(values.firma,'center',14,true,0,0,18,true);
 paragraph('SELLO DIGITAL DE CONTROL INTERNO – '+values.emisor,'left',8,true,0,10,11,true);
 paragraph(values.sello,'left',8,false,0,2,11,true);
 paragraph('grupoavasa.mx/sellodigital','left',8,false,0,17,10);
}else{
for(let [key,label] of Object.entries({fecha:'Fecha: ',folio:'FOLIO: ',asunto:'ASUNTO: ',destinatario:'',cuerpo:'',cierre:'',firma:'Atentamente,\n'}))if(values[key]&&!seen.has(key))for(let line of (label+values[key]).split('\n'))body.insertBefore(para(body,line),sect);
}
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
if(blank)for(let path of footPaths){const f=read(path),first=f.documentElement.firstChild;for(let p of seals)f.documentElement.insertBefore(f.importNode(p,true),first);save(path,f)}
else for(let path of footPaths){let f=read(path);replace(f,true);let text=all(f,'t').map(e=>e.textContent).join('');
 if(!text.includes(values.sello))f.documentElement.append(para(f.documentElement,'SELLO DIGITAL AVASA · '+values.sello,true));
 if(!text.includes('grupoavasa.mx/sellodigital'))f.documentElement.append(para(f.documentElement,'grupoavasa.mx/sellodigital',true));save(path,f)}
save(W,d);
for(const path of Object.keys(z).filter(p=>/^word\/(document|styles|stylesWithEffects|header\d*|footer\d*|footnotes|endnotes|numbering|comments)\.xml$/.test(p))){
 const part=read(path)
 for(const r of all(part,'r')){
 if(!all(r,'t').length)continue
 if(!all(r,'rPr').length)r.insertBefore(node(r,'rPr'),r.firstChild)
 }
 for(const pr of all(part,'rPr')){
 if(!all(pr,'rFonts').length)pr.insertBefore(node(pr,'rFonts'),pr.firstChild)
 }
 for(const fonts of all(part,'rFonts')){
 for(const attr of Array.from(fonts.attributes))if(/theme$/i.test(attr.localName))fonts.removeAttributeNode(attr)
 for(const key of ['ascii','hAnsi','eastAsia','cs'])fonts.setAttributeNS(w,'w:'+key,'Times New Roman')
 }
 save(path,part)
}
return fflate.zipSync(z,{level:5})
}

// Import only the two JPEG letterhead images of the one-page reference.
async function referenceTemplate(b){
 const images=[];
 for(let i=0;i<b.length-2;i++){
  if(b[i]!==255||b[i+1]!==216||b[i+2]!==255)continue;
  let j=i+3;while(j<b.length-1&&(b[j]!==255||b[j+1]!==217))j++;
  const img=b.slice(i,j+2),bitmap=await createImageBitmap(new Blob([img],{type:'image/jpeg'}));
  if(bitmap.width===1102&&[180,247].includes(bitmap.height))images[bitmap.height]=img;
  bitmap.close();i=j+1
 }
 if(!images[180]||!images[247])throw Error('Selecciona el PDF original Mensaje Informativo o un membrete de Word.');
 const z={},ns='http://schemas.openxmlformats.org/',r=ns+'officeDocument/2006/relationships',w=ns+'wordprocessingml/2006/main';
 const put=(path,s)=>z[path]=fflate.strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+s);
 const rels=(path,items)=>put(path,'<Relationships xmlns="'+ns+'package/2006/relationships">'+items.map(([type,target],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+r+'/'+type+'" Target="'+target+'"/>').join('')+'</Relationships>');
 rels('_rels/.rels',[['officeDocument','word/document.xml']]);rels('word/_rels/document.xml.rels',[['header','header1.xml'],['footer','footer1.xml']]);
 put('[Content_Types].xml','<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="xml" ContentType="application/xml"/>'+[['document','document.main'],['header1','header'],['footer1','footer']].map(([n,t])=>'<Override PartName="/word/'+n+'.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.'+t+'+xml"/>').join('')+'</Types>');
 put('word/document.xml','<w:document xmlns:w="'+w+'" xmlns:r="'+r+'"><w:body><w:sectPr><w:headerReference w:type="default" r:id="rId1"/><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="2050" w:bottom="2600" w:left="1152" w:right="1152" w:header="255" w:footer="235" w:gutter="0"/></w:sectPr></w:body></w:document>');
 for(let [kind,tag,h,id] of [['header','hdr',180,1],['footer','ftr',247,2]]){
 const ext='cx="6309360" cy="'+Math.round(6309360*h/1102)+'"';
 z['word/media/'+kind+'.jpg']=images[h];rels('word/_rels/'+kind+'1.xml.rels',[['image','media/'+kind+'.jpg']]);
 put('word/'+kind+'1.xml','<w:'+tag+' xmlns:w="'+w+'" xmlns:r="'+r+'" xmlns:wp="'+ns+'drawingml/2006/wordprocessingDrawing" xmlns:a="'+ns+'drawingml/2006/main" xmlns:pic="'+ns+'drawingml/2006/picture"><w:p><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline><wp:extent '+ext+'/><wp:docPr id="'+id+'" name="'+kind+'"/><a:graphic><a:graphicData uri="'+ns+'drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="'+kind+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext '+ext+'/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p></w:'+tag+'>')
 }
 return fflate.zipSync(z,{level:1})
}

'use strict';
// Render the AVASA letter layout locally. The PDF and its QR never leave the browser.
async function createLetterPDF(word,v){
 const {PDFDocument,StandardFonts,qr,rgb}=window.AVDoc;
 const pdf=await PDFDocument.create();
 pdf.setTitle(v.folio);pdf.setAuthor(v.emisor);
 const regularPDF=await pdf.embedFont(StandardFonts.TimesRoman),boldPDF=await pdf.embedFont(StandardFonts.TimesRomanBold);
 const layers=new Map();
 const cambria=await localCambria();
 const scale=4;
 const measure=cambria&&document.createElement('canvas').getContext('2d');
 function face(base,weight){
  if(!measure)return base;
  const style=size=>weight+' '+(size*scale)+'px AvasaCambria';
  return {base,style,widthOfTextAtSize(t,size){
   measure.font=style(size);return measure.measureText(t).width/scale
  }}
 }
 const normal=face(regularPDF,400),bold=face(boldPDF,700);
 const files=fflate.unzipSync(word);
 function xml(path){return new DOMParser().parseFromString(fflate.strFromU8(files[path]),'application/xml')}
 const tags=(e,n)=>Array.from(e.getElementsByTagNameNS('*',n));
 const doc=xml('word/document.xml');
 const paras=tags(doc,'p').map(p=>tags(p,'t').map(t=>t.textContent).join('')).filter(t=>t.trim());
 if(!paras.includes('FOLIO: '+v.folio)||!paras.includes('A T E N T A M E N T E')||tags(doc,'tbl').length||tags(doc,'drawing').length)throw Error('Usa un membrete en blanco para obtener el PDF automático.');
 async function picture(kind){
  const name=Object.keys(files).find(n=>new RegExp('^word/'+kind+'[0-9]*[.]xml$').test(n));
  if(!name)return null;
  const part=xml(name),blip=tags(part,'blip')[0];
  if(!blip)return null;
  const id=blip.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','embed');
  const rel=tags(xml(name.replace('word/','word/_rels/')+'.rels'),'Relationship').find(r=>r.getAttribute('Id')===id);
  const target=rel.getAttribute('Target').replace(/^\/?(word\/)?/,'');
  const bytes=files['word/'+target];
  if(!bytes)throw Error('No se pudo leer la imagen del membrete.');
  const image=bytes[0]===137?await pdf.embedPng(bytes):await pdf.embedJpg(bytes);
  const width=Math.min(533,Number(tags(part,'extent')[0]?.getAttribute('cx'))/12700||496,146*image.width/image.height);
  return {image,width,height:width*image.height/image.width}
 }
 const top=await picture('header'),bottom=await picture('footer');
 const canvas=sealCanvas(v);
 const mark=await pdf.embedPng(canvas.toDataURL('image/png'));
 const W=496,left=58,low=15+(bottom?.height||0),limit=low+105,ink=rgb(.035,.045,.055);
 let page,y;
 function draw(t,x,baseline,font,size){if(!measure){page.drawText(t,{x,y:baseline,font,size,color:ink});return}
  // Preserve a searchable layer while rendering the installed face locally.
  page.drawText(t,{x,y:baseline,font:font.base,size,color:ink,opacity:0});
  if(!layers.has(page))layers.set(page,[]);
  layers.get(page).push([t,x,baseline,font.style(size)])}
 function next(){
  page=pdf.addPage([612,792]);y=792-12-(top?.height||30)-21;
  if(top)page.drawImage(top.image,{x:(612-top.width)/2,y:789-top.height,width:top.width,height:top.height});
  if(bottom)page.drawImage(bottom.image,{x:(612-bottom.width)/2,y:6,width:bottom.width,height:bottom.height});
 }
 function clean(t){return t.normalize('NFC').replace(/[\t\u00a0]/g,' ').replace(/[\u0000-\u001f\u200b\ufeff]/g,'')}
 function wrap(t,font,size,width){
  const lines=[];let line='';
  for(let word of clean(t).trim().split(/\s+/)){
   if(word.length>85||font.widthOfTextAtSize(word,size)>width){
    if(line){lines.push(line);line=''}
    for(const ch of word){if(font.widthOfTextAtSize(line+ch,size)>width){lines.push(line);line=''}line+=ch}
   }else if(line&&font.widthOfTextAtSize(line+' '+word,size)>width){lines.push(line);line=word}
   else line+=(line?' ':'')+word
  }
  if(line)lines.push(line);return lines
 }
 function paragraph(t,font=normal,size=12,align='justify',gap=10){
  const lines=wrap(t,font,size,W),step=size*1.34;
  if(lines.length>1&&y-step<limit&&y>=limit)next();
  lines.forEach((s,i)=>{
   if(y<limit)next();
   const free=W-font.widthOfTextAtSize(s,size),words=s.split(' ');
   if(align==='justify'&&i<lines.length-1&&words.length>1&&free/(words.length-1)<9){
    let x=left;for(let part of words){draw(part,x,y,font,size);x+=font.widthOfTextAtSize(part+' ',size)+free/(words.length-1)}
   }else draw(s,left+(align==='right'?free:align==='center'?free/2:0),y,font,size);
   y-=step
  });y-=gap
 }
 next();
 paragraph('Ciudad Juárez, Chihuahua, a '+v.fecha,bold,11,'right',11);
 paragraph('FOLIO: '+v.folio,bold,11,'right',14);
 paragraph('ASUNTO: '+v.asunto,bold,14,'left',12);
 paragraph(v.destinatario,bold,12,'left',11);
 const lines=v.cuerpo.split(/\n+/).filter(t=>t.trim());
 const space=wrap(v.firma,bold,14,W).length*19+44+(v.cierre?wrap(v.cierre,bold,14,W).length*19+8:0);
 for(let [i,line] of lines.entries()){
  if(i===lines.length-1&&line.length<180&&y-limit<space+wrap(line,normal,12,W).length*16+10)next();
  paragraph(line)
 }
 if(y-limit<space)next();
 if(v.cierre)paragraph(v.cierre,bold,14,'left',6);
 y-=Math.min(24,Math.max(0,y-limit-50));
 paragraph('A T E N T A M E N T E',bold,14,'center',10);paragraph(v.firma,bold,14,'center',0);
 const pages=pdf.getPages();
 pages.forEach((p,i)=>{
  page=p;
  draw('SELLO DIGITAL DE CONTROL INTERNO – '+v.emisor,left,low+71,bold,8);
  wrap(v.sello,normal,8,390).forEach((s,j)=>draw(s,left,low+54-j*10,normal,8));
  draw('grupoavasa.mx/sellodigital',left,low+16,bold,9);
  draw(v.folio+'   ·   '+(i+1)+' / '+pages.length,285,low+16,normal,8);
  p.drawImage(mark,{x:462,y:low+2,width:92,height:92})
 });
 if(layers.size){
  const sheet=document.createElement('canvas');
  sheet.width=612*scale;sheet.height=792*scale;
  const ctx=sheet.getContext('2d');ctx.fillStyle='#090b0e';
  for(const [p,items] of layers){
   ctx.clearRect(0,0,sheet.width,sheet.height);
   for(const [t,x,y,style] of items){
    ctx.font=style;ctx.fillText(t,x*scale,(792-y)*scale)
   }
   const png=await pdf.embedPng(sheet.toDataURL('image/png'));
   p.drawImage(png,{x:0,y:0,width:612,height:792})
  }
  sheet.width=0
 }
 return pdf.save()
}

function sealCanvas(v){
 const url='https://grupoavasa.mx/sellodigital/#'+v.sello;
 const q=window.AVDoc.qr(0,'M');q.addData(url);q.make();
 const n=q.getModuleCount(),canvas=document.createElement('canvas');canvas.width=canvas.height=(n+8)*8;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))ctx.fillRect((x+4)*8,(y+4)*8,8,8);
 return canvas
}
function sealWord(bytes,v){
 const z=fflate.unzipSync(bytes),get=k=>fflate.strFromU8(z[k]),put=(k,s)=>z[k]=fflate.strToU8(s)
 const drawing=get('word/header1.xml').match(/<w:drawing>[\s\S]*?<\/w:drawing>/)[0]
 .replace(/c[xy]="\d+"/g,m=>m.slice(0,4)+'1016000"').replace('id="1"','id="203"').replace('rId3','rIdQR').replace('encabezado_05_Direccion_General.png','QR.png')
 const path='word/footer1.xml'
 put(path,get(path).replace(/<w:p(?=[ >])/,'<w:p><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr><w:r>'+drawing+'</w:r></w:p><w:p'))
 put('word/_rels/footer1.xml.rels',get('word/_rels/footer1.xml.rels').replace('</Relationships>','<Relationship Id="rIdQR" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/QR.png"/></Relationships>'))
 z['word/media/QR.png']=Uint8Array.from(atob(sealCanvas(v).toDataURL('image/png').split(',')[1]),c=>c.charCodeAt(0))
 return fflate.zipSync(z)
}

let cambriaReady;
function localCambria(){
 return cambriaReady??=(async()=>{
  try{
   const regular=await new FontFace('AvasaCambria','local("Cambria"), local("Cambria Regular")').load();
   document.fonts.add(regular);
   try{
    const bold=await new FontFace('AvasaCambria','local("Cambria Bold"), local("Cambria-Bold")',{weight:'700'}).load();
    document.fonts.add(bold)
   }catch{/* Browser synthesizes bold from regular Cambria. */}
   return true
  }catch{return false}
 })()
}

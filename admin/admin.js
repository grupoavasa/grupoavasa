'use strict';
(()=>{
if(self!==top)return;
const $=id=>document.getElementById(id),api='https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-web',names={grupo:'Grupo AVASA',desarrollos:'AVASA Desarrollos Inmobiliarios'},enc=new TextEncoder();
let key='',data,base,busy=false,draft,templates=[],demo=false;
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join(''),hash=b=>crypto.subtle.digest('SHA-256',typeof b==='string'?enc.encode(b):b).then(hex),normalize=s=>s.toUpperCase().replace(/[-\s]/g,'');
function note(s='',type=''){ $('msg').className=s?'notice '+type:'';$('msg').textContent=s }
function el(t,s){let n=document.createElement(t);n.textContent=s;return n}
function guard(fn){return async e=>{e?.preventDefault();if(busy)return;busy=true;note('Procesando…');let b=e?.submitter||e?.currentTarget;const locked=e?.target?.matches?.('#letter,#issue,#getPDF,#sendContract')?[...document.querySelectorAll('#editor input,#editor textarea,#editor select,#editor button')]:[];
 locked.forEach(item=>item.disabled=true);if(b?.tagName==='BUTTON')b.disabled=true;try{await fn(e);if($('msg').textContent==='Procesando…')note()}catch(x){note(x.message,'error')}finally{busy=false;locked.forEach(item=>item.disabled=false);if(b)b.disabled=false}}}
function dateNow(){let parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Ciudad_Juarez',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-')}
$('date').value=dateNow();
const sessionName='avasa.portal.v1';
const portal=api.replace('avasa-web','portal-avasa');
function clearSession(){if(!$('work').hidden)window.controlAV?.stop();document.querySelector('[data-avdesk]')?.remove();key='';sessionStorage.removeItem(sessionName)}
async function call(url,body,pdf=false){
 const headers={'Content-Type':pdf?'application/pdf':'application/json'};
 if(key)headers.Authorization='Bearer '+key;
 const r=await fetch(url,{method:'POST',headers,body:pdf?body:JSON.stringify(body),cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(60000)});
 const value=await r.json().catch(()=>({}));
 if(r.status===401||r.status===403){
  if(key){clearSession();$('work').hidden=true;$('exit').hidden=true;$('login').hidden=false;data=null;clearDraft();$('historyList').replaceChildren()}
  throw Error(r.status===403?'Esta cuenta no tiene permisos de administrador. Puedes entrar al portal de empleados.':body.op==='login'?'Verifica tu usuario, contraseña y activación.':'La sesión terminó. Vuelve a iniciar sesión.')
 }
 if(!r.ok)throw Error(r.status===409?'Otra sesión actualizó el sitio. Actualiza los datos en Resumen y vuelve a intentarlo.':value.error||'El servidor no pudo completar la operación.');
 return value
}
async function load(){
 if(demo){
  const r=await fetch(api,{cache:'no-store',credentials:'omit'});if(!r.ok)throw Error('No se pudo abrir el catálogo.');
  data={...await r.json(),seals:[]}
 }else{
  check();const current=await call(api,{op:'read'});base=current.revision;data=current.contenido;
  $('mode').textContent=current.nombre+' · Administración de Grupo AVASA'
 }
 render()
}
function check(){if(!key||demo)throw Error('Inicia sesión como administrador para guardar cambios.')}
async function save(next,message,pdf){
 check();
 if(pdf){
  const item=next.pdfs[next.pdfs.length-1];
  const response=await call(api+'?upload='+item.area,pdf.bytes,true);
  item.url=response.url
 }
 const updated=await call(api,{op:'save',revision:base,data:next});
 base=updated.revision;data=next;render();note('Cambios guardados. Actualiza la página pública para verlos.')
}
function tab(){if(!$('work').hidden)window.controlAV?.navigate(demo)}
window.onhashchange=tab;
async function enter(){
 await load();$('login').hidden=true;$('work').hidden=false;$('exit').hidden=false;
 if(demo)$('mode').textContent='Prueba local · Sin publicación ni registro de sellos.';
 else {sessionStorage.setItem(sessionName,key);if(!document.querySelector('[data-avdesk]'))$('workspace').insertAdjacentHTML('afterbegin','<div class="avx" data-avdesk="admin"></div>')}
 tab()
}
$('auth').onsubmit=guard(async()=>{
 const usuario=$('usuario').value.trim(),password=$('secret').value;
 $('secret').value='';demo=false;key='';
 try{const access=await call(portal,{op:'login',usuario,password});key=access.token;await enter()}
 catch(err){clearSession();throw err}
});
$('exit').onclick=guard(async()=>{try{if(key)await call(portal,{op:'logout'})}finally{window.avEndSession();sessionStorage.removeItem(sessionName);location.replace('/digital/')}});
$('demo').onclick=guard(async()=>{demo=true;key='';$('secret').value='';await enter()});
$('refresh').onclick=guard(load);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('load',()=>{
 const saved=sessionStorage.getItem(sessionName);
 if(!saved){if(new URLSearchParams(location.search).get('demo')==='1')$('demo').click();return}
 key=saved;guard(async()=>{try{await enter()}catch(e){clearSession();throw e}})()
});
const networks=window.avNetworks;
for(const [id,label] of Object.entries(networks.labels)){
 const l=el('label',label),input=el('input','');input.type='url';input.id='social-'+id;input.placeholder='https://'+networks.hosts[id][0]+'/…';l.append(input);$('socialFields').append(l)
}
$('socialForm').onsubmit=guard(async()=>{
 check();const social={};
 for(const [id,label] of Object.entries(networks.labels)){
  const url=$('social-'+id).value.trim();
  if(url&&!networks.valid(url,networks.hosts[id]))throw Error('Revisa el enlace oficial de '+label+'. Usa https y el dominio de esa red.');
  if(url)social[id]=url
 }
 await save({...data,social},'Actualizar redes sociales de Grupo AVASA')
});
function renderCMS(){
 for(const id of Object.keys(networks.labels))$('social-'+id).value=data.social?.[id]||'';
 for(const kind of ['jobs','press']){
  const list=$(kind+'List'),items=data[kind]||[];list.replaceChildren();
  if(!items.length)list.append(el('p',kind==='jobs'?'No hay vacantes registradas.':'No hay comunicados registrados.'));
  for(const x of [...items].reverse()){
   const row=el('div','');row.className='item';row.append(el('b',x.title),el('p',x.company+' · '+x.date+(x.until&&x.until<dateNow()?' · Cerrada':'')));
   const edit=el('button','Editar'),del=el('button','Retirar');edit.className='light';del.className='danger';
   edit.onclick=()=>{const form=$(kind+'Form');for(const field of form.querySelectorAll('[name]'))field.value=x[field.name]||'';form.elements.title.focus();form.scrollIntoView({block:'start'})};
   del.onclick=guard(async()=>{check();if(!confirm('¿Retirar «'+x.title+'» de la página pública? Se retirará del listado.'))return;await save({...data,[kind]:data[kind].filter(i=>i.id!==x.id)},'Retirar publicación del sitio');$(kind+'Form').reset()});
   row.append(edit,document.createTextNode(' '),del);list.append(row)
  }
 }
}
for(const kind of ['jobs','press']){
 const form=$(kind+'Form');form.onsubmit=guard(async()=>{
 check();const obj=Object.fromEntries(new FormData(form));for(const k in obj)obj[k]=obj[k].trim();
 if(!obj.title||!obj.company||!obj.body||kind==='jobs'&&(!obj.place||!obj.department))throw Error('Completa los campos obligatorios.');
 if(obj.url&&!networks.valid(obj.url))throw Error('El enlace debe empezar con https://');
 if(obj.until&&obj.until<dateNow())throw Error('La fecha de cierre ya pasó.');
 const items=data[kind]||[],old=items.find(i=>i.id===obj.id);
 if(obj.id&&!old)throw Error('La publicación ya no está disponible.');
 obj.id=old?.id||crypto.randomUUID();obj.date=old?.date||dateNow();
 if(!confirm('¿Publicar «'+obj.title+'» en '+(kind==='jobs'?'Bolsa de trabajo':'Prensa')+'? El texto y el enlace serán públicos.'))return;
 await save({...data,[kind]:old?items.map(i=>i.id===old.id?obj:i):[...items,obj]},'Actualizar '+(kind==='jobs'?'bolsa de trabajo':'sala de prensa'));form.reset()
 })
}

async function templateBytes(){
 const model=templates[0];
 if(!model.bytes){
  const res=await fetch('/admin/direccion-general-original.docx');
  if(!res.ok)throw Error('No se pudo cargar la plantilla de Dirección General. Intenta de nuevo.');
  const raw=new Uint8Array(await res.arrayBuffer());
  if(raw[0]!==80||raw[1]!==75)throw Error('Plantilla de Dirección General no disponible.');
  model.bytes=raw;
 }
 const bytes=model.bytes;
 return bytes
}
const docTypes=[["CON","Contrato","contratos?"],["CST","Constancia","constancias?"],["CER","Certificado","certificados?|certificacion"],["CIR","Circular","circulares|circular"],["MEM","Memorándum","memorandum|memorando|memo"],["ACT","Acta","actas?"],["INF","Informe","informes?|reporte"],["COM","Comunicado","comunicados?"],["SOL","Solicitud","solicitudes|solicitud"],["RES","Resolución","resoluciones|resolucion"],["NOM","Nombramiento","nombramientos?"],["AUT","Autorización","autorizaciones|autorizacion"],["BEC","Beca","becas?|becarios?|becarias?"],["OF","Oficio","oficios?"]]
function classify(subject){
 const clean=subject.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 let pos=Infinity,chosen='OF'
 for(const [key,,pattern] of docTypes){
 const i=clean.search(new RegExp('\\b(?:'+pattern+')\\b'))
 if(i>=0&&i<pos){pos=i;chosen=key}
 }
 return chosen
}
function officialNumber(seals,date,code){
 const year=date.slice(0,4)
 if(!/^\d{4}$/.test(year))return ''
 let last=0
 for(const item of seals){
 const match=/^(?:AVS-CHH|AVASA-DG-[A-Z]{2,3})-(\d{4})-(\d{4,8})$/.exec(item.folio||'')
 if(match&&match[1]===year)last=Math.max(last,Number(match[2]))
 }
 if(last>=99999999)throw Error('Se agotaron los folios del año.')
 return 'AVASA-DG-'+code+'-'+year+'-'+String(last+1).padStart(6,'0')
}
window.issueAVDocument=async function({asunto,destinatario,cuerpo,download=false,emitirBeca}){
 check();
 if(busy)throw Error('Hay una emisión en proceso. Intenta de nuevo.');
 busy=true;
 try{
 const current=await call(api,{op:'read'}),catalog=current.contenido,date=dateNow()
 let folio=officialNumber(catalog.seals,date,emitirBeca?'BEC':classify(asunto))
 // Leona Vicario still requires the original seal format.
 if(emitirBeca&&/Leona Vicario/i.test(asunto))folio=folio.replace('AVASA-DG-BEC-', 'AVS-CHH-')
 const stamp='AVS'+date.slice(0,4)+'CHH'+Array.from(crypto.getRandomValues(new Uint8Array(128)),v=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[v%36]).join('');
 const v={asunto,destinatario,cuerpo,folio,sello:stamp,fecha:new Date(date+'T12:00:00').toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'}),firma:'Dirección General · Grupo AVASA',emisor:'GRUPO AVASA',cierre:'Documento de control interno sin firma autógrafa.'}
 const raw=makeWord(await templateBytes(),v),pdf=await createLetterPDF(raw,v)
 if(pdf.length>3145728)throw Error('El PDF supera 3 MB.')
 const record={area:'grupo',date,folio,id:await hash(stamp),word:await hash(sealWord(raw,v)),pdf:await hash(pdf),issued:new Date().toISOString()}
 const next={...catalog,seals:[...catalog.seals,record]}
 const updated=emitirBeca?await emitirBeca(new Blob([pdf],{type:'application/pdf'}),record,current.revision):await call(api,{op:'save',revision:current.revision,data:next})
 if(emitirBeca){try{await load()}catch{}}else if(base===current.revision){base=updated.revision;data=next;if(!draft)nextFolio()}
 const blob=new Blob([pdf],{type:'application/pdf'})
 try{await archive('put',record.id,blob)}catch{}
 if(download){const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=folio+'.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)}
 return blob
 }finally{busy=false}
}
function nextFolio(){
 const type=$('docType'),code=hiring?'CON':type.value||classify($('subject').value)
 type.disabled=hiring
 if(hiring)type.value='CON'
 $('docHint').textContent=docTypes.find(x=>x[0]===code)[1]+' · '+code+' · Dirección General'
 $('folio').value=officialNumber(data.seals,$('date').value,code)
}
$('subject').addEventListener('input',nextFolio)
$('docType').onchange=()=>{clearDraft();nextFolio()}
$('date').onchange=nextFolio;
function render(){
 renderCMS();
 if(!draft)nextFolio();
 const s=data.seals,p=data.pdfs;$('stats').replaceChildren();for(let [label,n] of [['PDF en catálogo',p.length],['Sellos vigentes',s.filter(x=>!x.revoked).length],['Revocados',s.filter(x=>x.revoked).length],['Emisiones totales',s.length]]){let m=el('div',label);m.className='metric';m.prepend(el('b',n));$('stats').append(m)}
 $('counts').replaceChildren();for(let a in names)$('counts').append(el('p',names[a]+' · '+p.filter(x=>x.area===a).length+' PDF · '+s.filter(x=>x.area===a).length+' emisiones'));
 $('list').replaceChildren();for(let x of [...p].reverse()){let row=el('div','');row.className='item';row.append(el('b',x.title),el('p',names[x.area]+' · '+(x.date||'Ficha inicial')));let a=el('a','Ver PDF');a.href=x.url;a.target='_blank';a.rel='noopener';row.append(a);if(x.date&&!demo){let b=el('button','Retirar del catálogo');b.className='danger';b.onclick=guard(async()=>{if(confirm('Se quitará del listado. El enlace directo seguirá siendo público. ¿Continuar?'))await save({...data,pdfs:data.pdfs.filter(i=>i.url!==x.url)},'Retirar PDF del catálogo')});row.append(b)}$('list').append(row)}
 records();syncHistory()
}
// Private copies stay in the local browser. The public registry contains fingerprints only.
function archive(operation,id,blob){
 check();
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('avasa-historial',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('pdf');
  req.onerror=()=>reject(Error('No se pudo abrir el archivo local.'));
  req.onblocked=()=>reject(Error('Cierra las demás pestañas de administración e inténtalo otra vez.'));
  req.onsuccess=()=>{
   const db=req.result;
   const tx=db.transaction('pdf',['put','delete'].includes(operation)?'readwrite':'readonly');
   const table=tx.objectStore('pdf');
   const action=operation==='keys'?table.getAllKeys():operation==='get'?table.get(id):operation==='put'?table.put(blob,id):table.delete(id);
   tx.oncomplete=()=>{db.close();resolve(action.result)};
   tx.onabort=()=>{db.close();reject(Error('No se pudo actualizar el archivo local. Comprueba el espacio del navegador.'))}
  }
 })
}
let copies=new Set(),version=0;
async function syncHistory(){
 const run=++version;
 if(demo){$('archiveTools').hidden=true;$('historyList').replaceChildren();$('totalHistory').textContent='Inicia sesión como administrador para consultar el historial de emisiones.';return}
 $('archiveTools').hidden=false;
 try{let ids=await archive('keys');if(run!==version)return;copies=new Set(ids);$('storageError').hidden=true}
 catch{copies.clear();$('storageError').hidden=false}
 showHistory()
}
function showHistory(){
 if(demo||!key)return;
 const query=normalize($('folioQuery').value),status=$('filterStatus').value;
 const items=data.seals.filter(s=>(!query||normalize(s.folio||'').includes(query))&&(!status||status===(s.revoked?'revoked':'active'))).reverse();
 $('totalHistory').textContent=items.length+' de '+data.seals.length+' emisiones';
 const root=$('historyList');root.replaceChildren();
 if(!items.length)root.append(el('p',data.seals.length?'No hay coincidencias. Prueba con los últimos dígitos del folio.':'Todavía no hay emisiones. Aquí aparecerán los documentos que registres con la cuenta de AVASA.'));
 for(const item of items){
  const row=el('article','');row.className='item';
  const date=new Date(item.issued);
  const when=Number.isNaN(date.getTime())?item.date:date.toLocaleString('es-MX',{timeZone:'America/Ciudad_Juarez',dateStyle:'medium',timeStyle:'short'});
  row.append(el('b',item.folio||'Sin folio · '+item.id.slice(0,12)),el('div',names[item.area]+' · '+(item.revoked?'Revocado':'Vigente')),el('small','Emisión en Ciudad Juárez · '+when+' · Fecha del documento '+item.date));
  const tools=el('div','');tools.className='row';row.append(tools);root.append(row);
  if(!item.pdf){tools.append(el('small','Se registró únicamente el Word.'));continue}
  if(!copies.has(item.id)){tools.append(el('small','Sin copia en este navegador. Importa el PDF original para recuperarlo.'));continue}
  const download=el('button',item.revoked?'Descargar copia revocada':'Descargar PDF');
  download.onclick=guard(async()=>{
   const file=await archive('get',item.id);
   if(!file||await hash(await file.arrayBuffer())!==item.pdf)throw Error('La copia falta o no coincide con el registro. Vuelve a importar el original.');
   const a=el('a','');a.href=URL.createObjectURL(file);a.download=(item.folio||item.id.slice(0,12))+(item.revoked?'-REVOCADO':'')+'.pdf';
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
   note(item.revoked?'Copia histórica. El sello sigue revocado.':'Copia original verificada. Se conserva el sello de la emisión.',''+(item.revoked?'warn':''))
  });
  const remove=el('button','Quitar copia local');remove.className='danger';
  remove.onclick=guard(async()=>{if(confirm('¿Quitar la copia de este navegador? El registro y el sello se conservarán. Necesitarás el PDF original para restaurarla.')){await archive('delete',item.id);await syncHistory()}});
  tools.append(download,remove)
 }
}
$('folioQuery').oninput=showHistory;
$('filterStatus').onchange=showHistory;
$('reloadHistory').onclick=guard(load);
$('restore').onchange=guard(async()=>{
 check();const files=Array.from($('restore').files);$('restore').value='';let restored=0;
 if(!files.length)return;
 await load();
 for(const f of files){
  const digest=await hash(await f.arrayBuffer());
  const s=data.seals.find(x=>x.pdf===digest);
  if(!s)continue;
  await archive('put',s.id,new Blob([f],{type:'application/pdf'}));restored++
 }
 await syncHistory();
 note(restored+' de '+files.length+' copias verificadas y guardadas. '+(files.length===restored?'':'Los archivos sin coincidencia se omitieron.'),files.length===restored?'':'warn')
});

async function records(){
 let q=normalize($('lookup').value),h=q?await hash(q):'';if(q!==normalize($('lookup').value))return;
 let list=data.seals.filter(x=>!q||x.id===h).reverse();$('records').replaceChildren();
 if(!list.length)$('records').append(el('p',q?'Sin coincidencias.':'Aún no hay sellos registrados.'));
 for(let x of list){let r=el('div','');r.className='item';r.append(el('b',(x.folio?x.folio+' · ':'')+names[x.area]+' · '+x.date+' · '+(x.revoked?'Revocado':'Vigente')),el('small','Referencia interna '+x.id.slice(0,12)+' · '+(x.pdf?'Word y PDF':'Word')));if(!x.revoked&&!demo&&q){let b=el('button','Revocar sello');b.className='danger';b.onclick=guard(async()=>{if(confirm('El documento dejará de figurar como vigente. ¿Revocar este sello definitivamente?'))await save({...data,seals:data.seals.map(y=>y.id===x.id?{...y,revoked:new Date().toISOString()}:y)},'Revocar sello AVASA')});r.append(el('br',''),b)}$('records').append(r)}
}
$('lookup').oninput=records;
async function pdfBytes(f){if(!f||f.size>10000000||f.size<12)throw Error('Selecciona un PDF de hasta 10 MB.');let b=new Uint8Array(await f.arrayBuffer());if(!fflate.strFromU8(b.slice(0,5)).startsWith('%PDF-')||!new TextDecoder().decode(b.slice(-2048)).includes('%%EOF'))throw Error('El archivo no parece un PDF válido.');return b}
$('upload').onsubmit=guard(async()=>{check();let area=$('dest').value,title=$('title').value.trim(),bytes=await pdfBytes($('pdf').files[0]),digest=await hash(bytes);if(!title||data.pdfs.some(x=>x.area===area&&(x.digest===digest||x.title.toLowerCase()===title.toLowerCase())))throw Error('Usa un título y un archivo nuevos para este destino.');let path='publicaciones/'+area+'/'+digest+'.pdf';if(!confirm('¿Publicar «'+title+'» en '+names[area]+' para cualquier visitante?'))return;await save({...data,pdfs:[...data.pdfs,{area,title,date:dateNow(),url:'/'+path,digest}]},'Publicar PDF de '+names[area],{path,bytes});$('upload').reset()});
templates=[{name:'Direccion_General.docx'}];
let wordURL='',pdfURL='',pdfCopy=null;
function clearDraft(){pdfCopy=null;if(pdfURL)URL.revokeObjectURL(pdfURL);pdfURL='';if(wordURL)URL.revokeObjectURL(wordURL);wordURL='';$('get').removeAttribute('href'); $('getPDF').hidden=true;draft=null;$('ready').hidden=true;$('issue').reset()}
$('letter').oninput=clearDraft;
const isDG=t=>/direcciongeneral/.test(t.name.normalize('NFD').toLowerCase().replace(/[^a-z]/g,''));
let hiring=false,recipient=null;
$('sendContract').onclick=guard(async()=>{
 check()
 if(!hiring||!recipient||!pdfCopy||!draft?.pdf)throw Error('Vuelve a generar el contrato.')
 if(!confirm('¿Registrar el sello y compartir el contrato '+draft.folio+' con '+recipient.nombre+' · '+recipient.numero+' en AVASA Digital? Revisa que los datos y las condiciones estén correctos.'))return
 const form=new FormData()
 form.append('persona',recipient.empleado)
 form.append('folio',draft.folio)
 form.append('pdf',pdfCopy,draft.folio+'.pdf')
 await register(true)
 const response=await fetch(api.replace('avasa-web','avasa-contratos'),{method:'POST',body:form,headers:{Authorization:'Bearer '+key},cache:'no-store'})
 if(!response.ok)throw Error((await response.json()).error||'No se compartió el contrato. Revisa tu sesión.')
 $('sendContract').hidden=true
 $('autoInfo').textContent='Contrato disponible para firma en la cuenta de '+recipient.nombre+'.'
 note('Contrato compartido en AVASA Digital.')
});
window.addEventListener('avasa-contract',({detail:x})=>{
 if(!key||demo||busy)return;
 if(($('body').value||draft)&&!confirm('¿Reemplazar el documento actual por el borrador del contrato?'))return;
 clearDraft();hiring=true;recipient=x;
 $('date').value=dateNow();nextFolio();
 $('area').value=/desarrollos/i.test(x.empresa)?'desarrollos':'grupo';
 const dg=templates.findIndex(isDG);
 $('template').value=dg<0?'':String(dg);
 $('subject').value='Contrato individual de trabajo';
 $('recipient').value=x.nombre+' · '+x.numero;
 $('closing').value='';
 $('signer').value='Dirección General';
 $('body').value=[
 'Comparecen '+x.empresa+' [razón social, RFC y domicilio], representada por [nombre y facultades], en adelante la parte empleadora, y '+x.nombre+', en adelante la persona trabajadora, con CURP '+(x.curp||'[CURP]')+', [RFC, domicilio, nacionalidad, edad, sexo y estado civil]. Ambas partes acuerdan las siguientes condiciones de trabajo.',
 '1. La relación inicia el '+x.inicio.split('-').reverse().join('/')+' bajo la modalidad de [tipo, duración y condiciones aplicables].',
 '2. La persona trabajadora ocupará el puesto de '+x.cargo+' en '+x.departamento+' y realizará [funciones específicas] en [lugar de trabajo].',
 '3. La jornada será de [horas, días, horario y pausas], con descanso en [días].',
 '4. La parte empleadora pagará un salario de [importe y periodo en MXN] mediante [forma, día y lugar de pago].',
 '5. Las partes acuerdan [vacaciones, prima vacacional, aguinaldo y demás prestaciones]. La capacitación se impartirá conforme a [planes y programas aplicables].',
 '6. La persona trabajadora designa como beneficiarios para los efectos legales correspondientes a [nombres, parentesco y porcentajes].',
 '7. Otras condiciones acordadas: [especificar o indicar ninguna].',
 'Las partes firman por duplicado y cada una recibe un ejemplar.',
 'Por la parte empleadora: _________________________',
 'Persona trabajadora: ___________________________'
 ].join('\n');
 location.hash='editor';
 $('contractHelp').hidden=false;$('cancelContract').hidden=false;
 $('contractHelp').textContent='Borrador para revisión. Verifica emisor, representante y condiciones. Sustituye los campos entre corchetes antes de generar. '+'Se usará la plantilla de Dirección General.';
});
$('cancelContract').onclick=()=>{if(confirm('¿Descartar el borrador y volver al editor normal?')){clearDraft();hiring=false;recipient=null;$('letter').reset();$('date').value=dateNow();nextFolio();$('contractHelp').hidden=true;$('cancelContract').hidden=true}};

$('letter').onsubmit=guard(async()=>{
 clearDraft();const area=$('area').value,date=$('date').value,sel=$('template').value;
 if(hiring){
 if(!sel||!isDG(templates[Number(sel)]))throw Error('Selecciona el membrete de Dirección General. El nombre del archivo debe incluir Dirección General.');
 if(/\[[^\]]*\]/.test($('body').value))throw Error('Completa los datos del contrato entre corchetes.');
 }
 nextFolio();const folio=$('folio').value;
 if(!folio||folio.split('-')[3]!==date.slice(0,4))throw Error('El año del folio debe coincidir con la fecha.');
 if(data.seals.some(s=>s.folio===folio))throw Error('Folio registrado. Elige otro consecutivo.');
 const stamp='AVS'+date.slice(0,4)+'CHH'+Array.from(crypto.getRandomValues(new Uint8Array(128)),v=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[v%36]).join('');
 const values={fecha:new Date(date+'T12:00:00').toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'}),sello:stamp,folio,cierre:$('closing').value.trim(),emisor:names[area].toUpperCase()};
 for(const [k,id] of Object.entries({asunto:'subject',destinatario:'recipient',cuerpo:'body',firma:'signer'})){values[k]=$(id).value.trim();if(!values[k])throw Error('Completa todos los campos.')}
 const bytes=await templateBytes();
 const rawWord=makeWord(bytes,values),output=sealWord(rawWord,values);
 const info={area,date,folio,stamp,id:await hash(normalize(stamp)),word:await hash(output)};
 let pdf;
 try{pdf=await createLetterPDF(rawWord,values);info.pdf=await hash(pdf)}
 catch(err){note('Se generó el Word. No se pudo crear el PDF con QR. Revisa el membrete y los caracteres especiales del texto.','warn')}
 $('manual').hidden=!!pdf;$('issue').hidden=!!pdf||demo;
 $('autoInfo').textContent=demo?'Modo de prueba. Las descargas no registran sellos. Inicia sesión para emitir documentos verificables.':'Al descargar Word o PDF se registrará el sello automáticamente.';
 if(pdf){
  pdfCopy=new Blob([pdf],{type:'application/pdf'});pdfURL=URL.createObjectURL(pdfCopy);
  $('getPDF').textContent=demo?'Descargar PDF de prueba sin registrar':'Descargar PDF con QR';
  $('getPDF').hidden=false
 }
 draft=info;
 $('sendContract').hidden=!hiring||!pdf||demo;
 if(hiring)$('sendContract').textContent='Enviar a firma · '+recipient.nombre+' · '+recipient.numero;
 wordURL=URL.createObjectURL(new Blob([output],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));$('get').download=folio+'.docx';$('proof').textContent=stamp+' · Sin registrar';$('ready').hidden=false;$('ready').scrollIntoView({block:'center'})
});
async function register(auto){
 check();
 const current=draft;
 if(!current)throw Error('Genera un documento nuevo.');
 // Reload before writing, including after a lost response to a previous attempt.
 await load();
 const {stamp,...record}=current;
 const existing=data.seals.find(s=>s.id===record.id);
 if(existing){
  if(existing.revoked){
   $('proof').textContent=stamp+' · Revocado';
   throw Error('El sello está revocado. Genera otro documento con un folio nuevo.')
  }
  if(existing.word!==record.word||existing.folio!==record.folio||(auto&&existing.pdf!==record.pdf))throw Error('El sello ya pertenece a otro archivo.');
 }else{
  if(data.seals.some(s=>s.folio===record.folio))throw Error('Este folio ya se registró. Genera un documento con otro folio.');
  const x={...record,issued:new Date().toISOString()};
  if(!auto&&$('final').files[0])x.pdf=await hash(await pdfBytes($('final').files[0]));
  if(x.pdf&&data.seals.some(s=>s.pdf===x.pdf))throw Error('Este PDF ya tiene otro sello.');
  if(!auto&&!confirm('¿Registrar el sello de '+names[x.area]+' para verificación pública?'))return;
  await save({...data,seals:[...data.seals,x]},'Registrar sello AVASA')
 }
 const issued=data.seals.find(s=>s.id===record.id);
 const localFile=auto?pdfCopy:$('final').files[0];
 let archived=false;
 if(localFile&&issued?.pdf){
  try{
   if(await hash(await localFile.arrayBuffer())===issued.pdf){
    await archive('put',record.id,new Blob([localFile],{type:'application/pdf'}));
    archived=true;await syncHistory()
   }
  }catch{archived=false}
 }
 $('proof').textContent=stamp+' · Registrado';
 $('issue').hidden=true;
 $('autoInfo').textContent=auto?'Sello registrado para el folio '+record.folio+'. Puedes descargar otra copia sin duplicar el registro.':'Sello registrado para el folio '+record.folio+'.';
 $('getPDF').textContent='Descargar PDF de nuevo';
 if(issued?.pdf){
  if(archived)$('autoInfo').textContent+=' Copia guardada en Historial.';
  else{$('autoInfo').textContent+=' No se pudo guardar la copia local. Conserva el archivo descargado.';note($('autoInfo').textContent,'warn')}
 }
 nextFolio()
}
$('issue').onsubmit=guard(()=>register(false));
$('get').onclick=guard(async()=>{
 if(!draft||!wordURL)throw Error('Genera el documento antes de descargar.');
 if(!demo)await register(true);
 const link=document.createElement('a');link.href=wordURL;link.download=draft.folio+'.docx';link.click()
});
$('getPDF').onclick=guard(async()=>{
 if(!draft?.pdf||!pdfURL)throw Error('Genera el documento antes de descargar.');
 if(!demo){
  note('Comprobando y registrando el sello…');
  try{await register(true)}
  catch(err){throw Error('Descarga detenida. '+err.message+' No se pudo confirmar un sello vigente.')}
  if(!$('msg').classList.contains('warn'))note('Sello registrado. Si la descarga no comienza, pulsa Descargar PDF de nuevo.')
 }
 const link=document.createElement('a');
 link.href=pdfURL;link.download=draft.folio+'.pdf';
 document.body.append(link);link.click();link.remove()
});
})();


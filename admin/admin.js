'use strict';
(()=>{
if(self!==top)return;
const $=id=>document.getElementById(id),api='https://api.github.com/repos/grupoavasa/grupoavasa',file='registro/datos.json',names={grupo:'Grupo AVASA',desarrollos:'AVASA Desarrollos Inmobiliarios'},enc=new TextEncoder();
let key='',data,base,tree,busy=false,draft,templates=[],demo=false;
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join(''),hash=b=>crypto.subtle.digest('SHA-256',typeof b==='string'?enc.encode(b):b).then(hex),normalize=s=>s.toUpperCase().replace(/[-\s]/g,'');
function note(s='',type=''){ $('msg').className=s?'notice '+type:'';$('msg').textContent=s }
function el(t,s){let n=document.createElement(t);n.textContent=s;return n}
function guard(fn){return async e=>{e?.preventDefault();if(busy)return;busy=true;note('Procesando…');let b=e?.submitter||e?.currentTarget;const locked=e?.target?.matches?.('#letter,#issue')?[...document.querySelectorAll('#editor input,#editor textarea,#editor select,#editor button')]:[];
 locked.forEach(item=>item.disabled=true);if(b?.tagName==='BUTTON')b.disabled=true;try{await fn(e);if($('msg').textContent==='Procesando…')note()}catch(x){note(x.message,'error')}finally{busy=false;locked.forEach(item=>item.disabled=false);if(b)b.disabled=false}}}
function dateNow(){let parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Ciudad_Juarez',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-')}
$('date').value=dateNow();
async function request(path,body,method,raw=false){
 const url=path==='/user'?'https://api.github.com/user':api+path;
 const r=await fetch(url,{method:method||(body?'POST':'GET'),cache:'no-store',redirect:'error',credentials:'omit',headers:{Authorization:'Bearer '+key,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 if(!r.ok)throw Error([409,422].includes(r.status)?'No se guardaron los cambios. Actualiza el resumen antes de volver a intentar.':'GitHub respondió '+r.status+'. Revisa el acceso al repositorio y los permisos de contenido.');const v=await r.json();return raw&&v.encoding==='base64'?JSON.parse(fflate.strFromU8(Uint8Array.from(atob(v.content),c=>c.charCodeAt(0)))):v
}
async function load(){
 if(demo){const r=await fetch('/'+file,{cache:'no-store'});data=await r.json()}
 else{const c=await request('/commits/main');let fresh=await request('/contents/'+file+'?ref='+c.sha,null,'GET',true);data=fresh;base=c.sha;tree=c.commit.tree.sha}
 render()
}
function check(){if(!key||demo)throw Error('Conecta GitHub para guardar cambios. La prueba no publica datos.')}
async function save(next,message,pdf){
 check();const prev=base;if((await request('/commits/main')).sha!==prev)throw Error('El sitio cambió. Actualiza los datos del resumen antes de continuar.');
 let list=[{path:file,mode:'100644',type:'blob',content:JSON.stringify(next)}];
 if(pdf){let bin='';for(let i=0;i<pdf.bytes.length;i+=16384)bin+=String.fromCharCode(...pdf.bytes.subarray(i,i+16384));
 const blob=await request('/git/blobs',{content:btoa(bin),encoding:'base64'});list.push({path:pdf.path,sha:blob.sha,mode:'100644',type:'blob'})}
 let t=await request('/git/trees',{base_tree:tree,tree:list}),c=await request('/git/commits',{message,tree:t.sha,parents:[prev]});
 await request('/git/refs/heads/main',{sha:c.sha,force:false},'PATCH');base=c.sha;tree=t.sha;data=next;render();note('Cambios guardados en GitHub. El sitio puede tardar unos minutos en actualizarse.')
}
function tab(){const id=['editor','archivos','sellos','resumen'].includes(location.hash.slice(1))?location.hash.slice(1):'resumen';for(const a of document.querySelectorAll('.tabs a')){let active=a.hash==='#'+id;$(a.hash.slice(1)).hidden=!active;if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}window.scrollTo(0,0)}
window.onhashchange=tab;
async function enter(){await load();$('login').hidden=true;$('work').hidden=false;$('exit').hidden=false;$('mode').textContent=demo?'Prueba local · No puedes publicar ni registrar sellos.':'Cuenta conectada · grupoavasa';tab()}
$('auth').onsubmit=guard(async()=>{key=$('secret').value.trim();$('secret').value='';demo=false;try{if(!key.startsWith('github_pat_'))throw Error('Utiliza un token específico de GitHub.');let user=await request('/user');if(String(user.id)!=='373355903')throw Error('Se requiere la cuenta de Grupo AVASA.');await enter()}catch(e){key='';throw e}});
$('exit').onclick=()=>{key='';location.reload()};$('demo').onclick=guard(async()=>{demo=true;key='';$('secret').value='';await enter()});$('refresh').onclick=guard(load);
function nextFolio(){
 const prefix='AVS-CHH-'+$('date').value.slice(0,4)+'-';
 const n=data.seals.reduce((v,x)=>x.folio?.startsWith(prefix)?Math.max(v,Number(x.folio.slice(prefix.length))):v,0);
 $('folio').value=prefix+String(n+1).padStart(4,'0')
}
$('date').onchange=nextFolio;
function render(){
 if(!draft)nextFolio();
 const s=data.seals,p=data.pdfs;$('stats').replaceChildren();for(let [label,n] of [['PDF en catálogo',p.length],['Sellos vigentes',s.filter(x=>!x.revoked).length],['Revocados',s.filter(x=>x.revoked).length],['Emisiones totales',s.length]]){let m=el('div',label);m.className='metric';m.prepend(el('b',n));$('stats').append(m)}
 $('counts').replaceChildren();for(let a in names)$('counts').append(el('p',names[a]+' · '+p.filter(x=>x.area===a).length+' PDF · '+s.filter(x=>x.area===a).length+' emisiones'));
 $('list').replaceChildren();for(let x of [...p].reverse()){let row=el('div','');row.className='item';row.append(el('b',x.title),el('p',names[x.area]+' · '+(x.date||'Ficha inicial')));let a=el('a','Ver PDF');a.href=x.url;a.target='_blank';a.rel='noopener';row.append(a);if(x.date&&!demo){let b=el('button','Retirar del catálogo');b.className='danger';b.onclick=guard(async()=>{if(confirm('Se quitará del listado. El enlace directo y el historial seguirán siendo públicos. ¿Continuar?'))await save({...data,pdfs:data.pdfs.filter(i=>i.url!==x.url)},'Retirar PDF del catálogo')});row.append(b)}$('list').append(row)}
 records()
}
async function records(){
 let q=normalize($('lookup').value),h=q?await hash(q):'';if(q!==normalize($('lookup').value))return;
 let list=data.seals.filter(x=>!q||x.id===h).reverse();$('records').replaceChildren();
 if(!list.length)$('records').append(el('p',q?'Sin coincidencias.':'Aún no hay sellos registrados.'));
 for(let x of list){let r=el('div','');r.className='item';r.append(el('b',(x.folio?x.folio+' · ':'')+names[x.area]+' · '+x.date+' · '+(x.revoked?'Revocado':'Vigente')),el('small','Referencia interna '+x.id.slice(0,12)+' · '+(x.pdf?'Word y PDF':'Word')));if(!x.revoked&&!demo&&q){let b=el('button','Revocar sello');b.className='danger';b.onclick=guard(async()=>{if(confirm('El documento dejará de figurar como vigente. ¿Revocar este sello definitivamente?'))await save({...data,seals:data.seals.map(y=>y.id===x.id?{...y,revoked:new Date().toISOString()}:y)},'Revocar sello AVASA')});r.append(el('br',''),b)}$('records').append(r)}
}
$('lookup').oninput=records;
async function pdfBytes(f){if(!f||f.size>10000000||f.size<12)throw Error('Selecciona un PDF de hasta 10 MB.');let b=new Uint8Array(await f.arrayBuffer());if(!fflate.strFromU8(b.slice(0,5)).startsWith('%PDF-')||!new TextDecoder().decode(b.slice(-2048)).includes('%%EOF'))throw Error('El archivo no parece un PDF válido.');return b}
$('upload').onsubmit=guard(async()=>{check();let area=$('dest').value,title=$('title').value.trim(),bytes=await pdfBytes($('pdf').files[0]),digest=await hash(bytes);if(!title||data.pdfs.some(x=>x.area===area&&(x.digest===digest||x.title.toLowerCase()===title.toLowerCase())))throw Error('Usa un título y un archivo nuevos para este destino.');let path='publicaciones/'+area+'/'+digest+'.pdf';if(!confirm('¿Publicar «'+title+'» en '+names[area]+' para cualquier visitante?'))return;await save({...data,pdfs:[...data.pdfs,{area,title,date:dateNow(),url:'/'+path,digest}]},'Publicar PDF de '+names[area],{path,bytes});$('upload').reset()});
function local(mode,files){return new Promise((resolve,reject)=>{let o=indexedDB.open('avasa-modelos',1);o.onupgradeneeded=()=>o.result.createObjectStore('docx',{keyPath:'name'});o.onerror=()=>reject(Error('Almacenamiento local no disponible.'));o.onsuccess=()=>{let db=o.result,t=db.transaction('docx','readwrite'),s=t.objectStore('docx');if(mode==='clear')s.clear();if(files)for(let f of files)s.put(f);let r=s.getAll();t.oncomplete=()=>{templates=r.result;let sel=$('template');sel.length=1;templates.forEach((f,i)=>sel.add(new Option(f.name.replace(/^AVASA_\d+_|_SinFecha|\.docx$/gi,'').replaceAll('_',' '),String(i))));db.close();resolve()};t.onabort=()=>reject(Error('No se pudieron guardar los membretes.'))}})}
local().catch(()=>note('Permite el almacenamiento local para importar los membretes.','warn'));
$('templates').onchange=guard(async()=>{let arr=[];let size=0;for(let f of $('templates').files){if(f.size>40000000)throw Error('Máximo 40 MB por archivo.');let b=new Uint8Array(await f.arrayBuffer());if(/\.pdf$/i.test(f.name)){arr.push({name:'Comunicación Social · Mensaje Informativo 2026.docx',bytes:await referenceTemplate(b)})}else if(/\.zip$/i.test(f.name)){const z=fflate.unzipSync(b,{filter:e=>{if(!/\.docx$/i.test(e.name)||e.name.includes('__MACOSX'))return false;size+=e.originalSize;if(size>65000000)throw Error('El ZIP descomprimido excede 65 MB.');return true}});for(let k in z)arr.push({name:k.split('/').pop(),bytes:z[k]})}else if(/\.docx$/i.test(f.name))arr.push({name:f.name,bytes:b})}
 if(!arr.length)throw Error('No se encontraron membretes compatibles.');await local('add',arr);if(arr.length===1)$('template').value=String(templates.findIndex(t=>t.name===arr[0].name));$('templates').value='';note(arr.length+' membretes importados en este navegador. Selecciona uno en Membrete.')});
$('forget').onclick=guard(async()=>{if(confirm('¿Borrar las copias locales de los membretes importados?')){await local('clear');clearDraft()}});
function clearDraft(){for(const a of [$('get'),$('getPDF')]){if(a.href)URL.revokeObjectURL(a.href);a.removeAttribute('href')} $('getPDF').hidden=true;draft=null;$('ready').hidden=true;$('issue').reset()}
$('letter').oninput=clearDraft;
$('letter').onsubmit=guard(async()=>{
 clearDraft();const area=$('area').value,date=$('date').value,sel=$('template').value;
 const folio=$('folio').value;
 if(!folio.startsWith('AVS-CHH-'+date.slice(0,4)+'-'))throw Error('El año del folio debe coincidir con la fecha.');
 if(data.seals.some(s=>s.folio===folio))throw Error('Folio registrado. Elige otro consecutivo.');
 const stamp='AVS'+date.slice(0,4)+'CHH'+Array.from(crypto.getRandomValues(new Uint8Array(128)),v=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[v%36]).join('');
 const values={fecha:new Date(date+'T12:00:00').toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'}),sello:stamp,folio,cierre:$('closing').value.trim(),emisor:names[area].toUpperCase()};
 for(const [k,id] of Object.entries({asunto:'subject',destinatario:'recipient',cuerpo:'body',firma:'signer'})){values[k]=$(id).value.trim();if(!values[k])throw Error('Completa todos los campos.')}
 if(!sel)throw Error('Primero importa un membrete y selecciona un membrete.');const bytes=templates[Number(sel)].bytes;
 const output=makeWord(bytes,values);
 const info={area,date,folio,stamp,id:await hash(normalize(stamp)),word:await hash(output)};
 let pdf;
 try{pdf=await createLetterPDF(output,values);info.pdf=await hash(pdf)}
 catch(err){note('Se generó el Word. No se pudo crear el PDF con QR. Revisa el membrete y los caracteres especiales del texto.','warn')}
 $('autoInfo').hidden=!pdf;$('manual').hidden=!!pdf;
 if(pdf){$('getPDF').href=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));$('getPDF').download=folio+'.pdf';$('getPDF').hidden=false}
 draft=info;
 $('get').href=URL.createObjectURL(new Blob([output],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));$('get').download=folio+'.docx';$('proof').textContent=stamp+' · Sin registrar';$('ready').hidden=false;$('ready').scrollIntoView({block:'center'})
});
$('issue').onsubmit=guard(async()=>{check();if(!draft||data.seals.some(x=>x.id===draft.id))throw Error('Genera un documento nuevo.');if(data.seals.some(s=>s.folio===draft.folio))throw Error('Este folio ya se registró. Genera un documento con otro folio.');const {stamp,...record}=draft;const x={...record,issued:new Date().toISOString()};let pdf=$('final').files[0];if(pdf&&!x.pdf){x.pdf=await hash(await pdfBytes(pdf));if(data.seals.some(s=>s.pdf===x.pdf))throw Error('Este PDF ya tiene otro sello.')}if(!confirm('¿Registrar el sello de '+names[x.area]+' para verificación pública?'))return;await save({...data,seals:[...data.seals,x]},'Registrar sello AVASA');$('proof').textContent=stamp+' · Registrado';$('issue').hidden=true;nextFolio()});
$('letter').addEventListener('submit',()=>{$('issue').hidden=false});
})();

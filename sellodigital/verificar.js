'use strict';
const code=document.querySelector('#code'),file=document.querySelector('#file'),result=document.querySelector('#result');
async function digest(x){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',x)),v=>v.toString(16).padStart(2,'0')).join('')}
function show(t,style=''){result.hidden=false;result.className='notice '+style;result.textContent=t}
let seq=0;
document.querySelector('#form').oninput=()=>{++seq;result.hidden=true};
document.querySelector('#form').onsubmit=async e=>{
 e.preventDefault();const ticket=++seq;let normalized=code.value.toUpperCase().replace(/[-\s]/g,''),f=file.files[0];
 if(!/^(?:AVASA[A-F0-9]{32}|AVS[0-9]{4}CHH[A-Z0-9]{128})$/.test(normalized))return show('Revisa el formato. Copia el sello completo, incluidas ambas líneas si está dividido.','warn');
 if(f&&f.size>50000000)return show('El archivo excede 50 MB. Solicita el original al emisor.','warn');
 show('Consultando el registro de AVASA…');
 try{
 const id=await digest(new TextEncoder().encode(normalized));
 const r=await fetch('https://api.github.com/repos/grupoavasa/grupoavasa/contents/registro/datos.json?ref=main',{cache:'no-store',credentials:'omit',headers:{Accept:'application/vnd.github.raw+json'},signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error();let data=await r.json();if(data.encoding==='base64')data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(data.content),c=>c.charCodeAt(0))));if(data.version!==1||!Array.isArray(data.seals))throw Error();
 let x=data.seals.find(s=>s.id===id);if(ticket!==seq)return;
 if(!x)return show('Sello no encontrado. Comprueba el código o consulta con el emisor.','warn');
 const info=(x.folio?'Folio '+x.folio+' · ':'')+(x.area==='grupo'?'Grupo AVASA':'AVASA Desarrollos Inmobiliarios')+' · Fecha del documento '+x.date+' · Registro '+new Date(x.issued).toLocaleDateString('es-MX',{timeZone:'America/Ciudad_Juarez'})+'. ';
 if(x.revoked)return show('Sello revocado. '+info+'Revocación registrada el '+new Date(x.revoked).toLocaleDateString('es-MX',{timeZone:'America/Ciudad_Juarez'})+'.','error');
 if(!f)return show('Código vigente. '+info+'Falta comparar el archivo para confirmar su contenido.','warn');
 const h=await digest(await f.arrayBuffer());if(ticket!==seq)return;
 if(h===x.word||h===x.pdf)return show('Archivo verificado por Grupo AVASA. Sello vigente. '+info+'El archivo coincide exactamente con el '+(h===x.word?'Word':'PDF')+' registrado.');
 if(!x.pdf&&/\.pdf$/i.test(f.name))return show('No se registró un PDF para este sello. Solicita el archivo Word original.','warn');
 show('El archivo no coincide. No se pudo confirmar que sea el original registrado.','error')
 }catch{if(ticket===seq)show('Registro no disponible en este momento. No se ha verificado el documento. Intenta de nuevo más tarde.','error')}
}
function scan(){
 const stamp=location.hash.slice(1);
 if(!/^(?:AVS[0-9]{4}CHH[A-Z0-9]{128}|AVASA(?:-[A-F0-9]{8}){4})$/.test(stamp))return;
 file.value='';code.value=stamp;history.replaceState(null,'',location.pathname);
 document.querySelector('#form').requestSubmit();
}
window.addEventListener('hashchange',scan);
scan();

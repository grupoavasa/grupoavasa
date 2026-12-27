(()=>{
const root=document.getElementById('becas'),admin=!!document.getElementById('rail')
const h=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const session=()=>sessionStorage.getItem('avasa.portal.v1')||(!admin&&sessionStorage.getItem('avasa.candidato.v1'))
const login='/digital/?servicio=becas'
let generation=0,start=0,estado='Pendiente',folio=''
const date=x=>new Date(x).toLocaleDateString('es-MX',{dateStyle:'medium',timeZone:'America/Ciudad_Juarez'})
const docs={constancia:'Constancia de estudios',curp:'CURP',ine:'INE del tutor'}
let rows=[]
async function call(op,fields={},files=null){
 const token=session()
 if(!token)throw Error('Inicia sesión en AVASA Digital.')
 const payload=JSON.stringify({...fields,op})
 const form=new FormData()
 if(files){
 form.append('datos',payload)
 for(const [k,file] of Object.entries(files)){
 if(!file?.size||file.size>5242880||await file.slice(0,5).text()!=='%PDF-')throw Error('Adjunta un PDF válido de hasta 5 MB para '+(docs[k]||k)+'.')
 form.append(k,file,k+'.pdf')
 }
 }
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-becas',{method:'POST',headers:{Authorization:'Bearer '+token,...(files?{}:{'Content-Type':'application/json'})},body:files?form:payload,cache:'no-store'})
 const data=r.ok&&op==='archivo'?await r.blob():await r.json()
 if(token!==session())throw Error('Cambió la sesión. Actualiza la página.')
 if(!r.ok)throw Error(data.error||'No se pudo completar la operación.')
 return data
}
const fileButton=(x,k,label)=>'<button type="button" data-file="'+k+'" data-ref="'+h(x.folio)+'">'+h(label)+(admin?' · Ver':' ↓')+'</button>'
const documents=x=>'<div class="bdocs">'+(x.autorizacion?Object.entries(docs).map(([k,t])=>fileButton(x,k,t)).join(' '):'<p>Expediente incompleto</p>')+(x.folio_carta?'<p><b>Carta de aceptación · '+h(x.folio_carta)+'</b></p>'+fileButton(x,'carta','Carta de aceptación')+' <a href="/sellodigital/">Verificar sello</a>':'')+'<output role="status"></output></div>'
const card=x=>'<article><span class="flag '+h(x.estado)+'">'+h(x.estado)+'</span><h3>'+h(x.nombre)+'</h3><small>'+h(x.folio)+' · '+date(x.creada)+'</small><p><b>'+h(x.nivel)+'</b> · '+h(x.escuela)+'</p><p class="reason">'+h(x.motivo)+'</p>'+documents(x)+(x.revision?'<b>Respuesta · '+date(x.revision)+'</b><p class="reason">'+h(x.respuesta)+'</p>':admin?'<form data-id="'+h(x.folio)+'"><label>Respuesta visible para el solicitante<textarea name="respuesta" maxlength="600" placeholder="Escribe un mensaje para el estudiante. Obligatorio al rechazar."></textarea></label><button value="Aprobada" '+(x.autorizacion?'':'disabled')+'>Aprobar y emitir carta</button> <button class="negative" value="Rechazada">Rechazar</button><output></output></form>':'<p>Tu solicitud está en revisión. Regresa a esta página para consultar la respuesta.</p>')+'</article>'
function student(d){
 root.innerHTML=d.row?'<h2>Mi solicitud</h2>'+card(d.row)+'<button data-refresh>Actualizar estado</button>':'<h2>Solicitar beca</h2><p>Solicitante · <b>'+h(d.nombre)+'</b></p><form id="solicitud"><label>Nombre de la escuela pública<input required name="escuela" minlength="2" maxlength="150" placeholder="Nombre de tu escuela"></label><label>Nivel educativo<input name="nivel" readonly value="Media superior"></label><label><input type="checkbox" required name="inscripcion" value="confirmada"> Confirmo que actualmente curso educación media superior en una escuela pública.</label><label>¿Cómo te ayudaría la beca a continuar tus estudios?<textarea required name="motivo" minlength="10" maxlength="1200" rows="5"></textarea></label><fieldset><legend>Documentos obligatorios</legend><p>Un PDF por documento, sin contraseña y de hasta 5 MB. Incluye ambos lados de la INE en el mismo archivo.</p>'+Object.entries(docs).map(([k,t])=>'<label>'+t+'<input type="file" name="'+k+'" accept="application/pdf,.pdf" required></label>').join('')+'</fieldset><p>Los documentos se usarán para revisar tu solicitud. Solo tú y el personal administrador podrán consultarlos. Para atención de privacidad escribe a privacidad@grupoavasa.mx.</p><label><input type="checkbox" name="autorizado" value="si" required> Cuento con autorización de mi tutor para presentar su INE y los documentos de esta solicitud.</label><label><input type="checkbox" required> Autorizo a Grupo AVASA a usar mi nombre, mis respuestas y estos documentos para evaluar mi solicitud y comunicarme el resultado en mi cuenta.</label><button>Enviar solicitud</button><output></output></form>'
}
async function load(note=''){
 const n=++generation
 if(admin&&root.hidden)return
 if(!session()){root.innerHTML=admin?'Inicia sesión como administrador.':'<a class="go" href="'+login+'">Entrar con AVASA Digital →</a>';return}
 root.textContent='Consultando solicitudes…'
 try{
 const d=await call(admin?'lista':'mia',{start,estado,folio})
 if(n!==generation)return
 if(!admin)return student(d)
 rows=d.rows
 root.innerHTML='<h2>Becas · Fundación AVASA</h2><p><b>$3,500 MXN mensuales</b> · Media superior en escuelas públicas. La inscripción fue declarada por el solicitante. Verifica que cumple los requisitos antes de aprobar.</p><p role="status">'+h(note)+'</p><form id="buscarB"><label>Estado<select name="estado">'+['Pendiente','Aprobada','Rechazada','Todas'].map(t=>'<option '+(t===estado?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Folio<input name="folio" maxlength="25" value="'+h(folio)+'"></label><button>Consultar</button></form><p>Solicitudes encontradas · '+d.count+'</p>'+d.rows.map(card).join('')+(start?'<button data-page="-20">Anterior</button>':'')+(start+20<d.count?'<button data-page="20">Siguiente</button>':'')
 }catch(e){if(n===generation)root.innerHTML='<p>'+h(e.message)+'</p><button data-refresh>Reintentar</button> '+(!admin?'<a href="'+login+'">Iniciar sesión</a>':'')}
}
root.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.file){
 const out=b.parentNode.querySelector('output'),tipo=b.dataset.file,ref=b.dataset.ref
 b.disabled=true;out.textContent='Preparando PDF…'
 try{
 const pdf=await call('archivo',{folio:ref,tipo})
 if(!b.isConnected)return
 const a=document.createElement('a');a.href=URL.createObjectURL(pdf);a.download=ref+'-'+tipo+'.pdf'
 if(admin){
 const dialog=document.createElement('dialog')
 dialog.style.cssText='width:min(94vw,920px);padding:14px;border:0;border-radius:12px'
 const close=document.createElement('button');close.textContent='Cerrar';close.onclick=()=>dialog.close()
 const frame=document.createElement('iframe');frame.title=docs[tipo]||'Carta de aceptación';frame.style.cssText='width:100%;height:70vh;display:block;border:0;margin-top:12px';frame.src=a.href
 a.textContent='Descargar PDF';a.style.marginLeft='20px'
 dialog.append(close,a,frame);root.append(dialog);dialog.showModal();out.textContent=''
 const cleanup=()=>{URL.revokeObjectURL(a.href);dialog.remove();observer.disconnect()}
 const observer=new MutationObserver(()=>{if(!dialog.isConnected)cleanup()});observer.observe(root,{childList:true});dialog.onclose=cleanup
 }else{a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);out.textContent='Descarga iniciada. Abre el PDF en tu dispositivo.'}
 }catch(err){out.textContent=err.message}finally{b.disabled=false}return}
 if(b.dataset.page){start+=Number(b.dataset.page);load()}else if(b.hasAttribute('data-refresh'))load()}
root.onsubmit=async e=>{
 e.preventDefault()
 const f=e.target,v=Object.fromEntries(new FormData(f))
 if(f.id==='buscarB'){estado=v.estado;folio=v.folio.trim().toUpperCase();start=0;return load()}
 const id=f.dataset.id,decision=e.submitter?.value,out=f.querySelector('output')
 if(id&&!['Aprobada','Rechazada'].includes(decision))return
 if(decision==='Rechazada'&&!v.respuesta.trim()){out.textContent='Indica el motivo del rechazo.';return}
 if(!confirm(id?'¿Confirmar la decisión definitiva para '+id+' como '+decision+'?':'¿Enviar tu solicitud? Después del envío ya no podrás editarla.'))return
 const n=++generation
 const lock=b=>f.querySelectorAll('button').forEach(x=>x.disabled=b)
 lock(true);out.textContent='Guardando…'
 try{
 let d
 if(decision==='Aprobada'){
 const x=rows.find(r=>r.folio===id)
 out.textContent='Generando carta de aceptación y registrando sello…'
 await window.issueAVDocument({asunto:'Carta de aceptación · Beca Fundación AVASA',destinatario:x.nombre,cuerpo:'Fundación AVASA confirma la aprobación de tu solicitud '+id+' para la beca de educación media superior en escuela pública.\nInstitución educativa: '+x.escuela+'\nEl apoyo aprobado es de $3,500.00 MXN mensuales (tres mil quinientos pesos 00/100 M.N.). Esta carta acredita la aceptación de tu solicitud y no constituye un comprobante de pago.\nConserva este documento y consulta tu cuenta de AVASA Digital para dar seguimiento a tu beca.',emitirBeca:(carta,sello,revision)=>call('resolver',{folio:id,estado:decision,respuesta:v.respuesta.trim()||'Tu beca fue aprobada. Descarga tu carta de aceptación.',sello,revision},{carta})})
 }else if(id)d=await call('resolver',{folio:id,estado:decision,respuesta:v.respuesta})
 else{
 const files={}
 for(const k in docs){files[k]=v[k];delete v[k]}
 d=await call('solicitar',{...v,acepto:true},files)
 }
 if(n!==generation)return
 if(id){start=0;await load(id+' · '+decision)}else student(d)
 }catch(err){out.textContent=err.message;lock(false)}
}
if(admin){new MutationObserver(()=>{if(document.getElementById('work').hidden){generation++;root.replaceChildren()}}).observe(document.getElementById('work'),{attributes:true,attributeFilter:['hidden']});new MutationObserver(()=>{if(root.hidden||document.getElementById('work').hidden){generation++;root.replaceChildren()}else load()}).observe(root,{attributes:true,attributeFilter:['hidden']});window.addEventListener('hashchange',()=>{if(location.hash!=='#becas'){generation++;root.replaceChildren()}});if(!root.hidden)load()}
else{if(session())load();else root.innerHTML='<h2>Mi beca</h2><a class="go" href="'+login+'">Iniciar sesión →</a><p><a href="/vacantes/perfil/?servicio=becas#registro">Crear cuenta de AVASA Digital</a></p>';window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})}
})()
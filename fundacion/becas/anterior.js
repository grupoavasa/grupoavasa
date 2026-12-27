(()=>{
const root=document.getElementById('becas'),admin=!!document.getElementById('rail')
const h=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const session=()=>sessionStorage.getItem('avasa.portal.v1')||(!admin&&sessionStorage.getItem('avasa.candidato.v1'))
const login='/digital/?servicio=becas&anterior=1'
let generation=0,start=0,estado='Pendiente',folio=''
const date=x=>new Date(x).toLocaleDateString('es-MX',{dateStyle:'medium',timeZone:'America/Ciudad_Juarez'})
const docs={constancia:'Constancia de estudios',curp:'CURP',ine:'INE del tutor'}
let rows=[]
const portal=location.pathname.startsWith('/digital/becarios')
const photoField='<label>Foto de la credencial<input name="foto" type="file" required accept="image/jpeg,image/png,image/webp"></label><small>Retrato de frente con fondo claro. JPG, PNG o WebP de hasta 5 MB.</small><label><input name="consentimiento" type="checkbox" value="si" required> Confirmo que tengo autorización para usar esta foto en la credencial.</label>'
async function photo(file){
 if(!file?.size||file.size>5242880||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Selecciona una foto JPG, PNG o WebP de hasta 5 MB.')
 const img=await createImageBitmap(file),c=document.createElement('canvas')
 c.width=360;c.height=450
 const g=c.getContext('2d'),s=Math.max(360/img.width,450/img.height)
 g.fillStyle='white';g.fillRect(0,0,360,450);g.drawImage(img,(360-img.width*s)/2,(450-img.height*s)/2,img.width*s,img.height*s);img.close()
 return new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.88))
}
function panel(x){
 if(x.estado==='Rechazada')return ''
 return '<div class="scholar" data-ref="'+h(x.folio)+'">'+(!x.foto_fecha?'<form data-photo="'+h(x.folio)+'"><h3>Completa tu expediente</h3>'+photoField+'<button>Guardar foto</button><output></output></form>':'<button type="button" data-panel>'+ (x.estado==='Aprobada'?'Credencial y pagos':'Ver fotografía')+'</button><div class="panelbody"></div>')+'</div>'
}
async function badge(x,c){
 const img=new Image();img.src='data:image/jpeg;base64,'+x.foto_jpg;await img.decode()
 c.width=1080;c.height=680
 const g=c.getContext('2d')
 function rect(color,...xy){g.fillStyle=color;g.fillRect(...xy)}
 function line(t,a,b,size,color='#07394a',w=980){g.font='bold '+size+'px Arial';g.fillStyle=color;g.fillText(t,a,b,w)}
 rect('#faf8ef',0,0,1080,680);rect('#07394a',0,0,1080,124);rect('#c6a065',0,124,1080,9)
 line('Fundación AVASA',44,81,55,'white');line('BECARIO  /  AVASA DIGITAL',660,74,26,'#f5d49a',380)
 g.drawImage(img,42,177,288,360);line(x.nombre,365,218,42,'#07394a',666)
 line(x.escuela,365,274,30,'#14645f',660);line('MEDIA SUPERIOR',365,342,23)
 line('FOLIO',365,402,21,'#855d29');line(x.folio,365,445,30,'#07394a',407)
 line('Emisión · '+date(x.emitida),365,510,25)
 const q=window.AVDoc.qr(0,'M');q.addData('https://grupoavasa.mx/digital/becarios/#'+x.codigo);q.make()
 const n=q.getModuleCount(),s=Math.floor(263/(n+8)),a=914-Math.floor(n*s/2),b=437-Math.floor(n*s/2)
 rect('white',780,303,268,268)
 for(let y=0;y<n;y++)for(let z=0;z<n;z++)if(q.isDark(y,z))rect('#000',a+z*s,b+y*s,s,s)
 rect(x.vigente?'#075b58':'#823544',0,588,1080,92)
 line(x.vigente?'Escanea el QR para consultar la vigencia':'CREDENCIAL SUSPENDIDA',42,647,30,'white')
 line('grupoavasa.mx',806,647,28,'white')
}
async function details(box){
 const folio=box.dataset.ref,target=box.querySelector('.panelbody')
 target.textContent='Consultando…'
 try{
 const {x,pagos}=await call('perfil',{folio})
 if(!target.isConnected)return
 if(!x.codigo){target.innerHTML='<img width="144" alt="Fotografía de la solicitud" src="data:image/jpeg;base64,'+h(x.foto_jpg)+'">';return}
 const months=p=>new Date(p.mes+'T12:00:00').toLocaleDateString('es-MX',{month:'long',year:'numeric'})
 const total=pagos.filter(p=>p.estado==='Pagado').reduce((t,p)=>t+p.monto,0)
 target.innerHTML='<h3>Credencial · '+(x.vigente?'Vigente':'Suspendida')+'</h3><canvas aria-label="Credencial de becario"></canvas><div class="tools">'+(x.vigente?'<button data-download disabled>Descargar PDF</button>':'')+(admin?'<button data-action="'+(x.vigente?'suspender':'reactivar')+'">'+(x.vigente?'Suspender':'Reactivar')+'</button><button data-action="renovar">Renovar QR</button>':'')+'</div><output></output><h3>Pagos mensuales</h3><p>Total registrado como pagado · <b>$'+total.toLocaleString('es-MX')+' MXN</b></p>'+(pagos.map((p,i)=>'<div class="mont"><strong>'+h(months(p))+' · $3,500 MXN</strong><br>'+h(p.estado)+' · '+h(p.fecha)+'<br>'+h(p.nota)+(admin?' <button data-edit="'+i+'">Editar</button>':'')+'</div>').join('')||'<p>Aún no hay pagos registrados.</p>')+(admin?'<form data-payment><h3>Registrar mensualidad</h3><label>Mes del apoyo<input name="mes" type="month" required></label><label>Estado<select name="estado"><option>Programado</option><option>Pagado</option><option>Cancelado</option></select></label><label>Fecha prevista o efectiva<input type="date" name="fecha" required></label><label>Nota visible para el becario<input name="nota" maxlength="180" placeholder="Sin datos bancarios"></label><p>Este registro no transfiere dinero.</p><button>Guardar mensualidad</button><output></output></form>':'')
 const out=target.querySelector('output'),form=target.querySelector('form')
 for(const b of target.querySelectorAll('[data-action]'))b.onclick=async()=>{
 if(!confirm('¿Confirmar '+b.textContent+' para '+folio+'?'+(b.dataset.action==='renovar'?' El QR anterior dejará de funcionar.':'')))return
 b.disabled=true;try{await call('gestion',{folio,accion:b.dataset.action});await details(box)}catch(e){out.textContent=e.message;b.disabled=false}}
 for(const b of target.querySelectorAll('[data-edit]'))b.onclick=()=>{const p=pagos[b.dataset.edit];for(const k of ['fecha','estado','nota'])form.elements[k].value=p[k];form.elements.mes.value=p.mes.slice(0,7);form.elements.fecha.focus()}
 if(form)form.onsubmit=async e=>{
 e.preventDefault();e.stopPropagation()
 const v=Object.fromEntries(new FormData(form)),p=pagos.find(p=>p.mes===v.mes+'-01')
 if(!confirm((p?'Actualizar '+p.estado+' a ':'Registrar ')+v.estado+' · '+v.mes+' · $3,500 MXN para '+folio+'?'))return
 const b=form.querySelector('button');b.disabled=true
 try{await call('gestion',{folio,accion:'pago',...v,version:p?.actualizado});await details(box)}catch(err){form.querySelector('output').textContent=err.message;b.disabled=false}
 }
 const c=target.querySelector('canvas');await badge(x,c)
 const dl=target.querySelector('[data-download]')
 if(dl){dl.disabled=false;dl.onclick=async()=>{try{
 const doc=await window.AVDoc.PDFDocument.create(),pic=await doc.embedPng(c.toDataURL()),page=doc.addPage([243,153])
 page.drawImage(pic,{x:0,y:0,width:243,height:153})
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'}));a.download=folio+'-credencial.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch{out.textContent='No se pudo descargar la credencial.'}}}
 }catch(e){const out=target.querySelector('output');(out||target).textContent=e.message}
}

async function call(op,fields={},files=null){
 const token=session()
 if(!token)throw Error('Inicia sesión en AVASA Digital.')
 const payload=JSON.stringify({...fields,op})
 const form=new FormData()
 if(files){
 form.append('datos',payload)
 for(const [k,file] of Object.entries(files)){
 if(k==="foto"){form.append(k,await photo(file),"foto.jpg");continue}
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
const card=x=>'<article><span class="flag '+h(x.estado)+'">'+h(x.estado)+'</span><h3>'+h(x.nombre)+'</h3><small>'+h(x.folio)+' · '+date(x.creada)+'</small><p><b>'+h(x.nivel)+'</b> · '+h(x.escuela)+'</p><p class="reason">'+h(x.motivo)+'</p>'+panel(x)+documents(x)+(x.revision?'<b>Respuesta · '+date(x.revision)+'</b><p class="reason">'+h(x.respuesta)+'</p>':admin?'<form data-id="'+h(x.folio)+'"><label>Respuesta visible para el solicitante<textarea name="respuesta" maxlength="600" placeholder="Escribe un mensaje para el estudiante. Obligatorio al rechazar."></textarea></label><button value="Aprobada" '+(x.autorizacion&&x.foto_fecha?'':'disabled')+'>Aprobar y emitir carta</button> <button class="negative" value="Rechazada">Rechazar</button><output></output></form>':'<p>Tu solicitud está en revisión. Regresa a esta página para consultar la respuesta.</p>')+'</article>'
function student(d){if(!d.row){root.innerHTML='<a href="/fundacion/becas/">Ir a la Beca Leona Vicario</a>';return}
 if(d.row?.estado==='Aprobada'){
 if(!portal){location.replace('/digital/becarios/anterior/');return}
 const x=d.row
 root.innerHTML='<h2>Hola, '+h(x.nombre)+'</h2><small>'+h(x.folio)+' · '+h(x.escuela)+'</small>'+panel(x)+'<h3>Carta y expediente</h3><p>'+h(x.respuesta)+'</p>'+documents(x)+'<button data-refresh>Actualizar</button>'
 details(root.querySelector('.scholar'));return
 }
 if(portal){location.replace('/fundacion/becas/anterior/');return}
 root.innerHTML=d.row?'<h2>Mi solicitud</h2>'+card(d.row)+'<button data-refresh>Actualizar estado</button>':'<h2>Solicitar beca</h2><p>Solicitante · <b>'+h(d.nombre)+'</b></p><form id="solicitud"><label>Nombre de la escuela pública<input required name="escuela" minlength="2" maxlength="150" placeholder="Nombre de tu escuela"></label><label>Nivel educativo<input name="nivel" readonly value="Media superior"></label><label><input type="checkbox" required name="inscripcion" value="confirmada"> Confirmo que actualmente curso educación media superior en una escuela pública.</label><label>¿Cómo te ayudaría la beca a continuar tus estudios?<textarea required name="motivo" minlength="10" maxlength="1200" rows="5"></textarea></label>'+photoField+'<fieldset><legend>Documentos obligatorios</legend><p>Un PDF por documento, sin contraseña y de hasta 5 MB. Incluye ambos lados de la INE en el mismo archivo.</p>'+Object.entries(docs).map(([k,t])=>'<label>'+t+'<input type="file" name="'+k+'" accept="application/pdf,.pdf" required></label>').join('')+'</fieldset><p>Los documentos se usarán para revisar tu solicitud. Solo tú y el personal administrador podrán consultarlos. Para atención de privacidad escribe a privacidad@grupoavasa.mx.</p><label><input type="checkbox" name="autorizado" value="si" required> Cuento con autorización de mi tutor para presentar su INE y los documentos de esta solicitud.</label><label><input type="checkbox" required> Autorizo a Grupo AVASA a usar mi nombre, mis respuestas y estos documentos para evaluar mi solicitud y comunicarme el resultado en mi cuenta.</label><button>Enviar solicitud</button><output></output></form>'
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
 if(b.hasAttribute('data-panel'))return details(b.closest('.scholar'))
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
 if(f.dataset.photo){
 const btn=f.querySelector('button');btn.disabled=true
 try{await call('foto',{folio:f.dataset.photo,acepto:true},{foto:v.foto});await load('Foto guardada.')}catch(err){f.querySelector('output').textContent=err.message;btn.disabled=false}
 return
 }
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
 const files={foto:v.foto};delete v.foto
 for(const k in docs){files[k]=v[k];delete v[k]}
 d=await call('solicitar',{...v,acepto:true},files)
 }
 if(n!==generation)return
 if(id){start=0;await load(id+' · '+decision)}else student(d)
 }catch(err){out.textContent=err.message;lock(false)}
}
if(admin){new MutationObserver(()=>{if(document.getElementById('work').hidden){generation++;root.replaceChildren()}}).observe(document.getElementById('work'),{attributes:true,attributeFilter:['hidden']});new MutationObserver(()=>{if(root.hidden||document.getElementById('work').hidden){generation++;root.replaceChildren()}else load()}).observe(root,{attributes:true,attributeFilter:['hidden']});window.addEventListener('hashchange',()=>{if(location.hash!=='#becas'){generation++;root.replaceChildren()}});if(!root.hidden)load()}
else if(portal&&location.hash.length>1){
 const code=location.hash.slice(1)
 root.textContent='Consultando vigencia…'
 fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-becas?credencial='+encodeURIComponent(code),{method:'POST',cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();return r.json()}).then(({row})=>{
 root.innerHTML=row?'<h2>Credencial '+(row.vigente?'vigente':'suspendida')+'</h2><p>'+h(row.folio)+'</p><p>Compara este folio con el de la credencial presentada y revisa la fotografía.</p>':'<h2>Credencial no encontrada</h2><p>El código puede estar vencido o haber sido reemplazado.</p>'
 }).catch(()=>root.textContent='No se pudo consultar la vigencia. Inténtalo de nuevo.')
 window.onhashchange=()=>location.reload()
}
else{if(session())load();else root.innerHTML='<h2>Mi beca</h2><a class="go" href="'+login+'">Iniciar sesión →</a><p><a href="/vacantes/perfil/?servicio=becas#registro">Crear cuenta de AVASA Digital</a></p>';window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})}
})()
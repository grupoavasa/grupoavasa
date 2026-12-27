(()=>{
const root=document.getElementById('becas'),admin=!!document.getElementById('rail')
const h=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const session=()=>sessionStorage.getItem('avasa.portal.v1')||(!admin&&sessionStorage.getItem('avasa.candidato.v1'))
const login='/digital/?servicio=becas'
let generation=0,start=0,estado='Pendiente',folio=''
const date=x=>new Date(x).toLocaleDateString('es-MX',{dateStyle:'medium',timeZone:'America/Ciudad_Juarez'})
async function call(op,fields={}){
 const token=session()
 if(!token)throw Error('Inicia sesión en AVASA Digital.')
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-becas',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({...fields,op}),cache:'no-store'})
 const data=await r.json()
 if(token!==session())throw Error('Cambió la sesión. Actualiza la página.')
 if(!r.ok)throw Error(data.error||'No se pudo completar la operación.')
 return data
}
const card=x=>'<article><span class="flag '+h(x.estado)+'">'+h(x.estado)+'</span><h3>'+h(x.nombre)+'</h3><small>'+h(x.folio)+' · '+date(x.creada)+'</small><p><b>'+h(x.nivel)+'</b> · '+h(x.escuela)+'</p><p class="reason">'+h(x.motivo)+'</p>'+(x.revision?'<b>Respuesta · '+date(x.revision)+'</b><p class="reason">'+h(x.respuesta)+'</p>':admin?'<form data-id="'+h(x.folio)+'"><label>Respuesta visible para el solicitante<textarea name="respuesta" maxlength="600" required></textarea></label><button value="Aprobada">Aprobar</button> <button class="negative" value="Rechazada">Rechazar</button><output></output></form>':'<p>Tu solicitud está en revisión. Regresa a esta página para consultar la respuesta.</p>')+'</article>'
function student(d){
 root.innerHTML=d.row?'<h2>Mi solicitud</h2>'+card(d.row)+'<button data-refresh>Actualizar estado</button>':'<h2>Solicitar beca</h2><p>Solicitante · <b>'+h(d.nombre)+'</b></p><form id="solicitud"><label>Nombre de la escuela pública<input required name="escuela" minlength="2" maxlength="150" placeholder="Nombre de tu escuela"></label><label>Nivel educativo<input name="nivel" readonly value="Media superior"></label><label><input type="checkbox" required name="inscripcion" value="confirmada"> Confirmo que actualmente curso educación media superior en una escuela pública.</label><label>¿Cómo te ayudaría la beca a continuar tus estudios?<textarea required name="motivo" minlength="10" maxlength="1200" rows="5"></textarea></label><p>Evita datos bancarios, médicos, CURP o documentos personales. Puedes enviar una solicitud por cuenta.</p><label><input type="checkbox" required> Autorizo a Grupo AVASA a usar mi nombre y estas respuestas para evaluar mi solicitud y comunicarme el resultado en mi cuenta.</label><button>Enviar solicitud</button><output></output></form>'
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
 root.innerHTML='<h2>Becas · Fundación AVASA</h2><p><b>$3,500 MXN mensuales</b> · Media superior en escuelas públicas. La inscripción fue declarada por el solicitante. Verifica que cumple los requisitos antes de aprobar.</p><p role="status">'+h(note)+'</p><form id="buscarB"><label>Estado<select name="estado">'+['Pendiente','Aprobada','Rechazada','Todas'].map(t=>'<option '+(t===estado?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Folio<input name="folio" maxlength="25" value="'+h(folio)+'"></label><button>Consultar</button></form><p>Solicitudes encontradas · '+d.count+'</p>'+d.rows.map(card).join('')+(start?'<button data-page="-20">Anterior</button>':'')+(start+20<d.count?'<button data-page="20">Siguiente</button>':'')
 }catch(e){if(n===generation)root.innerHTML='<p>'+h(e.message)+'</p><button data-refresh>Reintentar</button> '+(!admin?'<a href="'+login+'">Iniciar sesión</a>':'')}
}
root.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.page){start+=Number(b.dataset.page);load()}else if(b.hasAttribute('data-refresh'))load()}
root.onsubmit=async e=>{
 e.preventDefault()
 const f=e.target,v=Object.fromEntries(new FormData(f))
 if(f.id==='buscarB'){estado=v.estado;folio=v.folio.trim().toUpperCase();start=0;return load()}
 const id=f.dataset.id,decision=e.submitter?.value,out=f.querySelector('output')
 if(id&&!['Aprobada','Rechazada'].includes(decision))return
 if(!confirm(id?'¿Confirmar la decisión definitiva para '+id+' como '+decision+'?':'¿Enviar tu solicitud? Después del envío ya no podrás editarla.'))return
 const n=++generation
 const lock=b=>f.querySelectorAll('button').forEach(x=>x.disabled=b)
 lock(true);out.textContent='Guardando…'
 try{
 const d=id?await call('resolver',{folio:id,estado:decision,respuesta:v.respuesta}):await call('solicitar',{...v,acepto:true})
 if(n!==generation)return
 if(id){start=0;await load(id+' · '+decision)}else student(d)
 }catch(err){out.textContent=err.message;lock(false)}
}
if(admin){new MutationObserver(()=>{if(document.getElementById('work').hidden){generation++;root.replaceChildren()}}).observe(document.getElementById('work'),{attributes:true,attributeFilter:['hidden']});new MutationObserver(()=>{if(root.hidden||document.getElementById('work').hidden){generation++;root.replaceChildren()}else load()}).observe(root,{attributes:true,attributeFilter:['hidden']});window.addEventListener('hashchange',()=>{if(location.hash!=='#becas'){generation++;root.replaceChildren()}});if(!root.hidden)load()}
else{if(session())load();else root.innerHTML='<h2>Mi beca</h2><a class="go" href="'+login+'">Iniciar sesión →</a><p><a href="/vacantes/perfil/?servicio=becas#registro">Crear cuenta de AVASA Digital</a></p>';window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})}
})()
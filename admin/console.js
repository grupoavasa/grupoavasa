(()=>{
const $=id=>document.getElementById(id),{esc,api,money}=AVX
const links=[...document.querySelectorAll('#rail nav a')]
const modules={actividad:[],personal:['Recibo','Vacaciones','Constancia','Documento','Aviso personal','Responsable','Evaluación','Calendario','Curso','Comunicado','Entrevista','Oferta','Aviso de selección','Solicitud de constancia','Curso completado'],finanzas:['Ingreso','Egreso','Presupuesto'],operacion:['Inventario','Proveedor'],obras:['Interés','Seguimiento','Obra','Avance público']}
const actions={actividad:['Comunicado','Entrevista','Oferta','Aviso personal'],personal:modules.personal.slice(0,13),finanzas:modules.finanzas,operacion:modules.operacion,obras:modules.obras.slice(1)}
const key='avasa.portal.v1'
let demo=false,started=false,summary={},generation=0,desired=null
const button=(t,k='personal',label=t)=>'<button data-new="'+esc(t)+'" data-section="'+k+'">＋ '+esc(label)+'</button>'
function close(){document.body.classList.remove('showRail');$('toggleRail').setAttribute('aria-expanded','false')}
function setup(){
 started=true;document.body.classList.add('console-on')
 $('quickOps').innerHTML='<div class="quickrow"><a href="#jobs">＋ Vacante</a><a href="#cuentas">＋ Invitar personal</a><a href="#editor">＋ Documento</a>'+button('Aviso personal')+button('Comunicado','actividad')+button('Ingreso','finanzas','Pago recibido')+button('Egreso','finanzas','Pago realizado')+button('Avance público','obras')+'</div>'
 if(!demo&&location.hash&&location.hash!=='#resumen')update()
 else if(demo)$('pulse').innerHTML='<div class="welcome"><small>DEMOSTRACIÓN</small><h2>Explora el panel</h2>Los expedientes y las operaciones privadas requieren una sesión de administrador.</div>'
}
async function update(){
 if(!started||demo||!sessionStorage.getItem(key))return
 const run=++generation
 try{
 const d=await api({op:'panel'},key)
 if(run!==generation||!started)return
 summary=d
 const meta=[['Postulaciones activas',d.postulantes,'credenciales'],['Solicitudes abiertas',d.solicitudes,'solicitudes'],['Firmas pendientes',d.firmas,'firmas'],['Cuentas activas',d.personal,'cuentas']]
 $('pulse').innerHTML='<div class="welcome"><small>GRUPO AVASA · '+new Date().toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'}).toUpperCase()+'</small><h2>Tu jornada de gestión</h2><div class="spread"><span>Actualizado a las '+new Date().toLocaleTimeString('es-MX')+' · Cada minuto</span><button id="reloadPulse">Actualizar ↻</button></div></div><div class="kpis">'+meta.map(([label,n,h])=>'<a href="#'+h+'"><b>'+Number(n)+'</b>'+label+' ↗</a>').join('')+'</div>'
 $('reloadPulse').onclick=update
 $('pending').innerHTML='<h2>Bandeja de pendientes · '+d.pendientes+'</h2><p class="small">Interesados y constancias por atender. Se muestran primero los 50 más antiguos.</p>'+d.cola.map((r,i)=>{
 const a=r.datos,isLead=r.tipo==='Interés'
 return '<article class="task"><div><small>'+esc(r.tipo)+' · '+new Date(r.creado).toLocaleDateString('es-MX')+'</small><strong>'+esc(isLead?a.nombre+' · '+a.modelo:r.nombre||'Empleado sin cuenta activa')+'</strong>'+esc(isLead?a.correo+(a.fecha?' · Fecha sugerida '+a.fecha:''):a.titulo+' · '+a.detalle)+'</div><div>'+(isLead?'<a href="mailto:'+encodeURIComponent(a.correo)+'?subject='+encodeURIComponent('Grupo AVASA · '+a.modelo)+'">Correo ↗</a> ':'')+(isLead||r.persona?'<button data-task="'+i+'">'+(isLead?'Registrar atención':'Preparar constancia')+'</button>':'<a href="#cuentas">Revisar cuenta</a>')+'</div></article>'
 }).join('')+(d.cola.length?'':'<p>No hay solicitudes de contacto ni constancias pendientes.</p>')+'<details id="firmas"><summary>Contratos pendientes de firma · '+d.firmas+'</summary>'+d.contratos.map(r=>'<p>'+esc(r.folio)+' · '+esc(r.creado.slice(0,10))+'</p>').join('')+'<a href="#credenciales">Ver expedientes y contratos →</a></details>'
 $('cash').innerHTML='<div class="spread"><h2>Finanzas por empresa</h2><a href="#finanzas">Ver movimientos →</a></div><small>Acumulado de los registros digitales en MXN</small><div id="balances"></div>'
 balances()
 if(location.hash==='#firmas')$('firmas').open=true
 }catch(e){if(run===generation)$('pulse').textContent='No se pudo actualizar el panel. '+e.message}
}
function balances(){
 if(!$('balances'))return
 $('balances').innerHTML=summary.saldos.map(s=>'<article class="task"><div><strong>'+esc(window.avCompanies?.find(c=>c.id===s.empresa)?.nombre||'Empresa '+s.empresa.slice(0,8))+'</strong>Ingresos '+money(s.ingresos)+' · Egresos '+money(s.egresos)+' · Presupuesto '+money(s.presupuesto)+'</div><b>Flujo '+money(s.ingresos-s.egresos)+'</b></article>').join('')||'<p>Aún no hay movimientos registrados.</p>'
}
function navigate(isDemo){
 demo=isDemo
 if(!started)setup()
 close()
 const hash=location.hash.slice(1)
 const current=links.find(a=>a.hash==='#'+hash)||links[0],id=current.hash.slice(1)
 links.forEach(a=>a===current?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 $('where').textContent=current.textContent
 const section=Object.hasOwn(modules,id)?'workspace':id
 document.querySelectorAll('#work>section').forEach(x=>x.hidden=x.id!==section)
 if(id==='expedientes')window.avVault($('expedientes'),true,demo);else $('expedientes').replaceChildren()
 if(id==='paginas27')window.editPages27(demo);else $('paginas27').replaceChildren()
 if(section==='workspace'){
 if(demo){$('workspace').textContent='Inicia sesión para usar esta sección.'}
 else{
 let bar=$('flowbar')
 if(!bar){bar=document.createElement('div');bar.id='flowbar';$('workspace').prepend(bar)}
 bar.innerHTML='<div class="quickrow">'+actions[id].map(t=>button(t,id)).join('')+'</div>'
 if(id==='finanzas')bar.insertAdjacentHTML('beforeend','<p>Registra un pago recibido como ingreso y un pago realizado como egreso. Los registros son internos y no transfieren dinero.</p>')
 if(!desired||desired.id!==id)desired={id}
 window.avFlow?.(id,modules[id],desired)
 }
 }else desired=null
 if(['cuentas','empresas','solicitudes'].includes(id)){
 if(!demo)window.teamAV()
 else{$(id).hidden=true;$('workspace').hidden=false;$('workspace').textContent='Acceso exclusivo para administradores.'}
 }
 if(id==='credenciales'&&!demo)window.dispatchEvent(new Event('avasa-badge'))
 if(id==='resumen'&&!demo)update()
 if(hash==='firmas'&&$('firmas')){$('firmas').open=true;$('firmas').scrollIntoView()}
 else window.scrollTo(0,0)
}
function open(id,type,item){
 desired={id,type,item}
 if(location.hash==='#'+id)navigate(demo);else location.hash=id
}
$('work').addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b?.dataset.new)open(b.dataset.section,b.dataset.new)
 if(b?.dataset.task!=null){
 const r=summary.cola[+b.dataset.task]
 if(r.tipo==='Interés')open('obras','Seguimiento',r);else open('personal','Constancia',r)
 }
 if(e.target.closest('#rail a')){close();$('matches').replaceChildren();$('findTools').value=''}
})
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
$('findTools').oninput=e=>{
 const q=clean(e.target.value.trim())
 const results=links.filter(a=>clean(a.textContent+' '+({credenciales:'cv contratar expedientes recursos humanos',cuentas:'invitar cuentas',editor:'word pdf sello',personal:'nomina saldo aviso personal',actividad:'comunicado avisos internos',finanzas:'pagos recibidos realizados ingresos egresos presupuesto',obras:'interesados citas'}[a.hash.slice(1)]||'')).includes(q)).map(a=>a.outerHTML)
 for(const [k,ts] of Object.entries(actions))if(k!=='actividad')for(const t of ts)if(clean(t).includes(q)||t==='Recibo'&&q==='nomina')results.push(button(t,k))
 $('matches').innerHTML=q?results.join('')||'Sin coincidencias':''
}
$('toggleRail').onclick=()=>{$('toggleRail').setAttribute('aria-expanded',String(document.body.classList.toggle('showRail')))}
document.addEventListener('keydown',e=>{
 if(!started)return
 if(e.key==='Escape')close()
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();document.body.classList.add('showRail');$('findTools').focus()}
})
window.controlAV={navigate,update,balances,ready(){if(desired)window.avFlow?.(desired.id,modules[desired.id],desired)},stop(){started=false;generation++;summary={};desired=null;document.body.classList.remove('console-on');for(const id of ['pending','cash','pulse','people','tickets','teamCompanies','inviteInfo','av-app'])$(id)?.replaceChildren();location.reload()}}
setInterval(()=>{if(!document.hidden&&started&&!demo&&!$('resumen').hidden&&!$('pending').contains(document.activeElement)&&!$('firmas')?.open)update()},60000)
})()

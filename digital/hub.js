(()=>{
const page=document.body.dataset.page,names={"digital/wallet":"AVASA Wallet","digital/personal":"Mi jornada","admin/control":"Panel de control","fundacion/programas":"Programas y donativos","digital/inicio":"Mi inicio","digital/identidad":"Mi identidad","digital/aplicaciones":"Aplicaciones","digital/seguridad":"Seguridad","digital/certificados":"Certificados","digital/avisos":"Avisos y trámites","beneficios":"Beneficios","talento":"Talento","tutores":"Familias y tutores","comunidad":"Comunidad","convenios":"Convenios","admin/plataformas":"Administrar plataformas","digital/estado":"Estado de servicios"},$=id=>document.getElementById(id),app=$('app'),esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),dt=t=>t?new Date(t.length===10?t+'T12:00':t).toLocaleDateString('es-MX',{dateStyle:'medium'}):'Sin fecha',token=()=>sessionStorage.getItem('avasa.portal.v1')||sessionStorage.getItem('avasa.candidato.v1'),end='https://qslrledujufeeltimwec.supabase.co/functions/v1/',login='/digital/?vista=login&volver='+encodeURIComponent(page)
let d={},offset=0
async function api(op,data={},service='avasa-hub'){
 const inicio=token(),h={'Content-Type':'application/json'}
 if(token()&&op!=='public')h.Authorization='Bearer '+token()
 const r=await fetch(end+service,{method:'POST',headers:h,cache:'no-store',body:JSON.stringify({op,...data})})
 const j=await r.json()
 if(inicio!==token())throw Error('La sesión cambió. Vuelve a abrir la página.')
 if(!r.ok)throw Error(r.status===401?'Tu sesión venció. Inicia sesión en Llave Digital.':j.error||'No se pudo consultar el servicio.')
 return j
}
const a=(url,t)=>'<a href="'+esc(url)+'">'+esc(t)+'</a>',box=s=>'<div class="box">'+s+'</div>',h=t=>'<h2>'+esc(t)+'</h2>',grid=s=>'<div class="grid">'+s+'</div>',tag=s=>'<span class="tag">'+esc(s)+'</span>'
const cards=list=>grid(list.map(([t,u,desc])=>'<a class="box" href="'+esc(u)+'"><small>'+esc(desc||'Servicio')+'　↗</small><h3>'+esc(t)+'</h3></a>').join(''))
const tools=[['Expediente Digital','/digital/?vista=expediente','Documentos'],['Evolva Academy','https://evolvacademy.mx/llave/','Formación'],['Mi Onex','/onexmobile/mionex/','Telefonía'],['Mi beca','/digital/becarios/','Fundación'],['Portal de empleados','/empleados/','Personal'],['Vacantes','/vacantes/','Empleo'],['Seguimiento','/tramites/','Trámites'],['Centro de atención','/atencion/','Ayuda']]
const panels=[['Panel de control','/admin/control/','Presupuesto y áreas'],['Centro de servicios','/admin/servicios/','Mi AVASA y administración'],['Nómina de personal','/tesoreria/nomina/','Tesorería'],['Tesorería y seguimiento','/admin/tesoreria/','Beca Leona Vicario'],['Administración general','/admin/','Grupo AVASA'],['Dirección General','/admin/direccion/','Exclusivo'],['Usuarios y roles','/admin/#cuentas','Llave Digital'],['Expedientes','/admin/#expedientes','Documentos'],['Beca Leona Vicario','/admin/#leona','Fundación'],['Becas anteriores','/admin/#becas','Fundación'],['Administrar campus','https://evolvacademy.mx/campus/admin/','Acceso de Evolva'],['Líneas y puntos','/admin/onex/lineas/','Onex'],['Paquetes','/admin/onex/','Onex'],['Contratos y credenciales','/admin/#credenciales','Personal'],['Prensa','/admin/#press','Comunicación'],['Movimientos','/admin/#finanzas','Finanzas'],['Cursos y permisos','/admin/#personal','Personal'],['Empleo','/admin/#jobs','Vacantes'],['Páginas y solicitudes','/admin/#paginas27','Servicios']]
function nav(){
 $('menu').innerHTML='<small>Mi cuenta</small>'+Object.entries(names).filter(([r])=>(!r.startsWith('admin')||d.admin||d.director||page===r)&&(r!=='digital/personal'||d.staff||page===r)).map(([r,t])=>(r==='beneficios'?'<small>Comunidad</small>':'')+'<a '+(r===page?'class="active" aria-current="page"':'')+' href="/'+r+'/">'+esc(t)+'</a>').join('')+a('/digital/app/','App AVASA Digital')+a('/prensa/','Sala de prensa')
 if(token()){$('session').textContent='Cerrar sesión';$('session').onclick=async e=>{e.preventDefault();const emp=!!sessionStorage.getItem('avasa.portal.v1');try{await api(emp?'logout':'exit',{},emp?'portal-avasa':'avasa-talento')}catch{}finally{for(const k of ['avasa.portal.v1','avasa.candidato.v1','avasa.admin'])sessionStorage.removeItem(k);location.replace('/digital/')}}}
}
function hero(t,p=''){return '<div class="hero">'+(d.card?.foto&&page==='digital/inicio'?'<img alt="Foto de credencial" src="data:image/jpeg;base64,'+esc(d.card.foto.replace(/^data:image\/\w+;base64,/,''))+'">':'')+'<small>AVASA Digital　 /　 '+esc(names[page])+'</small><h1>'+esc(t)+'</h1>'+esc(p)+'</div>'}
function entries(xs,manage=false){
 return xs.length?xs.map(x=>box(tag(x.tipo+' · '+x.estado)+' <small>'+dt(x.created_at)+'</small><h3>'+esc(x.titulo)+'</h3><p>'+esc(x.detalle)+'</p>'+(x.enlace?a(x.enlace,'Abrir enlace ↗'):'')+(x.respuesta?'<p>Respuesta · '+esc(x.respuesta)+'</p>':'')+'<div><small>Folio '+esc(x.id)+'</small></div>'+(manage&&['activo','pendiente'].includes(x.estado)?'<button data-update="'+esc(x.id)+'" data-rev="'+esc(x.revision)+'" data-close="'+(x.estado==='activo')+'">'+(x.estado==='activo'?'Retirar':'Responder')+'</button>':''))).join(''):box('Sin registros por ahora.')
}
const form=(kind='atencion')=>token()?'<details class="box" id="ticket"><summary>Enviar solicitud con folio</summary><form id="request"><label>Tipo<select name="kind">'+['atencion','tutoria','voluntariado','aclaracion','renovacion','solicitud'].map(t=>'<option '+(kind===t?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Asunto<input required name="title" maxlength="140"></label><label>Mensaje<textarea required name="detail" maxlength="1600"></textarea></label><p>Evita incluir CURP, contraseñas o datos bancarios. Dirección General recibirá tu solicitud.</p><button>Enviar</button></form></details>':box(a(login,'Inicia sesión para enviar una solicitud'))
function qr(url){
 if(!window.AVDoc?.qr)return ''
 const q=AVDoc.qr(0,'M');q.addData(url);q.make();return q.createImgTag(4,4,'Verificar credencial')
}
const currency=v=>Number(v).toLocaleString('es-MX',{style:'currency',currency:'MXN'})
const pay=()=>d.payments?.length?grid(d.payments.map(x=>box(tag(x.estado)+'<h3>'+esc(x.folio)+'</h3>'+dt(x.mes)+' · '+currency(x.monto)+'<p>'+dt(x.fecha)+'</p>')).join('')):''
const v3=(op,p={})=>api(op,p,'avasa-tres')
const walletLink=['AVASA Wallet','/digital/wallet/','Mis tarjetas']
const labelStatus=t=>'<p role="status">'+esc(t)+'</p>'
const sortDate=(a,b)=>String(a.fecha).localeCompare(String(b.fecha))
function alerts(list){return list.map(x=>box(tag(dt(x.fecha||x.creado))+'<h3>'+esc(x.titulo)+'</h3><p>'+esc(x.detalle)+'</p>')).join('')}
function clock(){
 const p=d.payments.filter(x=>x.estado==='Programado'&&x.fecha).sort(sortDate)[0]
 if(!p)return ''
 const n=Math.ceil((Date.parse(p.fecha.slice(0,10)+'T00:00:00')-new Date().setHours(0,0,0,0))/86400000)
 return box(tag('Beca · '+dt(p.fecha))+'<h3>'+currency(p.monto)+'</h3>'+(n>0?'Faltan '+n+' días':n===0?'Programado para hoy':'Pendiente de confirmación')+' · '+a('/digital/becarios/?vista=pagos','Ver movimientos'))
}
function chart(rows){const data=rows.filter(x=>x.estado==='Pagada').sort((x,y)=>y.fin.localeCompare(x.fin)).slice(0,6)
return data.length?box('<h3>Últimos pagos netos</h3>'+data.map(x=>'<div class="bar3">'+dt(x.fin)+' · '+currency(x.neto)+'<progress max="'+Math.max(...data.map(x=>+x.neto),1)+'" value="'+Number(x.neto)+'"></progress></div>').join('')+a('/tesoreria/nomina/','Ver recibos e imprimir')):box('Sin recibos disponibles.')}
function wallet(){
 const cards3=[]
 if(d.card?.codigo)cards3.push([d.card.puesto||'Personal','https://grupoavasa.mx/credencial/#'+encodeURIComponent(d.card.codigo),'Vence '+dt(d.card.vence)])
 for(const x of d.applications)if(x.vigente&&x.codigo&&x.estado==='Aprobada')cards3.push(['Fundación AVASA','https://grupoavasa.mx/digital/becarios/?credencial='+encodeURIComponent(x.codigo),x.folio])
 return hero('AVASA Wallet','Tus credenciales, documentos y comprobantes')+h('Credenciales')+(cards3.length?'<div id="passes" class="masked"><button data-hide>Mostrar / ocultar datos</button><button data-lock>Consultar bloqueo</button><div class="deck">'+cards3.map(([t,u,v])=>'<article class="pass3"><small>GRUPO AVASA</small><h3>'+esc(d.name)+'</h3>'+esc(t)+'<p>'+esc(v)+'</p><button disabled data-code="'+(u.includes('/credencial/')?'Personal':'Beca')+'">QR de 60 segundos</button></article>').join('')+'</div>'+(cards3.length>1?'<button data-move="-1">Anterior</button><button data-move="1">Siguiente</button>':'')+'<output></output></div>':box('No hay credenciales emitidas para mostrar.'))+
 h('Documentos y certificados')+cards([tools[0],['Estudios y certificados','/digital/certificados/','Formación']])+ (d.files?(d.files.items.length?grid(d.files.items.map(x=>box(tag(x.categoria)+'<h3>'+esc(x.archivo)+'</h3>'+dt(x.creado)+'<br><button data-doc="'+esc(x.id)+'">Descargar</button>')).join('')):box('No hay archivos en esta página.'))+(offset?'<button data-page="-30">Anterior</button>':'')+(offset+30<d.files.total?'<button data-page="30">Siguiente</button>':''):box('No se pudo consultar el expediente.'))+
 h('Comprobantes')+(d.staff&&!d.admin?(d.pay?chart(d.pay.rows):box(a('/tesoreria/nomina/','Consultar nómina'))):'')+clock()+pay()+cards([['Órdenes de beca','/digital/becarios/','Fundación'],['Verificar documento','/verificar/','Autenticidad']])
}
function work(){
 const items=d.extra?.items||[],saldo=items.find(x=>x.tipo==='Vacaciones'),agenda=items.filter(x=>x.tipo==='Agenda').sort(sortDate)
 return hero('Mi jornada',d.name)+cards([tools[4],['Solicitudes','/empleados/#tramites','Vacaciones y permisos'],walletLink,['Cuenta bancaria','/tesoreria/nomina/','Nómina']])+h('Vacaciones disponibles')+box(saldo?'<strong>'+esc(saldo.monto)+' días</strong> · Actualización de Personal '+dt(saldo.creado):'Personal aún no ha publicado tu saldo.')+h('Calendario laboral')+(alerts(agenda)||box('Sin eventos publicados.'))+h('Historial salarial')+(d.pay?chart(d.pay.rows):box('Sin acceso a nómina.'))
}
function control(){
 const {tipos,personal,items,resumen,director}=d
 const opts=xs=>xs.map(([v,n])=>'<option value="'+esc(v)+'">'+esc(n)+'</option>').join('')
 const years=[...new Set([new Date().getFullYear(),...resumen.map(r=>+r.anio),...items.filter(x=>x.tipo==='Presupuesto').map(x=>+x.fecha.slice(0,4))])].sort((x,y)=>y-x)
 const budget=years.map(y=>grid(['Nómina','Becas'].map(t=>{
 const plan=items.find(x=>x.tipo==='Presupuesto'&&x.titulo===t&&x.fecha.startsWith(y+'-'))
 const sum=states=>resumen.filter(x=>+x.anio===y&&x.rubro===t&&states.includes(x.estado)).reduce((s,x)=>s+Number(x.total),0)
 const used=sum(['Pagada','Pagado']),wait=sum(['Preparada','Programado'])
 return box(tag(t+' · '+y)+'<h3>'+currency(used)+' pagados</h3>En proceso · '+currency(wait)+(plan?'<progress max="'+Math.max(1,plan.monto,used+wait)+'" value="'+(used+wait)+'"></progress>Presupuesto · '+currency(plan.monto)+'<p>Disponible · '+currency(plan.monto-used-wait)+'</p>':'<p>Sin presupuesto registrado</p>'))
 }).join(''))).join('')
 return hero('Administración','Herramientas según tus permisos')+cards(director?panels.slice(1):[tools[4]])+(director?h('Presupuesto y pagos')+budget+'<p>Las cifras incluyen registros anteriores. El presupuesto es informativo y no envía dinero.</p><button id="report3">Imprimir resumen</button>':'')+
 h('Gestión por área')+'<form id="crear3" class="box"><label>Módulo<select name="tipo">'+opts(tipos.filter(x=>x!=='Donativo').map(x=>[x,x]))+'</select></label><div id="fields3"></div><button>Guardar</button></form>'+h('Registros activos')+'<input type="search" id="find3" placeholder="Filtrar por nombre, fecha o módulo">'+items.map(x=>{
 const p=personal.find(p=>p.id===x.persona)
 return '<article class="box record3">'+tag(x.tipo)+' '+esc(p?.nombre||'')+'<h3>'+esc(x.titulo)+'</h3>'+esc(x.detalle)+'<p>'+dt(x.fecha||x.creado)+' '+(x.monto==null?'':x.tipo==='Vacaciones'?esc(x.monto)+' días':currency(x.monto))+'</p><small>'+esc(x.id)+'</small><br><button data-remove3="'+esc(x.id)+'">Retirar</button></article>'
 }).join('')
}
function fields3(){
 const t=$('crear3').elements.tipo.value
 const choices=t==='Permiso'?['Personal','Fundación']:t==='Presupuesto'?['Becas','Nómina']:null
 $('fields3').innerHTML=(['Permiso','Vacaciones'].includes(t)?'<label>Empleado<select required name="persona"><option value="">Selecciona</option>'+d.personal.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.numero+' · '+x.nombre)+'</option>').join('')+'</select></label>':'')+
 (choices?'<label>Área<select name="titulo">'+choices.map(n=>'<option>'+n+'</option>').join('')+'</select></label>':t==='Vacaciones'?'<input type="hidden" name="titulo" value="Saldo">':'<label>Título<input name="titulo" required maxlength="115"></label>')+
 (['Agenda','Programa','Alerta'].includes(t)?'<label>Descripción<textarea required name="detalle" maxlength="700"></textarea></label>':'')+
 (t==='Presupuesto'?'<label>Año<input type="number" required min="2026" max="2100" name="anio"></label>':['Agenda','Programa'].includes(t)?'<label>Fecha<input required type="date" name="fecha"></label>':'')+
 (['Vacaciones','Presupuesto'].includes(t)?'<label>'+(t==='Vacaciones'?'Saldo disponible en días':'Presupuesto anual MXN')+'<input required type="number" min="0" name="monto" step="0.01"></label>':'')+
 (t==='Alerta'?'<label><input type="checkbox" name="enviar"> Notificar también por Web Push a quienes lo activaron</label>':'')+
 labelStatus(({Permiso:'Personal permite gestionar agenda y saldos. Fundación permite publicar programas. No se comparte el acceso bancario.',Agenda:'Visible para todo el personal activo.',Programa:'Publicación pública. No incluyas información privada.',Alerta:'Aviso público, incluido en la app. No incluyas datos personales.',Vacaciones:'Saldo informado por Recursos Humanos. Retira el saldo anterior antes de reemplazarlo.'})[t]||'Retira el registro anterior para reemplazarlo.')
}
async function pushState(){
 const button=$('push3'),status=$('pushState'),test=$('pushTest')
 if(!button||!status||!test)return
 button.disabled=true;test.hidden=true
 if(navigator.userAgent.includes('AVASADigital/')){button.hidden=true;status.textContent='Para controlar los avisos de la app, abre Más y selecciona la opción de avisos periódicos.';return}
 if(!('serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window)){button.hidden=true;status.textContent='Este navegador no admite Web Push. Consulta el buzón.';return}
 if(Notification.permission==='denied'){button.hidden=true;status.textContent='Avisos bloqueados. Revisa el permiso de notificaciones de este sitio.';return}
 const reg=await navigator.serviceWorker.getRegistration('/')
 const on=!!(reg&&await reg.pushManager.getSubscription())
 status.textContent=on?'Suscripción activa en este dispositivo.':'Sin suscripción en este dispositivo.'
 button.textContent=on?'Desactivar avisos':'Activar avisos';button.disabled=false;test.hidden=!on
}
async function push3(){
 if(!('serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window))throw Error('Este dispositivo no admite Web Push. Usa el buzón de AVASA.')
 if(Notification.permission==='default'&&await Notification.requestPermission()!=='granted'){notify('No se concedió el permiso.');return}
 const reg=await navigator.serviceWorker.register('/av-sw.js');await navigator.serviceWorker.ready
 const old=await reg.pushManager.getSubscription()
 if(old){if(!confirm('¿Desactivar los avisos públicos en este dispositivo?'))return;await v3('unsubscribe',{endpoint:old.endpoint});await old.unsubscribe();notify('Avisos desactivados.');return}
 if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted')return
 const {key}=await v3('key'),raw=key.replace(/-/g,'+').replace(/_/g,'/')
 const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(raw),c=>c.charCodeAt(0))})
 try{await v3('subscribe',{endpoint:sub.endpoint})}catch(e){await sub.unsubscribe();throw e}
 notify('Avisos públicos activados en este dispositivo.')
}
function setup3(){
 if($('crear3')){fields3();$('crear3').elements.tipo.onchange=fields3
 $('find3').oninput=()=>document.querySelectorAll('.record3').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes($('find3').value.toLowerCase()))
 if($('report3'))$('report3').onclick=()=>window.print()}
 if($('push3')){
 const update=()=>pushState().catch(()=>notify('No se pudo consultar la suscripción. Recarga para intentar de nuevo.'))
 update()
 $('push3').onclick=async ev=>{ev.currentTarget.disabled=true;try{await push3()}catch(err){notify(err.message)}finally{await update()}}
 if($('pushTest'))$('pushTest').onclick=async()=>{try{const reg=await navigator.serviceWorker.ready;await reg.showNotification('AVASA Digital',{body:'Prueba local de avisos. No se envió a otras personas.',tag:'avasa-prueba',icon:'/av/icon192.png'});notify('Prueba local solicitada. Comprueba los avisos del dispositivo.')}catch{notify('No se pudo mostrar la prueba. Revisa los permisos del dispositivo.')}}
 }
}
function privateView(){
 if(page==='digital/wallet')return wallet()
 if(page==='digital/personal')return d.staff?(d.extra?work():box('No se pudo consultar la agenda. Recarga para volver a intentar.')):hero('Mi jornada','Exclusivo para personal activo.')

 const items=d.items.filter(x=>x.estado!=='retirado'),avisos=[...items,...d.posts.filter(x=>x.tipo==='aviso')].sort((a,b)=>b.created_at.localeCompare(a.created_at))
 if(page==='digital/inicio')return hero('Hola, '+d.name,(d.staff?'Personal activo':'Cuenta personal')+' · '+d.docs.length+' documentos de estudios')+clock()+alerts(d.extra?.alertas||[])+cards([walletLink,...(d.staff?[['Mi jornada','/digital/personal/','Personal']]:[]),...(d.extra?.roles?.length?[['Panel de control','/admin/control/','Área asignada']]:[]),...(d.staff?[['Mi nómina','/tesoreria/nomina/','Tesorería']]:[]),['Mi AVASA','/mi-avasa/','Inicio personalizado'],['App AVASA Digital','/digital/app/','Instalar'],tools[0],tools[1],tools[2],d.staff?tools[4]:tools[3],['Credenciales','/digital/identidad/','Identidad'],['Buzón','/digital/avisos/','Avisos']].concat(d.admin?[['Administrar plataformas','/admin/plataformas/','Administración']]:[]))+h('Actividad reciente')+entries(avisos.slice(0,4))+(d.applications.length?h('Fundación AVASA')+grid(d.applications.map(x=>box(tag(x.estado)+'<h3>'+esc(x.folio)+'</h3>'+a('/digital/becarios/','Consultar mi beca'))).join(''))+pay():'')+(d.mobile.length?h('Mi Onex')+grid(d.mobile.map(x=>box(tag(x.estado)+'<h3>Línea · '+esc(String(x.numero).slice(-4))+'</h3>'+esc(x.gb)+' GB · '+currency(x.saldo)+'<p>Vigencia · '+dt(x.vence)+'</p>')).join(''))+box('Puntos Onex · '+d.benefits.reduce((n,x)=>n+Number(x.puntos),0)):'')+form()
 if(page==='digital/avisos')return alerts(d.extra?.alertas||[])+hero('Buzón personal','Avisos, cursos asignados y respuestas de Dirección General')+form()+entries(avisos)
 if(page==='digital/aplicaciones')return hero('Mis aplicaciones','Cada servicio comprueba tus permisos al entrar.')+cards([...tools,['Mi nómina','/tesoreria/nomina/','Personal'],['Becas y servicios','/becas/','Fundación'],['Transparencia','/transparencia/','Informes y solicitudes']])+h('Accesos disponibles')+box('Personal · '+(d.staff?'Activo':'Sin vínculo activo')+'<br>Solicitudes de beca · '+d.applications.length+'<br>Líneas vinculadas · '+d.mobile.length)
 if(page==='digital/identidad'){
 let list=[]
 if(d.card?.codigo)list.push([d.card.puesto||'Empleado','https://grupoavasa.mx/credencial/#'+encodeURIComponent(d.card.codigo),'Vence el '+dt(d.card.vence)])
 for(const x of d.applications)if(x.vigente&&x.codigo&&x.estado==='Aprobada')list.push(['Fundación AVASA','https://grupoavasa.mx/digital/becarios/?credencial='+encodeURIComponent(x.codigo),x.folio])
 return hero(d.name,d.numero?'Empleado '+d.numero:'Cuenta personal')+h('Credenciales emitidas')+(list.length?grid(list.map(([n,u,t])=>box('<h3>'+esc(n)+'</h3>'+esc(t)+qr(u)+a(u,'Verificar credencial'))).join('')):box('Sin credenciales vigentes para mostrar.'))+cards([tools[4],tools[3],['Credencial de estudiante','https://evolvacademy.mx/campus/','Evolva']])
 }
 if(page==='digital/seguridad')return box('<h3>Avisos públicos</h3><p>Las notificaciones web se envían a este dispositivo incluso después de cerrar sesión. Solo incluyen un aviso general. Puedes desactivarlas aquí.</p><p id="pushState" role="status">Consultando suscripción…</p><button id="push3" disabled>Activar avisos</button><button hidden id="pushTest">Probar aviso local</button>')+hero('Seguridad de mi cuenta','Consulta tus accesos y cierra la sesión al terminar en equipos compartidos.')+cards([['Mi cuenta','/empleados/gestion/#cuenta','Personal'],['Ayuda con mi acceso','/atencion/','Soporte'],['Privacidad','/privacidad-biometrica/','Identidad'],['Servicios','/digital/aplicaciones/','Aplicaciones']])+form()
 return hero('Mis certificados','Documentos guardados en Estudios. Los PDF que subes personalmente requieren verificación del emisor.')+cards([['Obtener constancia','https://evolvacademy.mx/certificado/','Evolva'],['Verificar certificado','https://evolvacademy.mx/validar/','Autenticidad'],tools[0]])+h('Estudios')+(d.docs.length?grid(d.docs.map(x=>box('<small>'+dt(x.creado)+'</small><h3>'+esc(x.archivo)+'</h3><button data-doc="'+esc(x.id)+'">Descargar</button>')).join('')):box('Todavía no hay documentos de estudios.'))
}

const sections={
 beneficios:['Beneficios AVASA','Consulta las condiciones de acceso antes de solicitar un beneficio.',[tools[1],['Club Onex','/onexmobile/beneficios/','Telefonía'],tools[5],['Convenios','/convenios/','Alianzas']]],
 talento:['Desarrollo profesional','Explora oportunidades, cursos y programas de formación.',[tools[5],tools[1],['Mis cursos asignados','/digital/avisos/','Personal'],['Cursos disponibles','/cursos/','Catálogo']]],
 tutores:['Familias y tutores','Consulta los requisitos del programa o solicita orientación. Una solicitud de atención no concede acceso a datos del estudiante.',[['Acceso de tutores','/becas/familias/','Vinculación'],tools[3],['Portal de Evolva','https://evolvacademy.mx/campus/','Familias'],tools[7]],'tutoria'],
 comunidad:['Comunidad AVASA','Consulta convocatorias y participa en actividades de voluntariado.',[['Noticias','/prensa/','Prensa'],['Fundación','/fundacion/','Becas'],tools[7]],'voluntariado'],
 convenios:['Convenios','Consulta las colaboraciones publicadas por Grupo AVASA.',[['Beneficios','/beneficios/','Comunidad'],['Contacto','/contacto/','Colaboración']],'solicitud'],
 'digital/estado':['Estado de servicios','Avisos de mantenimiento publicados por el equipo de AVASA.',[['Estado institucional','/estado/','Grupo AVASA'],tools[7]]]
}
function publicView(){const [t,p,list,kind]=sections[page];return hero(t,p)+cards(list)+h('Publicaciones')+entries(d.items.filter(x=>x.tipo===page.split('/').pop()))+form(kind)}
function admin(){
 const stats=['Fichas de personal','Perfiles personales','Solicitudes Leona Vicario','Líneas Onex','Archivos digitales','Perfiles complementarios de formación']
 return hero('Control de plataformas','Dirección General · '+dt(new Date().toISOString()))+'<div id="overview"></div><input id="modules" placeholder="Buscar módulo" aria-label="Buscar módulo"><div id="panel6">'+cards(panels)+'</div>'+h('Resumen de registros')+grid(stats.map((t,i)=>box('<small>'+t+'</small><br><strong>'+d.totals[i]+'</strong><progress value="'+d.totals[i]+'" max="'+Math.max(...d.totals,1)+'"></progress>')).join(''))+'<button id="report">Imprimir informe o guardar PDF</button>'+h('Comunicación y cursos')+'<form class="box" id="publish"><label>Destino<select name="kind" id="kind">'+Object.entries({aviso:'Aviso a todos',curso:'Curso para un empleado',mensaje:'Mensaje para un empleado',beneficios:'Beneficios',talento:'Talento',tutores:'Tutores',convenios:'Convenios',comunidad:'Comunidad',estado:'Estado de servicios'}).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><label hidden id="target">Número de empleado<input name="number" type="number" min="1"></label><label>Título<input required name="title" maxlength="140"></label><label>Contenido<textarea required name="detail" maxlength="1600"></textarea></label><label>Enlace de AVASA o Evolva<input name="link" maxlength="500" placeholder="https://evolvacademy.mx/llave/"></label><p id="scope">Publicación visible para todos. No incluyas datos personales.</p><button>Guardar y publicar</button></form>'+h('Solicitudes y publicaciones')+'<input id="filter" type="search" placeholder="Filtrar esta página por folio, tipo o título" aria-label="Filtrar registros"><div id="rows">'+entries(d.items,true)+'</div><button data-page="-50" '+(!offset?'disabled':'')+'>Anterior</button><button data-page="50" '+(d.items.length<50?'disabled':'')+'>Siguiente</button>'
}
function notify(t){$('alert').textContent=t;$('alert').scrollIntoView({block:'center'})}
async function render(){
 try{
 if(page==='fundacion/programas'){
 const r=await v3('publico'),programs=r.items.filter(x=>x.tipo==='Programa')
 app.innerHTML=hero('Programas de Fundación AVASA','Conoce las iniciativas y registra tu interés en apoyar.')+cards([['Becas','/becas/','Fundación'],['Estadísticas','/becas/estadisticas/','Resultados']])+(programs.map(x=>alerts([x])+(token()?'<form class="box" data-interest="1"><input type="hidden" name="tipo" value="Donativo"><input type="hidden" name="titulo" value="Apoyo"><input type="hidden" name="programa" value="'+esc(x.id)+'"><label>Monto propuesto en MXN<input name="monto" type="number" required min="1" step="0.01"></label><label><input type="checkbox" required name="consent"> Autorizo registrar mi interés y monto con mi cuenta. No se realiza ningún cobro.</label><button>Registrar interés</button></form>':a(login,'Ingresar para apoyar'))).join('')||box('Aún no hay campañas adicionales publicadas.'))+(token()?h('Mis intenciones de apoyo')+(await v3('yo')).donativos.map(x=>box(esc(x.titulo)+' · '+currency(x.monto)+' · '+esc(x.id))).join(''):'');return}
 if(!sections[page]&&!token()){location.replace(login);return}
 if(sections[page])d=await api('public')
 else if(page==='admin/plataformas')d=await api('admin',{offset})
 else if(page==='admin/control')d=await v3('panel')
 else {
 d=await api('home')
 if(['digital/inicio','digital/avisos','digital/personal'].includes(page))d.extra=await v3('yo').catch(()=>null)
 if(page==='digital/wallet')d.files=await api('list',{team:false,offset,filter:''},'avasa-expediente').catch(()=>null)
 if(['digital/wallet','digital/personal'].includes(page)&&d.staff&&!d.admin)d.pay=await api('lista',{offset:0},'nomina').catch(()=>null)
 }
 nav()
 app.innerHTML=page==='admin/control'?control():sections[page]?publicView():page==='admin/plataformas'?admin():privateView()
 setup3()
 window.avPass?.()
 if($('kind')){
 $('kind').onchange=()=>{const priv=['curso','mensaje'].includes($('kind').value);$('target').hidden=!priv;$('publish').elements.number.required=priv;$('scope').textContent=priv?'Se enviará al buzón del empleado indicado.':'Publicación visible para todos. No incluyas datos personales.'}
 $('report').onclick=()=>print()
 $('modules').oninput=ev=>$('panel6').querySelectorAll('a').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(ev.target.value.toLowerCase()))
 overview6().catch(()=>$('overview').textContent='Resumen no disponible. Consulta los módulos individuales.')
 $('filter').oninput=e=>$('rows').innerHTML=entries(d.items.filter(x=>[x.id,x.tipo,x.titulo].join(' ').toLowerCase().includes(e.target.value.toLowerCase())),true)
 }
 }catch(e){app.innerHTML=box(esc(e.message)+'<p>'+a(login,'Volver a Llave Digital')+' · '+a('/admin/','Administración')+'</p>')}
}
app.onsubmit=async e=>{
 e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true
 try{if(f.id==='crear3'||f.dataset.interest){
 const data=Object.fromEntries(new FormData(f));if(data.anio)data.fecha=data.anio+'-01-01';data.enviar=data.enviar==='on'
 if(['Permiso','Alerta'].includes(data.tipo)&&!confirm('¿Confirmas el alcance y el destino de este registro?'))return
 const r=await v3('crear',data);await render();notify('Guardado · '+r.id+' '+(r.info||''));return}
 const r=await api(f.id,Object.fromEntries(new FormData(f)));offset=0;await render();notify('Registro guardado · Folio '+r.id)}catch(err){notify(err.message)}finally{b.disabled=false}
}
app.onclick=async e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.remove3){if(confirm('¿Retirar el registro seleccionado?'))try{await v3('retirar',{id:b.dataset.remove3});await render();notify('Retirado.')}catch(err){notify(err.message)}return}
 if(b.dataset.page){offset=Math.max(0,offset+Number(b.dataset.page));await render();($('rows')||app).scrollIntoView();return}
 if(!b.dataset.update&&!b.dataset.doc)return
 b.disabled=true
 try{
 if(b.dataset.doc){
 const file=await api('download',{id:b.dataset.doc,team:false},'avasa-expediente'),bytes=Uint8Array.from(atob(file.contenido),x=>x.charCodeAt(0))
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
 if(hash!==file.sha||bytes.length!==file.bytes)throw Error('El archivo no pasó la comprobación de integridad.')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:file.mime}));a.download=file.archivo;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);return
 }
 const close=b.dataset.close==='true',detail=close?'':prompt('Respuesta para el titular del folio')
 if(close?!confirm('¿Retirar este registro de la vista del destinatario?'):!detail)return
 await api('update',{id:b.dataset.update,revision:b.dataset.rev,detail});await render();notify('Cambio registrado.')
 }catch(err){notify(err.message)}finally{b.disabled=false}
}
$('ask').onsubmit=e=>{
 e.preventDefault();const q=e.target.querySelector('input').value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const route=[[/wallet|cartera|credencial/,walletLink],[/nomina|recibo/,["Mi nómina","/tesoreria/nomina/"]],[/vacaciones|calendario laboral/,["Mi jornada","/digital/personal/"]],[/certifica|constancia/,['Estudios','/digital/certificados/']],[/curso|evolva/,tools[1]],[/pago|beca/,tools[3]],[/gb|saldo|onex/,tools[2]],[/vacacion|prestamo|nomina/,tools[4]],[/vacante|empleo/,tools[5]],[/tramite|folio/,tools[6]],[/vivienda|inmobili|proyecto/,['Proyectos','/proyectos/']]].find(([re])=>re.test(q))
 let text=''
 if(/pago|beca/.test(q)&&d.payments?.length)text=d.payments.slice(0,3).map(x=>dt(x.mes)+' · '+x.estado+' · '+currency(x.monto)).join(' / ')
 else if(/gb|saldo/.test(q)&&d.mobile?.length)text=d.mobile.map(x=>x.gb+' GB · '+currency(x.saldo)).join(' / ')
 else if(/curso/.test(q)&&d.docs)text=d.items.filter(x=>x.tipo==='curso'&&x.estado==='activo').map(x=>x.titulo).join(', ')
 if(!route&&$('ticket')){$('ticket').open=true;$('request').elements.title.value=e.target.querySelector('input').value.slice(0,140);$('ticket').scrollIntoView()}
 $('answer').innerHTML=esc(text)+' '+a(...(route?[route[1][1],route[1][0]]:['/atencion/','Centro de atención']))
}
nav();render();window.onpageshow=e=>{if(e.persisted)location.reload()}
})()
async function overview6(){
const el=document.getElementById('overview'),auth=sessionStorage.getItem('avasa.portal.v1')
const res=await fetch('https://qslrledujufeeltimwec.supabase.co/rest/v1/rpc/av6_resumen',{method:'POST',headers:{apikey:'sb_publishable_uUTnClUbPVYk63IUDdhSdw_CntAtszW',Authorization:'Bearer '+auth,'Content-Type':'application/json'},body:'{}'})
if(!res.ok||auth!==sessionStorage.getItem('avasa.portal.v1'))throw Error()
const x=await res.json(),cols=['dia','rubro','estado','cantidad','total']
el.innerHTML='<h2>Por revisar</h2><a href="/compras/">Compras · '+x.pendientes+'</a>　<a href="/admin/tesoreria/">Solicitudes de beca · '+x.solicitudes+'</a><h2>Calendario de pagos</h2><label>Mes <input type="month" id="period"></label><label>Concepto <select id="concept"><option value="">Todos</option><option>Nómina</option><option>Becas</option></select></label><div style="overflow:auto"><table><thead><tr><th>Fecha</th><th>Concepto</th><th>Estado</th><th>Registros</th><th>Total MXN</th></tr></thead><tbody></tbody></table></div><button id="csv">Exportar CSV para Excel</button><details><summary>Vista previa de accesos por perfil</summary><select aria-label="Perfil" id="role6"><option>Empleado</option><option>Becario</option><option>Público</option><option>Dirección</option></select><p></p></details><h2>Plataformas</h2>'
const get=s=>el.querySelector(s),filter=()=>x.pagos.filter(y=>y.dia.startsWith(get('#period').value)&&(!get('#concept').value||y.rubro===get('#concept').value))
function draw(){const rows=filter(),max=Math.max(1,...rows.map(x=>+x.total))
get('tbody').innerHTML=rows.map(y=>'<tr>'+cols.map(k=>'<td>'+String(y[k]).replace(/[&<>]/g,'')+(k==='total'?'<progress value="'+Number(y.total)+'" max="'+max+'"></progress>':'')+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="5">Sin pagos fechados para esta selección.</td></tr>'
get('details p').textContent=['Mi jornada · Vacaciones · Nómina','Mi beca · Estatus · Pagos','Postulaciones · Solicitar beca','Panel de dirección · Centro de servicios'][get('#role6').selectedIndex]+' · Wallet · Agenda · Campus'}
el.onchange=draw;draw()
get('#csv').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+[cols.join(','),...filter().map(y=>cols.map(k=>'"'+String(y[k]).replace(/"/g,'""').replace(/^[=+@-]/,"' $&")+'"').join(','))].join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='pagos-avasa.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
}

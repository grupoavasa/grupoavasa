(()=>{
const page=document.body.dataset.page,names={"digital/inicio":"Mi inicio","digital/identidad":"Mi identidad","digital/aplicaciones":"Aplicaciones","digital/seguridad":"Seguridad","digital/certificados":"Certificados","digital/avisos":"Avisos y trámites","beneficios":"Beneficios","talento":"Talento","tutores":"Familias y tutores","comunidad":"Comunidad","convenios":"Convenios","admin/plataformas":"Administrar plataformas","digital/estado":"Estado de servicios"},$=id=>document.getElementById(id),app=$('app'),esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),dt=t=>t?new Date(t.length===10?t+'T12:00':t).toLocaleDateString('es-MX',{dateStyle:'medium'}):'Sin fecha',token=()=>sessionStorage.getItem('avasa.portal.v1')||sessionStorage.getItem('avasa.candidato.v1'),end='https://qslrledujufeeltimwec.supabase.co/functions/v1/',login='/digital/?vista=login&volver='+encodeURIComponent(page)
let d={},offset=0
async function api(op,data={},service='avasa-hub'){
 const h={'Content-Type':'application/json'}
 if(token()&&op!=='public')h.Authorization='Bearer '+token()
 const r=await fetch(end+service,{method:'POST',headers:h,cache:'no-store',body:JSON.stringify({op,...data})})
 const j=await r.json()
 if(!r.ok)throw Error(r.status===401?'Tu sesión venció. Inicia sesión en Llave Digital.':j.error||'No se pudo consultar el servicio.')
 return j
}
const a=(url,t)=>'<a href="'+esc(url)+'">'+esc(t)+'</a>',box=s=>'<div class="box">'+s+'</div>',h=t=>'<h2>'+esc(t)+'</h2>',grid=s=>'<div class="grid">'+s+'</div>',tag=s=>'<span class="tag">'+esc(s)+'</span>'
const cards=list=>grid(list.map(([t,u,desc])=>'<a class="box" href="'+esc(u)+'"><small>'+esc(desc||'Servicio')+'　↗</small><h3>'+esc(t)+'</h3></a>').join(''))
const tools=[['Expediente Digital','/digital/?vista=expediente','Documentos'],['Evolva Academy','https://evolvacademy.mx/llave/','Formación'],['Mi Onex','/onexmobile/mionex/','Telefonía'],['Mi beca','/digital/becarios/','Fundación'],['Portal de empleados','/empleados/','Personal'],['Vacantes','/vacantes/','Empleo'],['Seguimiento','/tramites/','Trámites'],['Centro de atención','/atencion/','Ayuda']]
const panels=[['Nómina de personal','/tesoreria/nomina/','Tesorería'],['Tesorería y seguimiento','/admin/tesoreria/','Beca Leona Vicario'],['Administración general','/admin/','Grupo AVASA'],['Dirección General','/admin/direccion/','Exclusivo'],['Usuarios y roles','/admin/#cuentas','Llave Digital'],['Expedientes','/admin/#expedientes','Documentos'],['Beca Leona Vicario','/admin/#leona','Fundación'],['Becas anteriores','/admin/#becas','Fundación'],['Administrar campus','https://evolvacademy.mx/campus/admin/','Acceso de Evolva'],['Líneas y puntos','/admin/onex/lineas/','Onex'],['Paquetes','/admin/onex/','Onex'],['Contratos y credenciales','/admin/#credenciales','Personal'],['Prensa','/admin/#press','Comunicación'],['Movimientos','/admin/#finanzas','Finanzas'],['Cursos y permisos','/admin/#personal','Personal'],['Empleo','/admin/#jobs','Vacantes'],['Páginas y solicitudes','/admin/#paginas27','Servicios']]
function nav(){
 $('menu').innerHTML='<small>Mi cuenta</small>'+Object.entries(names).filter(([r])=>!r.startsWith('admin')||d.admin||page===r).map(([r,t])=>(r==='beneficios'?'<small>Comunidad</small>':'')+'<a '+(r===page?'class="active" aria-current="page"':'')+' href="/'+r+'/">'+esc(t)+'</a>').join('')+a('/digital/app/','App AVASA Digital')+a('/prensa/','Sala de prensa')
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
function privateView(){
 const items=d.items.filter(x=>x.estado!=='retirado'),avisos=[...items,...d.posts.filter(x=>x.tipo==='aviso')].sort((a,b)=>b.created_at.localeCompare(a.created_at))
 if(page==='digital/inicio')return hero('Hola, '+d.name,(d.staff?'Personal activo':'Cuenta personal')+' · '+d.docs.length+' documentos de estudios')+cards([...(d.staff?[['Mi nómina','/tesoreria/nomina/','Tesorería']]:[]),['App AVASA Digital','/digital/app/','Instalar'],tools[0],tools[1],tools[2],d.staff?tools[4]:tools[3],['Credenciales','/digital/identidad/','Identidad'],['Buzón','/digital/avisos/','Avisos']].concat(d.admin?[['Administrar plataformas','/admin/plataformas/','Administración']]:[]))+h('Actividad reciente')+entries(avisos.slice(0,4))+(d.applications.length?h('Fundación AVASA')+grid(d.applications.map(x=>box(tag(x.estado)+'<h3>'+esc(x.folio)+'</h3>'+a('/digital/becarios/','Consultar mi beca'))).join(''))+pay():'')+(d.mobile.length?h('Mi Onex')+grid(d.mobile.map(x=>box(tag(x.estado)+'<h3>Línea · '+esc(String(x.numero).slice(-4))+'</h3>'+esc(x.gb)+' GB · '+currency(x.saldo)+'<p>Vigencia · '+dt(x.vence)+'</p>')).join(''))+box('Puntos Onex · '+d.benefits.reduce((n,x)=>n+Number(x.puntos),0)):'')+form()
 if(page==='digital/avisos')return hero('Buzón personal','Avisos, cursos asignados y respuestas de Dirección General')+form()+entries(avisos)
 if(page==='digital/aplicaciones')return hero('Mis aplicaciones','Cada servicio comprueba tus permisos al entrar.')+cards([...tools,['Mi nómina','/tesoreria/nomina/','Personal'],['Becas y servicios','/becas/','Fundación'],['Transparencia','/transparencia/','Informes y solicitudes']])+h('Accesos disponibles')+box('Personal · '+(d.staff?'Activo':'Sin vínculo activo')+'<br>Solicitudes de beca · '+d.applications.length+'<br>Líneas vinculadas · '+d.mobile.length)
 if(page==='digital/identidad'){
 let list=[]
 if(d.card?.codigo)list.push([d.card.puesto||'Empleado','https://grupoavasa.mx/credencial/#'+encodeURIComponent(d.card.codigo),'Vence el '+dt(d.card.vence)])
 for(const x of d.applications)if(x.vigente&&x.codigo&&x.estado==='Aprobada')list.push(['Fundación AVASA','https://grupoavasa.mx/digital/becarios/?credencial='+encodeURIComponent(x.codigo),x.folio])
 return hero(d.name,d.numero?'Empleado '+d.numero:'Cuenta personal')+h('Credenciales emitidas')+(list.length?grid(list.map(([n,u,t])=>box('<h3>'+esc(n)+'</h3>'+esc(t)+qr(u)+a(u,'Verificar credencial'))).join('')):box('Sin credenciales vigentes para mostrar.'))+cards([tools[4],tools[3],['Credencial de estudiante','https://evolvacademy.mx/campus/','Evolva']])
 }
 if(page==='digital/seguridad')return hero('Seguridad de mi cuenta','Consulta tus accesos y cierra la sesión al terminar en equipos compartidos.')+cards([['Mi cuenta','/empleados/gestion/#cuenta','Personal'],['Ayuda con mi acceso','/atencion/','Soporte'],['Privacidad','/privacidad-biometrica/','Identidad'],['Servicios','/digital/aplicaciones/','Aplicaciones']])+form()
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
 return hero('Control de plataformas','Dirección General · '+dt(new Date().toISOString()))+cards(panels)+h('Resumen de registros')+grid(stats.map((t,i)=>box('<small>'+t+'</small><br><strong>'+d.totals[i]+'</strong><progress value="'+d.totals[i]+'" max="'+Math.max(...d.totals,1)+'"></progress>')).join(''))+'<button id="report">Imprimir informe o guardar PDF</button>'+h('Comunicación y cursos')+'<form class="box" id="publish"><label>Destino<select name="kind" id="kind">'+Object.entries({aviso:'Aviso a todos',curso:'Curso para un empleado',mensaje:'Mensaje para un empleado',beneficios:'Beneficios',talento:'Talento',tutores:'Tutores',convenios:'Convenios',comunidad:'Comunidad',estado:'Estado de servicios'}).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><label hidden id="target">Número de empleado<input name="number" type="number" min="1"></label><label>Título<input required name="title" maxlength="140"></label><label>Contenido<textarea required name="detail" maxlength="1600"></textarea></label><label>Enlace de AVASA o Evolva<input name="link" maxlength="500" placeholder="https://evolvacademy.mx/llave/"></label><p id="scope">Publicación visible para todos. No incluyas datos personales.</p><button>Guardar y publicar</button></form>'+h('Solicitudes y publicaciones')+'<input id="filter" type="search" placeholder="Filtrar esta página por folio, tipo o título" aria-label="Filtrar registros"><div id="rows">'+entries(d.items,true)+'</div><button data-page="-50" '+(!offset?'disabled':'')+'>Anterior</button><button data-page="50" '+(d.items.length<50?'disabled':'')+'>Siguiente</button>'
}
function notify(t){$('alert').textContent=t;$('alert').scrollIntoView({block:'center'})}
async function render(){
 try{
 if(!sections[page]&&!token()){location.replace(login);return}
 if(sections[page])d=await api('public')
 else if(page==='admin/plataformas')d=await api('admin',{offset})
 else d=await api('home')
 nav()
 app.innerHTML=sections[page]?publicView():page==='admin/plataformas'?admin():privateView()
 if($('kind')){
 $('kind').onchange=()=>{const priv=['curso','mensaje'].includes($('kind').value);$('target').hidden=!priv;$('publish').elements.number.required=priv;$('scope').textContent=priv?'Se enviará al buzón del empleado indicado.':'Publicación visible para todos. No incluyas datos personales.'}
 $('report').onclick=()=>print()
 $('filter').oninput=e=>$('rows').innerHTML=entries(d.items.filter(x=>[x.id,x.tipo,x.titulo].join(' ').toLowerCase().includes(e.target.value.toLowerCase())),true)
 }
 }catch(e){app.innerHTML=box(esc(e.message)+'<p>'+a(login,'Volver a Llave Digital')+' · '+a('/admin/','Administración')+'</p>')}
}
app.onsubmit=async e=>{
 e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true
 try{const r=await api(f.id,Object.fromEntries(new FormData(f)));offset=0;await render();notify('Registro guardado · Folio '+r.id)}catch(err){notify(err.message)}finally{b.disabled=false}
}
app.onclick=async e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.page){offset=Math.max(0,offset+Number(b.dataset.page));await render();$('rows')?.scrollIntoView();return}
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
 const route=[[/certifica|constancia/,['Estudios','/digital/certificados/']],[/curso|evolva/,tools[1]],[/pago|beca/,tools[3]],[/gb|saldo|onex/,tools[2]],[/vacacion|prestamo|nomina/,tools[4]],[/vacante|empleo/,tools[5]],[/tramite|folio/,tools[6]],[/vivienda|inmobili|proyecto/,['Proyectos','/proyectos/']]].find(([re])=>re.test(q))
 let text=''
 if(/pago|beca/.test(q)&&d.payments?.length)text=d.payments.slice(0,3).map(x=>dt(x.mes)+' · '+x.estado+' · '+currency(x.monto)).join(' / ')
 else if(/gb|saldo/.test(q)&&d.mobile?.length)text=d.mobile.map(x=>x.gb+' GB · '+currency(x.saldo)).join(' / ')
 else if(/curso/.test(q)&&d.docs)text=d.items.filter(x=>x.tipo==='curso'&&x.estado==='activo').map(x=>x.titulo).join(', ')
 if(!route&&$('ticket')){$('ticket').open=true;$('request').elements.title.value=e.target.querySelector('input').value.slice(0,140);$('ticket').scrollIntoView()}
 $('answer').innerHTML=esc(text)+' '+a(...(route?[route[1][1],route[1][0]]:['/atencion/','Centro de atención']))
}
nav();render();window.onpageshow=e=>{if(e.persisted)location.reload()}
})()
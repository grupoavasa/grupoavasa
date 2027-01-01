(()=>{
if(top!==self||document.querySelector('av-navegacion'))return
const path=location.pathname.replace(/index\.html$/,''),catalog={"/mi-avasa/agenda/":"Agenda","/mi-avasa/favoritos/":"Favoritos","/mi-avasa/actividad/":"Actividad","/mi-avasa/mensajes/":"Mensajes","/mi-avasa/dispositivos/":"Dispositivos","/mi-avasa/preferencias/":"Preferencias","/mi-avasa/beneficios/":"Beneficios","/mi-avasa/metas/":"Metas","/mi-avasa/soporte/":"Soporte","/mi-avasa/centro-de-pagos/":"Mis pagos","/mi-avasa/campus/":"Campus","/firma/":"Firma institucional","/citas/":"Citas","/directorio/":"Directorio","/auditoria/":"Auditoría","/compras/":"Compras","/patrimonio/":"Patrimonio","/presupuesto/":"Presupuesto","/expedientes/":"Expedientes","/comunicacion/":"Comunicación interna","/encuestas/":"Encuestas","/emergencias/":"Emergencias","/organigrama/":"Organigrama","/mi-avasa/":"Mi AVASA","/admin/servicios/":"Centro de servicios","/digital/wallet/":"AVASA Wallet","/digital/personal/":"Mi jornada","/admin/control/":"Panel de control","/fundacion/programas/":"Programas y donativos","/digital/app/":"App AVASA Digital","/tesoreria/nomina/":"Nómina","/becas/":"Becas","/becas/resultados/":"Resultados","/becas/calendario/":"Calendario de pagos","/becas/convocatorias/":"Convocatorias","/becas/estadisticas/":"Estadísticas de becas","/becas/buscador/":"Buscar escuela","/becas/aclaraciones/":"Aclaraciones","/becas/renovacion/":"Renovación","/tesoreria/":"Tesorería AVASA","/padron/":"Padrón estadístico","/admin/tesoreria/":"Tesorería y seguimiento","/becas/familias/":"Acceso de tutores","/admin/direccion/":"Dirección","/admin/":"Administración","/admin/onex/":"Onex Mobile","/admin/onex/lineas/":"Líneas Onex","/admin/plataformas/":"Administrar plataformas","/admin/rh/":"Recursos Humanos","/admin/tecnologia/":"Tecnología","/alexisoto/":"Alexis Soto","/alianzas/":"Alianzas","/asistencia/":"Asistencia QR","/atencion/":"Centro de atención","/aurora-residencial/":"AURORA Residencial","/avasaconstructora/contacto/":"Contacto","/avasaconstructora/desarrollos/":"Desarrollos","/avasaconstructora/documentos/":"Documentos PDF","/avasaconstructora/":"AVASA Constructora","/avasadesarrollos/":"AVASA Desarrollos Inmobiliarios","/beneficios/":"Beneficios","/biblioteca/":"Biblioteca","/clientes/":"Portal de clientes","/comunidad/":"Comunidad","/contacto/":"Contacto","/convenios/":"Convenios","/convocatorias/":"Convocatorias","/credencial/":"Verificar credencial","/cursos/":"Cursos de Evolva Academy","/denuncias/":"Canal de denuncias","/digital/aplicaciones/":"Aplicaciones","/digital/avisos/":"Avisos y trámites","/digital/becarios/anterior/":"Portal de becarios","/digital/becarios/":"Portal de becarios","/digital/certificados/":"Certificados","/digital/estado/":"Estado de servicios","/digital/identidad/":"Mi identidad","/digital/inicio/":"Mi inicio","/digital/seguridad/":"Seguridad","/divisiones/":"Divisiones","/documentos/":"Documentos","/empleados/gestion/":"Gestiones de empleados","/empleados/":"Empleados","/en/":"Grupo AVASA","/estado/":"Estado de los servicios","/eventos/":"Agenda de eventos","/fundacion/becas/anterior/":"Beca Fundación AVASA","/fundacion/becas/":"Beca Leona Vicario","/fundacion/becas/privacidad/":"Aviso de privacidad","/fundacion/becas/reglas/":"Reglas de operación","/fundacion/":"Fundación AVASA","/gobierno-corporativo/":"Gobierno corporativo","/impacto-social/":"Impacto social","/":"Grupo AVASA","/inversionistas/":"Inversionistas","/licitaciones/":"Licitaciones","/mapa-del-sitio/":"Mapa del sitio","/normatividad/":"Normatividad","/nosotros/":"Nosotros","/onexmobile/atencion/":"Atención a clientes","/onexmobile/beneficios/":"Beneficios AVASA","/onexmobile/calculadora/":"Calculadora de datos","/onexmobile/comparador/":"Comparar paquetes","/onexmobile/guia/":"Guía de Mi Onex","/onexmobile/":"Onex Mobile","/onexmobile/linea-nueva/":"Línea nueva","/onexmobile/mionex/ayuda/":"Ayuda","/onexmobile/mionex/consumos/":"Consumos","/onexmobile/mionex/":"Mi Onex","/onexmobile/mionex/movimientos/":"Movimientos","/onexmobile/mionex/paquetes/":"Paquetes","/onexmobile/mionex/recargas/":"Recargas","/onexmobile/mionex/servicios/":"Servicios","/onexmobile/paquetes/":"Paquetes de prepago","/onexmobile/portabilidad/":"Portabilidad","/onexmobile/recargas/":"Recargas","/onexmobile/sim/":"SIM física o eSIM","/operaciones/":"Centro de operaciones","/prensa/comunicado/":"Comunicado","/prensa/":"Prensa","/privacidad-biometrica/":"Aviso de privacidad biométrica","/proveedores/":"Proveedores","/seguridad/":"Seguridad digital","/sellodigital/":"Verificar sello digital","/servicios/":"Servicios en línea","/simulador/":"Simulador de vivienda","/sustentabilidad/":"Sustentabilidad","/talento/":"Talento","/torre-ambar-14/":"Torre Ámbar 14","/tramites/":"Mis trámites","/transparencia/":"Transparencia","/tutores/":"Familias y tutores","/universidad/":"Universidad Corporativa","/vacantes/":"Vacantes","/vacantes/perfil/":"Mi cuenta","/vacantes/postular/":"Postulantes","/verificar/":"Verificar documentos","/vision/":"Visión","/digital/":"Llave Digital"},defaults=[{"group":"Grupo","url":"/nosotros/","label":"Nosotros"},{"group":"Grupo","url":"/divisiones/","label":"Divisiones"},{"group":"Grupo","url":"/gobierno-corporativo/","label":"Gobierno corporativo"},{"group":"Grupo","url":"/prensa/","label":"Prensa"},{"group":"Grupo","url":"/transparencia/","label":"Transparencia"},{"group":"Grupo","url":"/contacto/","label":"Contacto"},{"group":"Proyectos","url":"/avasaconstructora/desarrollos/","label":"Desarrollos"},{"group":"Proyectos","url":"/aurora-residencial/","label":"AURORA Residencial"},{"group":"Proyectos","url":"/torre-ambar-14/","label":"Torre Ámbar 14"},{"group":"Proyectos","url":"/avasadesarrollos/","label":"AVASA Desarrollos Inmobiliarios"},{"group":"Proyectos","url":"/avasaconstructora/","label":"AVASA Constructora"},{"group":"Comunidad","url":"/fundacion/","label":"Fundación AVASA"},{"group":"Comunidad","url":"/fundacion/becas/","label":"Beca Leona Vicario"},{"group":"Comunidad","url":"/tutores/","label":"Familias y tutores"},{"group":"Comunidad","url":"/beneficios/","label":"Beneficios"},{"group":"Comunidad","url":"/cursos/","label":"Cursos de Evolva Academy"},{"group":"Comunidad","url":"/vacantes/","label":"Vacantes"},{"group":"Servicios","url":"/servicios/","label":"Servicios en línea"},{"group":"Servicios","url":"/tramites/","label":"Mis trámites"},{"group":"Servicios","url":"/atencion/","label":"Centro de atención"},{"group":"Servicios","url":"/proveedores/","label":"Proveedores"},{"group":"Servicios","url":"/licitaciones/","label":"Licitaciones"},{"group":"Servicios","url":"/onexmobile/","label":"Onex Mobile"},{"group":"Servicios","url":"/verificar/","label":"Verificar documentos"},{"group":"Portales","url":"/digital/inicio/","label":"Mi inicio"},{"group":"Portales","url":"/digital/becarios/","label":"Portal de becarios"},{"group":"Portales","url":"/empleados/","label":"Empleados"},{"group":"Portales","url":"/onexmobile/mionex/","label":"Mi Onex"},{"group":"Portales","url":"/admin/","label":"Administración"},{"group":"Comunidad","url":"/becas/","label":"Portal de becas"},{"group":"Servicios","url":"/tesoreria/","label":"Tesorería AVASA"},{"group":"Portales","url":"/admin/tesoreria/","label":"Administrar becas"},{"group":"Portales","url":"/tesoreria/nomina/","label":"Nómina"},{"group":"Portales","url":"/digital/app/","label":"App AVASA Digital"},{"group":"Portales","url":"/digital/wallet/","label":"AVASA Wallet"},{"group":"Portales","url":"/digital/personal/","label":"Mi jornada"},{"group":"Portales","url":"/admin/control/","label":"Panel de control"},{"group":"Comunidad","url":"/fundacion/programas/","label":"Programas y donativos"},{"url":"/firma/","label":"Firma institucional","group":"Portales"},{"url":"/citas/","label":"Citas","group":"Servicios"},{"url":"/directorio/","label":"Directorio","group":"Grupo"},{"url":"/auditoria/","label":"Auditoría","group":"Portales"},{"url":"/compras/","label":"Compras","group":"Portales"},{"url":"/patrimonio/","label":"Patrimonio","group":"Portales"},{"url":"/presupuesto/","label":"Presupuesto","group":"Portales"},{"url":"/expedientes/","label":"Expedientes","group":"Portales"},{"url":"/comunicacion/","label":"Comunicación interna","group":"Comunidad"},{"url":"/encuestas/","label":"Encuestas","group":"Comunidad"},{"url":"/emergencias/","label":"Emergencias","group":"Comunidad"},{"url":"/organigrama/","label":"Organigrama","group":"Grupo"},{"url":"/mi-avasa/","label":"Mi AVASA","group":"Portales"},{"url":"/admin/servicios/","label":"Centro de servicios","group":"Portales"},{"group":"Mi AVASA","url":"/mi-avasa/agenda/","label":"Agenda"},{"group":"Mi AVASA","url":"/mi-avasa/favoritos/","label":"Favoritos"},{"group":"Mi AVASA","url":"/mi-avasa/actividad/","label":"Actividad"},{"group":"Mi AVASA","url":"/mi-avasa/mensajes/","label":"Mensajes"},{"group":"Mi AVASA","url":"/mi-avasa/dispositivos/","label":"Dispositivos"},{"group":"Mi AVASA","url":"/mi-avasa/preferencias/","label":"Preferencias"},{"group":"Mi AVASA","url":"/mi-avasa/beneficios/","label":"Beneficios"},{"group":"Mi AVASA","url":"/mi-avasa/metas/","label":"Metas"},{"group":"Mi AVASA","url":"/mi-avasa/soporte/","label":"Soporte"},{"group":"Mi AVASA","url":"/mi-avasa/centro-de-pagos/","label":"Mis pagos"},{"group":"Mi AVASA","url":"/mi-avasa/campus/","label":"Campus"}]
if(!catalog[path]||path==='/digital/')return
const host=document.createElement('av-navegacion'),root=host.attachShadow({mode:'open'}),$=s=>root.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const english=path==='/en/'||document.documentElement.lang==='en',t=(a,b)=>english?b:a
const gate=document.querySelector(path==='/admin/'?'#work':path==='/empleados/gestion/'?'#inside':path.startsWith('/onexmobile/mionex/')?'#cuenta':path.startsWith('/admin/onex/')?'#panel':'#never')
const editor=path==='/admin/plataformas/',compact=!document.querySelector('header.gn')&&!!document.querySelector('body>header,body>nav')
let config={pages:{},links:defaults},revision
const api=async(op,params={})=>{
 const headers={'Content-Type':'application/json'}
 if(op==='save')headers.Authorization='Bearer '+(sessionStorage.getItem('avasa.portal.v1')||sessionStorage.getItem('avasa.candidato.v1')||'')
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-sitio',{method:'POST',cache:'no-store',headers,body:JSON.stringify({op,...params})})
 const d=await r.json();if(!r.ok)throw Error(d.error||'Revisa tu sesión y tus permisos.');return d
}
function groupLinks(links){
 const groups=new Map()
 for(const l of links){if(!groups.has(l.group))groups.set(l.group,[]);groups.get(l.group).push(l)}
 return [...groups]
}
function link(l){return '<a href="'+esc(l.url)+'" '+(l.url===path?'aria-current="page"':'')+'>'+esc(l.label)+' <span>↗</span></a>'}
function feature(p){return !p||!(p.title||p.text||p.cta)?'':'<div class="notice"><div><strong>'+esc(p.title)+'</strong><div>'+esc(p.text)+'</div></div>'+(p.cta?link({url:p.url,label:p.cta}):'')+'</div>'}
const foundation={"/fundacion/": {"title": "Fundación AVASA", "text": "Conoce nuestros programas educativos y comparte propuestas para mejorar tu colonia en Ciudad Juárez.", "cta": "Conocer la beca", "url": "/fundacion/becas/"}, "/fundacion/programas/": {"title": "Programas y donativos", "text": "Consulta las iniciativas de Fundación AVASA y las formas de participar.", "cta": "Ver estadísticas", "url": "/becas/estadisticas/"}, "/fundacion/becas/": {"title": "Beca para secundaria y preparatoria", "text": "Para estudiantes menores de edad inscritos en escuelas públicas de los 32 estados de México.", "cta": "Iniciar registro", "url": "/digital/becarios/"}, "/fundacion/becas/reglas/": {"title": "Reglas de operación", "text": "Consulta la cobertura, los requisitos y los criterios de selección de la Beca Leona Vicario.", "cta": "Ver convocatoria", "url": "/fundacion/becas/"}, "/fundacion/becas/privacidad/": {"title": "Aviso de privacidad", "text": "Conoce cómo se utilizan y protegen los datos del estudiante y de su representante.", "cta": "Centro de atención", "url": "/atencion/"}, "/fundacion/becas/anterior/": {"title": "Solicitud anterior", "text": "Consulta tu expediente del programa anterior de Fundación AVASA.", "cta": "Convocatoria actual", "url": "/fundacion/becas/"}, "/digital/becarios/": {"title": "Portal de becarios", "text": "Consulta tu solicitud, tus documentos y tus pagos de la Beca Leona Vicario.", "cta": "Ver calendario", "url": "/becas/calendario/"}, "/digital/becarios/anterior/": {"title": "Portal de becarios anterior", "text": "Accede a los datos de tu beca del programa anterior.", "cta": "Portal actual", "url": "/digital/becarios/"}, "/becas/": {"title": "Becas de Fundación AVASA", "text": "Encuentra los requisitos, consulta las fechas y da seguimiento a tu solicitud.", "cta": "Ver convocatoria", "url": "/fundacion/becas/"}, "/becas/aclaraciones/": {"title": "Aclaraciones", "text": "Solicita una corrección y conserva el folio para consultar la respuesta.", "cta": "Ir a mi beca", "url": "/digital/becarios/"}, "/becas/buscador/": {"title": "Busca tu escuela", "text": "Consulta los datos de la escuela con su clave de centro de trabajo de diez caracteres.", "cta": "Ver requisitos", "url": "/fundacion/becas/"}, "/becas/calendario/": {"title": "Calendario de pagos", "text": "Revisa las fechas publicadas por Tesorería y consulta tus pagos en el portal.", "cta": "Ir a mi beca", "url": "/digital/becarios/"}, "/becas/convocatorias/": {"title": "Convocatorias", "text": "Consulta los programas de apoyo, las fechas y los requisitos de registro.", "cta": "Beca Leona Vicario", "url": "/fundacion/becas/"}, "/becas/estadisticas/": {"title": "Estadísticas de becas", "text": "Consulta el avance de las asignaciones y la distribución por estado.", "cta": "Ver convocatoria", "url": "/fundacion/becas/"}, "/becas/familias/": {"title": "Familias y tutores", "text": "Solicita autorización para consultar la beca del estudiante que representas.", "cta": "Consultar reglas", "url": "/fundacion/becas/reglas/"}, "/becas/renovacion/": {"title": "Renovación anual", "text": "Prepara tu constancia de inscripción vigente y revisa el estado de tu renovación.", "cta": "Ir a mi beca", "url": "/digital/becarios/"}, "/becas/resultados/": {"title": "Resultados", "text": "Consulta el estado de tu solicitud de forma privada con Llave Digital.", "cta": "Ir a mi beca", "url": "/digital/becarios/"}}
const faKey=u=>'/contenido'+u
function applyCover(){
 const x=config.pages[faKey(path)]
 if(!foundation[path]||!x)return
 const title=document.querySelector('#fa-title'),copy=document.querySelector('#fa-copy'),action=document.querySelector('#fa-action')||document.querySelector('.landing #start')
 if(title)title.textContent=x.title||foundation[path].title
 if(copy)copy.textContent=x.text||foundation[path].text
 if(action){action.textContent=(x.cta||foundation[path].cta)+' →';action.href=path==='/fundacion/becas/'&&x.url==='/digital/becarios/'?'/digital/becarios/?registro=1':x.url}
}
function refresh(){
 const selected=root.querySelector('[data-open][aria-expanded="true"]')?.dataset.open||'all'
 const groups=groupLinks(config.links)
 $('#groups').innerHTML=groups.slice(0,6).map(([n],i)=>'<button data-open="'+i+'" aria-expanded="false">'+esc(n)+'　⌄</button>').join('')
 $('#notice').innerHTML=['/empleados/','/mi-avasa/','/digital/app/'].includes(path)?'':feature(config.pages[path])
 if(!$('#tray').hidden&&!$('#q').value)show(groups[Number(selected)]?selected:'all')
}
function close(){ $('#tray').hidden=true;root.querySelectorAll('[data-open]').forEach(b=>b.setAttribute('aria-expanded','false')) }
function show(key){
 close()
 const tray=$('#tray'),groups=groupLinks(config.links)
 tray.style.top=$('.bar').offsetHeight+'px';tray.hidden=false
 const active=$('[data-open="'+key+'"]')
 if(active)active.setAttribute('aria-expanded','true')
 $('#q').value=''
 $('#sets').innerHTML=groups.map(([n,ls],i)=>key==='all'||String(i)===key?'<section><strong>'+esc(n)+'</strong>'+ls.map(link).join('')+'</section>':'').join('')
 $('#sets').className=key==='all'?'':'single'
}
async function mount(){
 if(host.isConnected)return
 const css=document.createElement('link');css.rel='stylesheet';css.href='/av/estilo27.css?v=300';document.head.append(css)
 root.innerHTML='<link rel="stylesheet" href="/av/nav27.css?v=mi6b"><div class="bar '+(compact?'compact':'')+'"><a href="/" class="brand" aria-label="Grupo AVASA"><img src="/logo.webp" alt="Grupo AVASA"><span class="whitebrand" hidden>GRUPO <b>avasa</b></span></a><nav id="groups"></nav><button data-open="all" aria-expanded="false" class="all">☰　'+t('AVA · Buscar','Search')+'</button><a class="digital" href="/mi-avasa/">Mi AVASA ↗</a></div><div hidden id="tray"><div class="find"><input id="q" type="search" placeholder="'+t('Buscar servicios, empresas y trámites','Search services and pages')+'" aria-label="'+t('Buscar','Search')+'"><button id="close" aria-label="'+t('Cerrar','Close')+'">✕</button></div><div id="sets"></div></div><div id="notice"></div><div id="edit"></div>'
 const old=document.querySelector('header.gn#inicio');if(old){old.removeAttribute('id');host.id='inicio'}
 document.body.prepend(host)
 document.body.classList.add('av-unificado')
 refresh()
 $('#sets').addEventListener('click',e=>{if(e.target.closest('a'))close()})
 $('#close').onclick=()=>{close();$('.all').focus()}
 $('.bar').addEventListener('click',e=>{const b=e.target.closest('button[data-open]');if(b)e.stopPropagation();if(b)b.getAttribute('aria-expanded')==='true'?close():show(b.dataset.open);if(e.target.closest('a'))close()})
 $('#q').placeholder=t('AVA · ¿Qué necesitas? Busca un trámite','Search services')
 $('#q').oninput=e=>{
 const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 let q=norm(e.target.value.trim())
 const intent=[[/vacacion|horario|dias libres/,'mi jornada'],[/pago de beca|becario|mi beca/,'becarios'],[/recibo|sueldo|salario|clabe/,'nomina'],[/cartera|documentos personales|wallet/,'wallet'],[/donar|donativo/,'programas y donativos'],[/vacante|empleo/,'vacantes'],[/hablar|ayuda|aclaracion/,'atencion']]
 q=intent.find(([re])=>re.test(q))?.[1]||q
 if(!q)return show('all')
 const list=[...config.links,...Object.entries(catalog).map(([url,label])=>({url,label,group:''}))]
 const seen=new Set()
 $('#sets').className='single'
 $('#sets').innerHTML=list.filter(l=>norm(l.group+' '+l.label+' '+l.url).includes(q)&&!seen.has(l.url)&&seen.add(l.url)).map(link).join('')||t('Sin coincidencias','No matches')
 }
 try{
 window.avSiteReading=true;const r=await api('read');revision=r.revision
 config={pages:r.contenido.pages||{},links:r.contenido.links?.length?r.contenido.links:defaults}
 applyCover()
 const syncPie=()=>window.pieAv.update(config.pages);if(window.pieAv)syncPie();else window.addEventListener("pie-disponible",syncPie,{once:true})
 if(r.contenido.links?.length||r.contenido.pages?.[path])refresh()
 if(editor){
const target=document.getElementById('app')
if(document.querySelector('#publish'))initEdit()
else if(target){const watch=new MutationObserver(()=>{if(document.querySelector('#publish')){watch.disconnect();initEdit()}});watch.observe(target,{childList:true,subtree:true})}
}
 }catch{if(editor)$('#edit').textContent='Configuración del sitio no disponible. Recarga para intentar de nuevo.'}
}
document.addEventListener('click',e=>{if(host.isConnected&&!e.composedPath().includes(host))close()})
document.addEventListener('keydown',e=>{if(host.isConnected&&e.key==='Escape'&&!$('#tray').hidden){close();$('.all').focus()}})
function sync(){if(gate&&gate.hidden){host.remove();document.body.classList.remove('av-unificado')}else mount()}
if(gate)new MutationObserver(sync).observe(gate,{attributes:true,attributeFilter:['hidden']})
sync()

function initEdit(){
 Object.assign(catalog,{'/empleados/':'Portal de empleados','/empleados/gestion/':'Gestión de personal','/proveedores/':'Proveedores','/mi-avasa/':'Mi AVASA','/digital/app/':'Aplicación Android'})
 const draft=structuredClone(config),options=Object.entries(catalog).filter(([u])=>!u.includes('/mionex/')&&!['/digital/','/admin/'].includes(u))
 const select=items=>items.map(([u,n])=>'<option value="'+esc(u)+'">'+esc(n)+' · '+esc(u)+'</option>').join('')
 $('#edit').innerHTML=`<details id="sitio"><summary>Editar sitio y menú</summary>
 <p>Los cambios se publican en las páginas con el menú de Grupo AVASA. Los avisos son públicos. Evita datos personales.</p>
 <div class="cols"><div><h3>Contenido por página</h3><p>Gestiona los avisos, botones y destinos públicos. Para editar secciones y solicitudes usa <a href="/admin/#paginas27">Páginas y solicitudes</a>.</p><p><a href="/admin/#leona">Becas</a> · <a href="/admin/servicios/">Servicios y proveedores</a> · <a href="/admin/rh/">Personal</a> · <a href="/admin/control/">Programas y presupuesto</a></p>
 <label>Página<select id="page">${select(options)}</select></label>
 <label>Título<input maxlength="100" id="title"></label><label>Texto<textarea rows="4" maxlength="420" id="text"></textarea></label>
 <label>Texto del botón<input id="cta" maxlength="45"></label><label>Destino<select id="url">${select(Object.entries(catalog))}</select></label>
 <button id="clear">Quitar aviso</button></div>
 <div><h3>Menú principal</h3><label>Enlace<select id="choose"></select></label>
 <label>Grupo<input maxlength="32" id="group" list="known"></label><datalist id="known"></datalist>
 <label>Nombre<input maxlength="48" id="label"></label><label>Destino<select id="dest">${select(Object.entries(catalog))}</select></label>
 <div class="buttons"><button id="add">Añadir</button><button id="up">Subir</button><button id="down">Bajar</button><button id="del">Quitar</button></div></div></div>
 <details id="foundation"><summary>Fundación AVASA y becarios</summary>
 <p><a href="/admin/#leona">Solicitudes y expedientes</a> · <a href="/admin/tesoreria/">Pagos y calendario</a> · <a href="/admin/control/">Programas</a> · <a href="/admin/#becas">Becas anteriores</a></p>
 <label>Portada<select id="faPage">${select(Object.entries(foundation).map(([u,x])=>[u,x.title]))}</select></label>
 <label>Título<input id="faTitle" maxlength="100"></label><label>Descripción<textarea id="faText" maxlength="420"></textarea></label>
 <label>Botón<input id="faCta" maxlength="45"></label><label>Destino<select id="faDest">${select(Object.entries(catalog))}</select></label>
 <button id="faReset">Restablecer portada</button><p id="faPreview"></p></details>
 <details id="footEdit"><summary>Pie de página institucional</summary><div id="pieFields"></div></details><h3>Vista previa</h3><div id="preview"></div><div id="sample"></div>
 <div class="buttons"><button id="save">Publicar cambios</button><button id="undo">Descartar borrador</button><button id="restore">Restablecer menú</button></div><p role="status" id="feedback"></p></details>`
 $('#page').value='/'
 const faPath=()=>$('#faPage').value,faFields={title:'#faTitle',text:'#faText',cta:'#faCta',url:'#faDest'}
 function faLoad(){
 const u=faPath(),d=draft.pages[faKey(u)]||foundation[u]
 for(const [key,id] of Object.entries(faFields))$(id).value=d[key]
 $('#faPreview').textContent=d.title+' · '+d.text+' · '+d.cta
 }
 for(const id of Object.values(faFields))$(id).oninput=()=>{
 const d=Object.fromEntries(Object.entries(faFields).map(([k,s])=>[k,$(s).value]))
 draft.pages[faKey(faPath())]=d
 $('#faPreview').textContent=d.title+' · '+d.text+' · '+d.cta
 }
 $('#faPage').onchange=faLoad
 $('#faReset').onclick=()=>{delete draft.pages[faKey(faPath())];faLoad()}
 faLoad()
 if(location.hash==='#fundacion'){$('#sitio').open=true;$('#foundation').open=true;$('#foundation').scrollIntoView()}
 const editPie=()=>window.pieAv.edit($('#pieFields'),draft,catalog)
 if(window.pieAv)editPie();else window.addEventListener('pie-disponible',editPie,{once:true})
 if(location.hash==='#pie'){$('#sitio').open=true;$('#footEdit').open=true}
 if(location.hash==='#personal'){$('#sitio').open=true;$('#page').value='/empleados/'}
 if(location.hash==='#sitio')$('#sitio').open=true
 const keys=['title','text','cta','url'],current=()=>$('#page').value
 function preview(){
 $('#preview').innerHTML=feature(draft.pages[current()])
 $('#sample').innerHTML=groupLinks(draft.links).map(([n,ls])=>'<p><strong>'+esc(n)+'</strong> · '+ls.map(l=>esc(l.label)).join(' / ')+'</p>').join('')
 }
 function loadPage(){
 const p=draft.pages[current()]||{url:'/'}
 for(const k of keys)$('#'+k).value=p[k]||''
 preview()
 }
 for(const k of keys)$('#'+k).oninput=()=>{
 const p=Object.fromEntries(keys.map(k=>[k,$('#'+k).value]))
 draft.pages[current()]=p;preview()
 }
 $('#page').onchange=loadPage
 $('#clear').onclick=()=>{delete draft.pages[current()];loadPage()}
 const index=()=>Number($('#choose').value)
 function loadLinks(i){
 $('#choose').innerHTML=draft.links.map((l,j)=>'<option value="'+j+'">'+esc(l.group+' / '+l.label)+'</option>').join('')
 $('#known').innerHTML=[...new Set(draft.links.map(l=>l.group))].map(n=>'<option value="'+esc(n)+'"></option>').join('')
 $('#choose').value=String(i)
 const l=draft.links[i]
 $('#group').value=l.group;$('#label').value=l.label;$('#dest').value=l.url
 preview()
 }
 $('#choose').onchange=()=>loadLinks(index())
 for(const id of ['group','label','dest'])$('#'+id).oninput=()=>{
 const l=draft.links[index()]
 l[id==='dest'?'url':id]=$('#'+id).value
 $('#choose').selectedOptions[0].textContent=l.group+' / '+l.label
 preview()
 }
 $('#add').onclick=()=>{if(draft.links.length<100){draft.links.push({group:$('#group').value,label:'Inicio',url:'/'});loadLinks(draft.links.length-1)}}
 $('#del').onclick=()=>{if(draft.links.length>1){draft.links.splice(index(),1);loadLinks(0)}}
 for(const [key,delta] of [['up',-1],['down',1]])$('#'+key).onclick=()=>{
 const i=index(),j=i+delta
 if(j<0||j>=draft.links.length)return
 draft.links.splice(j,0,...draft.links.splice(i,1));loadLinks(j)
 }
 $('#restore').onclick=()=>{draft.links=structuredClone(defaults);loadLinks(0)}
 $('#undo').onclick=()=>{Object.assign(draft,structuredClone(config));editPie();faLoad();loadPage();loadLinks(0);$('#feedback').textContent='Borrador descartado.'}
 $('#save').onclick=async()=>{
 const b=$('#save');b.disabled=true
 try{
 const r=await api('save',{revision,contenido:draft})
 revision=r.revision;config=r.contenido;refresh();window.pieAv?.update(config.pages)
 $('#feedback').textContent='Publicado. Las páginas mostrarán la nueva configuración al abrirse.'
 }catch(e){$('#feedback').textContent=e.message}finally{b.disabled=false}
 }
 loadPage();loadLinks(0)
}
})()
;(()=>{if(top!==self||document.querySelector('script[src="/av/pie.js"]'))return;const s=document.createElement('script');s.src='/av/pie.js';document.head.append(s)})();

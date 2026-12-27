(()=>{
const pages={"servicios":["Servicios en línea","Busca un servicio o pregúntale a AVA.","Online services","Find a service or ask AVA."],"transparencia":["Transparencia","Consulta informes y conoce el alcance de las becas.","Transparency","Reports and scholarship figures."],"inversionistas":["Inversionistas","Consulta el informe institucional y explora los proyectos del grupo.","Investors","Explore the corporate report and development portfolio."],"proveedores":["Proveedores","Registra tu interés con la razón social, giro y ciudad. El equipo revisará tu solicitud.","Suppliers","Submit your business name, industry and city for review."],"licitaciones":["Licitaciones","Consulta los comunicados o solicita información sobre concursos de tu especialidad.","Tenders","Check announcements or ask about procurement opportunities."],"atencion":["Centro de atención","Envía tu solicitud y recibe un folio para consultar la respuesta.","Help desk","Submit a request and track the response with your reference number."],"tramites":["Mis trámites","Consulta los folios de atención vinculados a tu cuenta.","My requests","Review support tickets linked to your account."],"biblioteca":["Biblioteca","Encuentra informes, documentos y fichas de proyectos.","Library","Find reports, documents and project brochures."],"universidad":["Universidad Corporativa","Consulta la capacitación interna y solicita acceso a cursos.","Corporate University","Review internal training and request access to courses."],"verificar":["Verificar documentos","Selecciona el tipo de documento y sigue las instrucciones del verificador.","Verify documents","Choose a document type to open its verification service."],"seguridad":["Seguridad digital","Administra tu acceso. Nunca compartas contraseñas ni códigos en un folio.","Digital security","Manage access. Never include passwords or codes in a ticket."],"asistencia":["Asistencia QR","Confirma tu entrada o salida con tu sesión de empleado.","QR attendance","Confirm your shift with your employee account."],"operaciones":["Centro de operaciones","Publicaciones, asistencia, vigencias e informes internos.","Operations","Internal administration."]}
const $=q=>document.querySelector(q),m=$('main'),e=AVX.esc,route=location.pathname.split('/')[1],en=localStorage.avlang==='en',t=(a,b)=>en?b:a,p=pages[route],title=p[en?2:0],desc=p[en?3:1]
document.documentElement.lang=en?'en':'es'
document.title=title+' · Grupo AVASA'
$('#lang').textContent=en?'ES':'EN'
$('#lang').onclick=()=>{localStorage.avlang=en?'es':'en';location.reload()}
$('#all').textContent=t('Servicios','Services')
document.body.classList.toggle('dark',localStorage.avtheme==='dark')
$('#theme').onclick=()=>localStorage.avtheme=document.body.classList.toggle('dark')?'dark':'light'
const key=sessionStorage.getItem('avasa.portal.v1')?'avasa.portal.v1':'avasa.candidato.v1',token=sessionStorage.getItem(key)
async function api(data){
 if(data.op!=='impacto'&&(!token||sessionStorage.getItem(key)!==token))throw Error(t('Inicia sesión de nuevo.','Sign in again.'))
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-atencion',{method:'POST',headers:{'Content-Type':'application/json',...(data.op==='impacto'?{}:{Authorization:'Bearer '+token})},body:JSON.stringify(data),cache:'no-store'})
 const v=await r.json()
 if(!r.ok)throw Error(v.error||'Error '+r.status)
 return v
}
const card=([name,url,info])=>'<a class="card" href="'+e(url)+'"><b>'+e(name)+' ↗</b>'+e(info||'')+'</a>'
const grid=a=>'<div class="grid">'+a.map(card).join('')+'</div>'
const add=s=>m.insertAdjacentHTML('beforeend',s)
const login=grid([['AVASA Digital','/digital/',t('Inicia sesión y vuelve a esta página.','Sign in and return to this page.')]])
const services=Object.entries(pages).slice(1,11).map(([k,v])=>[v[en?2:0],'/'+k+'/',v[en?3:1]])
const report=[t('Informe AVASA 2026','2026 report'),'/av/Informe-AVASA-2026.pdf','PDF'],projects=[['Aurora Residencial','/aurora-residencial/'],['Torre Ámbar 14','/torre-ambar-14/']],news=[t('Sala de prensa','Newsroom'),'/prensa/'],scholar=[t('Becas','Scholarships'),'/fundacion/becas/'],staff=[t('Empleados','Employees'),'/empleados/'],jobs=[t('Vacantes','Careers'),'/vacantes/'],directory=[['Grupo AVASA','/nosotros/'],['AVASA Desarrollos','/avasadesarrollos/'],['AVASA Constructora','/avasaconstructora/'],['Alexis Soto','/alexisoto/']]
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function search(a){
 add('<input type="search" id="q" aria-label="Buscar" placeholder="'+t('Buscar por nombre o tema','Search by name or topic')+'"><div id="results"></div>')
 const input=$('#q')
 input.oninput=()=>{const hits=a.filter(x=>norm(x.join(' ')).includes(norm(input.value.trim())));$('#results').innerHTML=hits.length?grid(hits):t('Sin resultados.','No results.')}
 input.oninput()
}
add('<section><small>GRUPO AVASA / '+(en?'SERVICES':'SERVICIOS')+'</small><h1>'+title+'</h1><p>'+desc+'</p></section>')
if(route==='servicios'){
 search([...services,news,scholar,staff,jobs,...projects])
 add('<h2>'+t('Directorio','Directory')+'</h2>'+grid(directory))
}
if(route==='biblioteca')search([report,[t('Documentos institucionales','Corporate documents'),'/documentos/'],['Aurora Residencial','/aurora-residencial/AURORA-Residencial.pdf','PDF'],['Torre Ámbar 14','/torre-ambar-14/Torre-Ambar-14.pdf','PDF'],['Vivienda','/avasaconstructora/pdf/vivienda.pdf','PDF'],['Departamentos','/avasaconstructora/pdf/departamentos.pdf','PDF']])
if(route==='transparencia'){
 add(grid([report,news,scholar])+'<section><h2>Leona Vicario</h2><p>'+t('Solicitudes aprobadas por entidad. Solo se incluyen grupos de cinco o más. Actualización cada minuto.','Approved applications by state. Only groups of five or more appear. Updated every minute.')+'</p><output id="impact"></output></section>')
 async function refresh(){try{const a=await api({op:'impacto'});$('#impact').innerHTML=a.length?a.map(x=>'<p>'+e(x.entidad)+' · <b>'+Number(x.total)+'</b></p>').join(''):t('Sin grupos publicables.','No reportable groups.')}catch{$('#impact').textContent=t('Datos no disponibles.','Data unavailable.')}}
 refresh();setInterval(()=>{if(!document.hidden)refresh()},60000)
}
if(route==='inversionistas')add(grid([report,...projects]))
if(route==='licitaciones')add(grid([news,services[2]]))
if(route==='verificar')add(grid([[t('Sello digital','Digital seal'),'/sellodigital/'],[t('Credencial','ID card'),'/credencial/']]))
if(route==='seguridad')add(grid([['AVASA Digital','/digital/'],[t('Privacidad biométrica','Biometric privacy'),'/privacidad-biometrica/'],services[4]]))
const categories={proveedores:['Proveedor'],licitaciones:['Licitación'],inversionistas:['Inversionistas'],universidad:['Capacitación'],atencion:['Atención','Aclaración de beca','Renovación de beca','Proveedor','Licitación','Capacitación','Inversionistas']}
const cats=categories[route]
if(cats){
 if(!token)add(login)
 else{
 add('<section><form id="request"><label>'+t('Tipo de solicitud','Request type')+'<select name="tipo">'+cats.map(c=>'<option>'+c+'</option>').join('')+'</select></label><label>'+t('Describe tu solicitud sin incluir datos sensibles.','Describe your request without sensitive information.')+'<textarea name="detalle" rows="5" required minlength="8" maxlength="500"></textarea></label><button>'+t('Generar folio','Submit request')+'</button><output></output></form><a href="/tramites/">'+t('Mis trámites','My requests')+' →</a></section>')
 const form=$('#request')
 if(route==='atencion')api({op:'lista'}).then(d=>{if(d.admin)form.elements.tipo.add(new Option('Dirección General'))}).catch(()=>{})
 form.onsubmit=async ev=>{ev.preventDefault();const b=form.querySelector('button'),o=form.querySelector('output');b.disabled=true
 try{const v=await api({op:'crear',...Object.fromEntries(new FormData(form))});form.reset();o.textContent='Folio · '+v.folio}catch(x){o.textContent=x.message}finally{b.disabled=false}}
 }
}

if(route==='tramites'||route==='universidad'){
 add(grid(route==='tramites'?[['Becarios','/digital/becarios/'],staff,['Postulaciones','/vacantes/perfil/']]:[staff]))
 if(!token&&route==='tramites')add(login)
 if(token){
 add('<section><h2>'+t(route==='universidad'?'Cursos':'Avisos y documentos recientes',route==='universidad'?'Courses':'Recent notices and documents')+'</h2><div id="notices"></div></section>')
 AVX.api({op:'read',page:0},key).then(({rows})=>{
 const types=route==='universidad'?['Curso']:['Aviso personal','Aviso de selección','Comunicado','Recibo','Constancia','Documento','Entrevista','Oferta','Calendario']
 $('#notices').innerHTML=rows.filter(x=>types.includes(x.tipo)).map(x=>'<details><summary>'+e(x.tipo)+' · '+e(x.datos.titulo)+'</summary>'+e(x.datos.detalle)+'</details>').join('')||t('Sin novedades en los últimos 100 registros.','No updates in the latest 100 records.')
 }).catch(()=>$('#notices').textContent=t('Revisa tu sesión.','Check your session.'))
 }
}
if(route==='tramites'&&token){
 add('<section><div class="row"><button id="mine">'+t('Mis folios','My tickets')+'</button><button hidden id="team">Administrar solicitudes</button></div><br><form id="lookup"><input name="folio" placeholder="Folio" aria-label="Folio" pattern="[a-fA-F0-9\\-]{36}"><button>'+t('Consultar','Search')+'</button></form><output id="status"></output></section><div id="tickets"></div><div class="row"><button id="prev">←</button><button id="next">→</button></div>')
 let equipo=false,start=0,run=0
 const lookup=$('#lookup'),out=$('#tickets'),status=$('#status')
 async function list(){
 const id=++run
 out.replaceChildren();status.textContent='…';$('#next').disabled=$('#prev').disabled=true
 try{
 const d=await api({op:'lista',equipo,start,folio:lookup.elements.folio.value.trim()})
 if(id!==run)return
 $('#team').hidden=!d.admin
 status.textContent=(equipo?'Administración':t('Mis folios','My tickets'))+' · '+d.items.length
 $('#prev').disabled=!start;$('#next').disabled=d.items.length<50
 for(const x of d.items){
 const a=document.createElement('article')
 a.innerHTML='<small>'+e(x.estado)+' · '+e(new Date(x.actualizado).toLocaleString())+'</small><h2>'+e(x.tipo)+'</h2><p>'+e(x.folio)+'</p><p>'+e(x.detalle)+'</p><strong>'+e(x.respuesta||'')+'</strong>'
 if(equipo&&['Recibida','En revisión'].includes(x.estado)){
 a.insertAdjacentHTML('beforeend','<form><label>Respuesta<textarea required minlength="3" maxlength="500" name="respuesta"></textarea></label><select name="estado"><option>En revisión</option><option>'+(x.tipo==='Dirección General'?'Autorizada':'Resuelta')+'</option><option>Rechazada</option></select><button>Guardar respuesta</button><output></output></form>')
 a.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const f=ev.target,b=f.querySelector('button');if(!confirm('¿Guardar la respuesta para este folio?'))return;b.disabled=true;try{await api({op:'resolver',folio:x.folio,version:x.actualizado,...Object.fromEntries(new FormData(f))});list()}catch(err){f.querySelector('output').textContent=err.message;b.disabled=false}}
 }
 out.append(a)
 }
 }catch(x){if(id===run)status.textContent=x.message}
 }
 lookup.onsubmit=ev=>{ev.preventDefault();start=0;list()}
 $('#mine').onclick=()=>{equipo=false;start=0;lookup.reset();list()}
 $('#team').onclick=()=>{equipo=true;start=0;lookup.reset();list()}
 $('#next').onclick=()=>{start+=50;list()};$('#prev').onclick=()=>{start-=50;list()};list()
}
async function call(name,body){
 const pub=name==='cartelera'
 if(!pub&&(!token||sessionStorage.getItem(key)!==token))throw Error('Inicia sesión en AVASA Digital.')
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-'+name,{method:'POST',headers:{'Content-Type':'application/json',...(pub?{}:{Authorization:'Bearer '+token})},body:JSON.stringify(body),cache:'no-store'})
 const d=await r.json()
 if(!r.ok)throw Error(d.error||'No se completó la operación. Revisa tu sesión.')
 return d
}
function bind(id,handler){
 const f=$(id)
 f.onsubmit=async ev=>{ev.preventDefault();const b=f.querySelector('button'),o=f.querySelector('output');b.disabled=true;o.textContent='…'
 try{o.textContent=await handler(Object.fromEntries(new FormData(f)))}
 catch(x){o.textContent=x.message}finally{b.disabled=false}}
}
if(['servicios','licitaciones','transparencia'].includes(route)){
 add('<section><h2>'+t('Publicaciones del grupo','Group updates')+'</h2><div id="posts">…</div></section>')
 call('cartelera',{op:'publicaciones'}).then(a=>{
 const list=a.filter(x=>route==='servicios'||x.tipo===(route==='licitaciones'?'Licitación':'Hito'))
 $('#posts').innerHTML=list.map(x=>'<details><summary>'+e(x.fecha)+' · '+e(x.tipo)+' · '+e(x.titulo)+'</summary><p style="white-space:pre-line">'+e(x.detalle)+'</p></details>').join('')||t('Sin publicaciones en esta sección.','No posts in this section.')
 }).catch(()=>$('#posts').textContent='No se pudo cargar la cartelera.')
}
if(route==='servicios'||route==='atencion'){
 add('<section><h2>'+t('Buscar una escuela por CCT','School lookup')+'</h2><form id="cct"><label>Clave de Centro de Trabajo<input name="codigo" required maxlength="10" minlength="10" placeholder="08ABC1234D"></label><button>Consultar directorio AVASA</button><output></output></form><a href="https://www.siged.sep.gob.mx/SIGED/escuelas.html" target="_blank" rel="noopener noreferrer">Consultar el directorio nacional de la SEP ↗</a></section>')
 bind('#cct',async v=>{const a=await call('cartelera',{op:'publicaciones',tipo:'Escuela',...v});return a.map(x=>x.titulo+' · '+x.detalle).join(' / ')||'Sin registro en AVASA. Consulta la clave en la SEP.'})
}
if(route==='servicios'&&token)add(grid([['Asistencia QR','/asistencia/'],['Centro de operaciones','/operaciones/','Administración']]))
if(route==='asistencia'){
 const code=location.hash.slice(1)
 if(!token){
 if(/^[a-f0-9-]{36}$/.test(code))sessionStorage.setItem('avQR',code)
 add(login)
 }else{
 const id=code||sessionStorage.getItem('avQR')
 if(id){
 add('<section><form id="turn"><label>Movimiento<select name="tipo"><option>Entrada</option><option>Salida</option></select></label><button>Confirmar registro</button><output></output></form></section>')
 bind('#turn',async v=>{const r=await call('reloj',{op:'fichar',codigo:id,...v});sessionStorage.removeItem('avQR');return r.mensaje})
 }else add('<section>Escanea con la cámara de tu celular el código vigente que muestra el responsable de asistencia.</section>')
 }
}
if(route==='operaciones'){
 if(!token)add(login)
 else{
 add('<output id="state">Verificando acceso…</output>')
 call('informes',{op:'panel'}).then(d=>{
 $('#state').textContent=''
 add('<section><h2>Asistencia</h2><button id="clock">Mostrar QR de 90 segundos</button><div id="code"></div></section>')
 $('#clock').onclick=async()=>{
 const box=$('#code')
 try{
 const r=await call('reloj',{op:'qr'}),q=window.AVDoc.qr(0,'M');q.addData(location.origin+'/asistencia/#'+r.id);q.make()
 box.innerHTML='<div style="background:white;width:fit-content;max-width:100%">'+q.createSvgTag(5,20)+'</div>Vence a las '+e(new Date(r.vence).toLocaleTimeString())
 box.querySelector('svg').style.maxWidth='100%'
 box.dataset.id=r.id;setTimeout(()=>{if(box.dataset.id===r.id)box.textContent='Código vencido.'},Math.max(0,Date.parse(r.vence)-Date.now()))
 }catch(x){box.textContent=x.message}}
 add('<section><h2>Comunicación Social</h2><form id="publish"><label>Sección<select name="tipo"><option>Noticia</option><option>Hito</option><option>Programa</option><option>Licitación</option><option>Escuela</option></select></label><label>Título o nombre de escuela<input name="titulo" maxlength="160" required></label><label>Fecha de referencia<input type="date" name="fecha" required></label><label>CCT para escuelas o referencia opcional<input name="codigo" maxlength="60"></label><label>Texto público, sin datos personales<textarea name="detalle" required maxlength="1800"></textarea></label><button>Publicar en el sitio</button><output></output></form><h2>Publicaciones recientes</h2>'+d.noticias.map(x=>'<p>'+e(x.titulo)+' '+(x.visible?'<button data-withdraw="'+e(x.id)+'">Retirar</button>':'Retirada')+'</p>').join('')+'</section>')
 bind('#publish',async v=>{if(!confirm('¿Publicar este contenido en Grupo AVASA?'))return 'Cancelado';await call('editor',{op:'publicar',...v});location.reload();return 'Publicado'})
 document.querySelectorAll('[data-withdraw]').forEach(b=>b.onclick=async()=>{if(confirm('¿Retirar esta publicación?'))try{await call('editor',{op:'retirar',id:b.dataset.withdraw});b.replaceWith('Retirada')}catch(x){alert(x.message)}})
 add('<section><h2>Vencimiento de contrato firmado</h2><p>Se abre un folio de revisión 30 días antes del vencimiento. La renovación requiere acuerdo y firma.</p><form id="term"><label>Folio del contrato<input name="folio" required></label><label>Vencimiento<input type="date" name="fecha" required></label><button>Registrar vigencia</button><output></output></form></section>')
 bind('#term',async v=>{const r=await call('informes',{op:'vigencia',...v});return 'Vencimiento registrado · '+r.vence})
 add('<section><h2>Informes mensuales</h2>'+d.reportes.map(x=>'<details><summary>'+e(x.mes)+'</summary><p>Solicitudes · '+Number(x.datos.solicitudes)+'</p>'+(x.datos.movimientos||[]).map(y=>'<p>'+e(y.empresa)+' · '+e(y.tipo)+' · '+AVX.money(Number(y.monto))+'</p>').join('')+'</details>').join('')+'<p>Copias internas recientes · '+(d.copias.map(x=>e(x.fecha)).join(', ')||'Aún sin ejecuciones')+'</p></section><section><h2>Historial de atención</h2>'+d.eventos.map(x=>'<p>'+e(x.fecha)+' · '+e(x.folio)+' · '+e(x.estado)+' · '+e(x.actor)+'</p>').join('')+'</section>')
 }).catch(x=>$('#state').textContent=x.message)
 }
}

if(route==='inversionistas'||route==='servicios'){
 add('<section><h2>Ciudad Juárez · Chihuahua</h2><p>'+t('Aurora Residencial y Torre Ámbar 14 son propuestas conceptuales. Los predios no están confirmados.','Concept developments. Exact locations are pending.')+'</p><button id="map">'+t('Abrir mapa de la ciudad','View city map')+'</button><div id="city"></div></section>')
 $('#map').onclick=()=>{$('#city').innerHTML='<iframe title="Ciudad Juárez" referrerpolicy="no-referrer" width="100%" height="350" src="https://www.openstreetmap.org/export/embed.html?bbox=-106.61%2C31.53%2C-106.27%2C31.80&amp;layer=mapnik"></iframe>'+grid(projects);$('#map').hidden=true}
}
const bot=$('#bot')
bot.innerHTML='<p>'+t('Puedo orientarte sobre becas, empleos, proyectos y folios.','Ask about scholarships, jobs, projects or tickets.')+'</p><form><input required maxlength="150" aria-label="Pregunta" placeholder="'+t('¿Cómo solicito una beca?','How do I apply?')+'"><button>'+t('Preguntar','Ask')+'</button></form><output></output>'
$('#ava').onclick=()=>$('dialog').showModal()
bot.querySelector('form').onsubmit=async ev=>{
 ev.preventDefault()
 const q=norm(bot.querySelector('input').value),o=bot.querySelector('output')
 let links=[services[4]],msg=t('Puedes abrir una solicitud con folio.','You can open a ticket.')
 if(/folio|tramit|ticket|solicitud|request/.test(q)){
 links=[services[5],services[4]];msg=t('Consulta tus solicitudes o crea una nueva.','Track or submit a request.')
 if(token&&!/crear|nuev|generar|new/.test(q)){
 try{const d=await api({op:'lista',folio:q.match(/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}/)?.[0]});msg=d.items.slice(0,3).map(x=>x.tipo+' · '+x.estado+' · '+x.folio).join(' / ')||t('Sin folios.','No tickets.')}catch(x){msg=x.message}}
 }else if(/beca|scholar|apoyo/.test(q)){links=[scholar,['Mi beca','/digital/becarios/'],services[4]];msg=t('Revisa los requisitos en Fundación. Si ya tienes una beca, entra a Mi beca para consultar pagos.','Check eligibility at Fundación. Sign in to view payments.')}
 else if(/vacant|trabaj|job|empleo|postul/.test(q)){links=[jobs,['Mi perfil','/vacantes/perfil/']];msg=t('Elige una vacante y completa tu perfil.','Select a job and complete your profile.')}
 else if(/emplead|vacacion|prestamo|nomina|payroll|employee/.test(q)){links=[staff,services[7]];msg=t('Ingresa al portal de empleados con tu cuenta activa.','Sign in to the employee portal.')}
 else if(/proyect|casa|departamento|project|home|vivienda/.test(q)){links=projects;msg=t('Explora estos desarrollos.','Explore these developments.')}
 else {const hits=services.filter(a=>norm(a[0]).split(' ').some(w=>w.length>4&&q.includes(w)));if(hits.length){links=hits;msg=t('Consulta este servicio.','Explore this service.')}}
 o.innerHTML=e(msg)+grid(links)
}
window.addEventListener('pageshow',ev=>{if(ev.persisted&&token)location.reload()})
})()
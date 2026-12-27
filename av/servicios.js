(()=>{
const pages={"servicios":["Servicios en línea","Busca un servicio o pregúntale a AVA.","Online services","Find a service or ask AVA."],"transparencia":["Transparencia","Consulta informes y conoce el alcance de las becas.","Transparency","Reports and scholarship figures."],"inversionistas":["Inversionistas","Consulta el informe institucional y explora los proyectos del grupo.","Investors","Explore the corporate report and development portfolio."],"proveedores":["Proveedores","Registra tu interés con la razón social, giro y ciudad. El equipo revisará tu solicitud.","Suppliers","Submit your business name, industry and city for review."],"licitaciones":["Licitaciones","Consulta los comunicados o solicita información sobre concursos de tu especialidad.","Tenders","Check announcements or ask about procurement opportunities."],"atencion":["Centro de atención","Envía tu solicitud y recibe un folio para consultar la respuesta.","Help desk","Submit a request and track the response with your reference number."],"tramites":["Mis trámites","Consulta los folios de atención vinculados a tu cuenta.","My requests","Review support tickets linked to your account."],"biblioteca":["Biblioteca","Encuentra informes, documentos y fichas de proyectos.","Library","Find reports, documents and project brochures."],"universidad":["Universidad Corporativa","Consulta la capacitación interna y solicita acceso a cursos.","Corporate University","Review internal training and request access to courses."],"verificar":["Verificar documentos","Selecciona el tipo de documento y sigue las instrucciones del verificador.","Verify documents","Choose a document type to open its verification service."],"seguridad":["Seguridad digital","Administra tu acceso. Nunca compartas contraseñas ni códigos en un folio.","Digital security","Manage access. Never include passwords or codes in a ticket."]}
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
const services=Object.entries(pages).slice(1).map(([k,v])=>[v[en?2:0],'/'+k+'/',v[en?3:1]])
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
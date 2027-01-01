(()=>{
'use strict'
const defaults={"gobierno-corporativo":["Gobierno corporativo","Conoce cómo se organizan las áreas del grupo y consulta sus documentos.",[["Dirección General","Conoce la dirección y la visión del grupo.","/alexisoto/"],["Divisiones","Consulta las áreas de desarrollo inmobiliario y construcción.","/divisiones/"],["Información institucional","Consulta informes y documentos disponibles.","/transparencia/"]]],"sustentabilidad":["Sustentabilidad","Preguntas para evaluar el uso de recursos en una vivienda de Ciudad Juárez.",[["Agua","¿Cómo se planea reducir el consumo de agua en patios y áreas comunes?"],["Confort térmico","Pregunta por la orientación de la vivienda, las sombras y los materiales aislantes."],["Reutilización","Consulta qué elementos se pueden conservar al rehabilitar una vivienda.","/avasaconstructora/contacto/"]]],"impacto-social":["Impacto social","Consulta el alcance de las becas de Fundación AVASA. Solo se muestran grupos de cinco o más personas.",[["Programas de Fundación AVASA","Conoce los apoyos educativos.","/fundacion/"]]],"convocatorias":["Convocatorias","Revisa las fechas y las bases de cada programa antes de registrarte.",[["Beca Leona Vicario 2027","Consulta las reglas y accede con AVASA Digital para solicitar la beca.","/fundacion/becas/","2027-01-01","2027-02-01"]]],"eventos":["Agenda de eventos","Consulta las próximas actividades del grupo y de la Fundación.",[]],"denuncias":["Canal de denuncias","Este canal es confidencial. Tu reporte queda asociado a tu cuenta y solo tú y Dirección General pueden consultarlo. Evita incluir contraseñas o datos bancarios.",[]],"normatividad":["Normatividad","Consulta las políticas y los documentos institucionales disponibles.",[["Privacidad biométrica","Consulta el tratamiento de datos biométricos.","/privacidad-biometrica/"],["Documentos públicos","Explora el catálogo institucional.","/documentos/"],["Reglas de la beca","Consulta las condiciones del programa Leona Vicario.","/fundacion/becas/"]]],"simulador":["Simulador de vivienda","Estima tu mensualidad con una tasa anual fija y compara distintos enganches y plazos.",[]],"clientes":["Portal de clientes","Solicita información sobre tu propiedad o contrato y consulta la respuesta con tu cuenta.",[["Proyectos de vivienda","Explora las propuestas en Ciudad Juárez.","/avasaconstructora/desarrollos/"]]],"alianzas":["Alianzas","Presenta una propuesta de colaboración con tu institución. Incluye el objetivo y a quién beneficiaría.",[]],"mapa-del-sitio":["Mapa del sitio","Busca una página por nombre o explora las secciones de Grupo AVASA.",[]],"estado":["Estado de los servicios","Avisos del equipo y comprobaciones de acceso desde este dispositivo. La prueba verifica si la página responde, sin iniciar sesión.",[]]}
const by=id=>document.getElementById(id),esc=AVX.esc,root='https://qslrledujufeeltimwec.supabase.co/functions/v1/'
const token=()=>sessionStorage.getItem('avasa.portal.v1')||sessionStorage.getItem('avasa.candidato.v1')
const isCase=k=>['denuncias','clientes','alianzas'].includes(k)
function initial(k){const [title,intro,rows]=defaults[k];return {title,intro,rows:rows.map(([a,b,c='',d='',e=''])=>[a,b,c,d,e])}}
async function request(slug,op,data={}){
 const headers={'Content-Type':'application/json'}
 if(op!=='page'){
 if(!token())throw Error('Vuelve a iniciar sesión en AVASA Digital.')
 headers.Authorization='Bearer '+token()
 }
 const r=await fetch(root+'avasa-paginas',{method:'POST',headers,body:JSON.stringify({...data,slug,op}),cache:'no-store',signal:AbortSignal.timeout(15000)})
 const v=await r.json()
 if(!r.ok)throw Error(v.error||'No se pudo completar la operación.')
 return v
}
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Ciudad_Juarez'}).format(new Date())
const day=d=>new Date(d+'T12:00:00').toLocaleDateString('es-MX',{dateStyle:'long'})
function cards(k,rows){
 const now=today()
 return rows.map(([name,info,url,start,end])=>{
 const state=start?(now<start?'Próximamente':now>(end||start)?'Finalizada':end?'En curso':'Hoy'):''
 return '<article data-search="'+esc(name+' '+info)+'">'+(start?'<small>'+state+' · '+day(start)+(end?' – '+day(end):'')+'</small>':'')+'<h3>'+esc(name)+'</h3><p>'+esc(info)+'</p>'+(url?'<a href="'+esc(url)+'">Consultar '+esc(name)+' ↗</a>':'')+'</article>'
 }).join('')||(['eventos','convocatorias'].includes(k)?'<p>No hay publicaciones en este momento. <a href="/atencion/">Solicitar información</a></p>':'')
}
function listCases(host,k,team=false,start=0){
 host.innerHTML='<p role="status">Consultando…</p>'
 request(k,'list',{team,start}).then(({items})=>{
 host.innerHTML='<h3>'+(team?'Bandeja privada':'Mis folios')+'</h3>'+(items.map((x,i)=>'<details><summary>'+esc(x.estado)+' · '+esc(x.tema)+'</summary><small>'+new Date(x.creado).toLocaleString('es-MX')+' · '+esc(x.id)+'</small><p>'+esc(x.detalle)+'</p><p>'+esc(x.respuesta||'Pendiente de respuesta')+'</p>'+(team?'<form data-i="'+i+'"><label>Estado<select name="estado">'+['En revisión','Requiere información','Resuelta'].map(s=>'<option '+(s===x.estado?'selected':'')+'>'+s+'</option>').join('')+'</select></label><label>Respuesta para el solicitante<textarea name="respuesta" maxlength="3000" required>'+esc(x.respuesta)+'</textarea></label><button>Guardar respuesta</button><output></output></form>':'')+'</details>').join('')||'Sin registros en esta página.')+(start?'<button data-step="-25">Anterior</button>':'')+(items.length===25?'<button data-step="25">Siguiente</button>':'')
 host.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>listCases(host,k,team,start+Number(b.dataset.step)))
 host.querySelectorAll('form').forEach(f=>f.onsubmit=async e=>{
 e.preventDefault();const x=items[f.dataset.i],b=f.querySelector('button');b.disabled=true
 try{await request(k,'answer',{id:x.id,version:x.version,...Object.fromEntries(new FormData(f))});listCases(host,k,true,start)}
 catch(err){f.querySelector('output').textContent=err.message;b.disabled=false}
 })
 }).catch(err=>host.textContent=err.message)
}
function caseForm(k,h){
 if(!token()){h.innerHTML='<a class="action" href="/digital/?vista=login&amp;volver='+encodeURIComponent(k)+'">'+({denuncias:'Presentar denuncia',clientes:'Iniciar consulta',alianzas:'Proponer alianza'})[k]+' →</a>';return}
 h.innerHTML='<h2>'+({denuncias:'Presenta una denuncia',clientes:'Consulta una propiedad o contrato',alianzas:'Propón una alianza'})[k]+'</h2><form><label>Asunto<input name="tema" required maxlength="110"></label><label>Descripción<textarea name="detalle" required minlength="10" maxlength="3000" rows="5"></textarea></label><button>Enviar y obtener folio</button><output role="status"></output></form><div></div>'
 const f=h.querySelector('form'),box=h.lastElementChild
 listCases(box,k)
 f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button'),out=f.querySelector('output');b.disabled=true
 try{const v=await request(k,'new',Object.fromEntries(new FormData(f)));f.reset();out.textContent='Folio recibido · '+v.id;listCases(box,k)}
 catch(err){out.textContent=err.message}finally{b.disabled=false}}
}
function monthly(n,r,m){return r?n*r/(1-Math.pow(1+r,-m)):n/m}
function simulate(h){
 h.innerHTML='<form><div class="grid27">'+[['Precio de vivienda (MXN)',1500000,1,1e10],['Enganche (MXN)',300000,0,1e10],['Tasa anual fija (%)',10,0,100],['Plazo en años',20,1,50]].map(([label,v,min,max],i)=>'<label>'+label+'<input type="number" required min="'+min+'" max="'+max+'" step="'+(i===3?1:0.01)+'" value="'+v+'"></label>').join('')+'</div><output aria-live="polite"></output><p>Ejemplo ilustrativo en pesos mexicanos. Excluye seguros, comisiones, impuestos y gastos notariales. No constituye una oferta de crédito.</p></form>'
 const f=h.querySelector('form'),o=f.querySelector('output')
 f.onsubmit=e=>e.preventDefault()
 f.oninput=()=>{const [p,d,t,y]=Array.from(f.querySelectorAll('input'),x=>x.valueAsNumber)
 if(!f.checkValidity()||d>=p){o.textContent='Revisa las cantidades. El enganche debe ser menor al precio.';return}
 const n=p-d,m=y*12,a=monthly(n,t/1200,m),cash=x=>x.toLocaleString('es-MX',{style:'currency',currency:'MXN'})
 o.innerHTML='<small>Mensualidad estimada</small><strong>'+cash(a)+'</strong>Financiamiento '+cash(n)+' · Intereses '+cash(Math.max(0,m*a-n))+' · Total con enganche '+cash(m*a+d)}
 f.oninput()
}
async function checkServices(h){
 const routes=[['Sitio corporativo','/'],['AVASA Digital','/digital/'],['Becarios','/digital/becarios/'],['Atención','/atencion/'],['Trámites','/tramites/'],['Verificación','/verificar/']]
 h.innerHTML='<button disabled>Volver a comprobar</button><div aria-live="polite"></div>'
 const b=h.firstElementChild,box=h.lastElementChild
 await Promise.all(routes.map(async ([n,url])=>{const row=document.createElement('p');box.append(row);row.textContent=n+' · Comprobando…'
 try{const r=await fetch(url,{method:'HEAD',cache:'no-store',signal:AbortSignal.timeout(9000)});row.textContent=n+' · '+(r.ok?'Página accesible':'HTTP '+r.status)}
 catch{row.textContent=n+' · Sin respuesta'}}))
 b.disabled=false;b.onclick=()=>checkServices(h)
}
async function impact(h){
 h.textContent='Consultando cifras…'
 try{const r=await fetch(root+'avasa-atencion',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"op":"impacto"}',signal:AbortSignal.timeout(10000)})
 const a=(await r.json()).filter(x=>Number(x.total)>=5)
 h.innerHTML='<h2>Becarios por entidad</h2>'+ (a.map(x=>'<p>'+esc(x.entidad)+' · '+Number(x.total)+'</p>').join('')||'Aún no hay cifras publicables.')}
 catch{h.textContent='Las cifras no están disponibles en este momento.'}
}
const valid=(t,n)=>typeof t==='string'&&t.trim()&&t.length<=n
function validPage(c){
 return c&&valid(c.title,90)&&valid(c.intro,600)&&Array.isArray(c.rows)&&c.rows.length<=40&&c.rows.every((r)=>Array.isArray(r)&&r.length===5&&valid(r[0],100)&&valid(r[1],1600)&&typeof r[2]==='string'&&(!r[2]||/^\/[a-z0-9_/#.-]{1,175}$/i.test(r[2])&&!r[2].includes('//')&&!r[2].includes('..'))&&r.slice(3).every((d)=>d===''||typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d)&&(!r[4]||r[3]&&r[4]>=r[3]))
}
function editor(demo){
 const host=by('paginas27')
 host.innerHTML='<h2>Páginas y solicitudes</h2><label>Selecciona una página<select id="page27">'+Object.entries(defaults).map(([k,d])=>'<option value="'+k+'">'+esc(d[0])+'</option>').join('')+'</select></label><div id="edit27"></div>'
 const pick=by('page27'),target=by('edit27')
 pick.value=host.dataset.slug||'convocatorias'
 let seq=0
 async function show(){
 const id=++seq,k=pick.value;host.dataset.slug=k;target.textContent='Cargando…'
 try{
 let v=await request(k,'page')
 if(id!==seq)return
 const c=v.contenido||initial(k)
 target.innerHTML='<a href="/'+k+'/" target="_blank" rel="noopener">Abrir página ↗</a><p>'+(demo?'Demostración · Vista previa sin publicar.':'Contenido público · No escribas datos privados.')+'</p><form id="pub27"><label>Título<input required maxlength="90" value="'+esc(c.title)+'"></label><label>Introducción<textarea required maxlength="600">'+esc(c.intro)+'</textarea></label><h3>Publicaciones</h3><div id="rows27"></div><button type="button" id="add27">Añadir publicación</button> <button type="button" id="preview27">Vista previa</button> '+(demo?'':'<button>Publicar cambios</button>')+'<output role="status"></output></form><div id="previewBox27"></div><div id="queue27"></div>'
 const f=by('pub27'),rows=by('rows27'),o=f.querySelector('output')
 function add(r=[]){
 const el=document.createElement('fieldset')
 el.innerHTML=['Nombre','Descripción','Enlace interno, por ejemplo /atencion/','Inicio o fecha única','Fin opcional'].map((n,i)=>'<label>'+n+(i===1?'<textarea required maxlength="1600">'+esc(r[i]||'')+'</textarea>':'<input '+(i===0?'required maxlength="100"':i===2?'maxlength="176"':'type="date"')+' value="'+esc(r[i]||'')+'">')+'</label>').join('')+'<button type="button">Quitar de la lista</button>'
 el.querySelector('button').onclick=()=>el.remove();rows.append(el)
 }
 c.rows.forEach(add);by('add27').onclick=()=>{if(rows.children.length<40)add();else o.textContent='Máximo 40 publicaciones.'}
 function read(){
 const content={title:f.elements[0].value.trim(),intro:f.elements[1].value.trim(),rows:Array.from(rows.children,el=>Array.from(el.querySelectorAll('input,textarea'),x=>x.value.trim()))}
 if(!validPage(content))throw Error('Revisa títulos, fechas y enlaces. Usa rutas internas que empiecen por /.')
 return content
 }
 by('preview27').onclick=()=>{try{const t=read();o.textContent='Vista previa sin guardar';by('previewBox27').innerHTML='<h2>'+esc(t.title)+'</h2><p>'+esc(t.intro)+'</p>'+cards(k,t.rows)}catch(err){o.textContent=err.message}}
 f.onsubmit=async e=>{e.preventDefault();if(demo)return
 const b=f.querySelector('button:not([type])');b.disabled=true
 try{const content=read();if(!confirm('¿Publicar el contenido en /'+k+'/?'))return
 v=await request(k,'publish',{version:v.version,content});o.textContent='Publicado · Versión '+v.version}
 catch(err){o.textContent=err.message}finally{b.disabled=false}}
 if(isCase(k)&&!demo)listCases(by('queue27'),k,true)
 }catch(err){if(id===seq)target.textContent=err.message}
 }
 pick.onchange=show;show()
}
const k=document.body.dataset.av27
if(!k){window.editPages27=editor;return}
const h=by('special27')
function render(c){
 document.title=c.title+' · Grupo AVASA';by('title27').textContent=c.title;by('intro27').textContent=c.intro
 by('content27').innerHTML=cards(k,c.rows)
}
render(initial(k))
request(k,'page').then(v=>{if(v.contenido)render(v.contenido);by('sync27').textContent=''}).catch(()=>{by('sync27').textContent='No se pudieron actualizar los avisos. Se muestra la versión inicial.'})
if(isCase(k))caseForm(k,h)
if(k==='simulador')simulate(h)
if(k==='estado')checkServices(h)
if(k==='impacto-social')impact(h)
if(k==='mapa-del-sitio'){
 const paths=new Map([['/','Inicio'],['/digital/','AVASA Digital'],['/asistencia/','Asistencia QR'],['/operaciones/','Centro de operaciones']])
 document.querySelectorAll('#gnitems a').forEach(a=>paths.set(a.getAttribute('href'),a.textContent.trim()))
 h.innerHTML='<label>Buscar en el mapa<input type="search" placeholder="Por ejemplo, becas"></label><p role="status"></p><div class="grid27"></div>'
 const input=h.firstElementChild.querySelector('input'),norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 input.oninput=()=>{const found=[...paths].filter(([url,t])=>norm(t+' '+url).includes(norm(input.value.trim())))
 h.querySelector('p').textContent=found.length+(found.length===1?' destino':' destinos');h.lastElementChild.innerHTML=found.map(([url,t])=>'<a href="'+esc(url)+'">'+esc(t)+' ↗</a>').join('')}
 input.oninput()
}
window.addEventListener('pageshow',e=>{if(e.persisted&&isCase(k))location.reload()})
})()
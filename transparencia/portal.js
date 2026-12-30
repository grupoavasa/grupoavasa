(()=>{
const $=q=>document.querySelector(q),esc=AVX.esc,en=document.documentElement.lang==='en',t=(a,b)=>en?b:a
const main=$('main'),hero=main.firstElementChild,impact=$('#impact').closest('section'),posts=$('#posts').closest('section')
impact.id='becas';posts.id='historia'
main.querySelector('.grid').remove()
const token=()=>sessionStorage.getItem('avasa.portal.v1')||sessionStorage.getItem('avasa.candidato.v1'),initial=token()
const login='/digital/?vista=login&volver=transparencia',base='https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-'
hero.innerHTML='<div><small>GRUPO AVASA　 /　 '+t('INFORMACIÓN PÚBLICA','PUBLIC INFORMATION')+'</small><h1>'+t('Transparencia','Transparency')+'</h1><p>'+t('Consulta informes, explora el alcance de las becas o solicita información al grupo.','Find reports, explore scholarship coverage or request information.')+'</p><nav><a href="#catalogo">'+t('Explorar documentos','Browse documents')+' ↓</a><a href="#becas">'+t('Mapa de becas','Scholarship map')+'</a><a href="#cuenta">'+t('Solicitar información','Request information')+'</a></nav></div><a class="cover" href="/av/Informe-AVASA-2026.pdf" target="_blank" rel="noopener"><small>GRUPO AVASA</small><strong>2026</strong>'+t('Informe institucional','Corporate report')+'<span>PDF　↗</span></a>'
hero.insertAdjacentHTML('afterend','<section id="catalogo"><h2>'+t('Información y documentos','Information and documents')+'</h2><div class="filters"><input id="query" type="search" aria-label="'+t('Buscar','Search')+'" placeholder="'+t('Buscar por título, tema o año','Search by title, topic or year')+'"><select id="category" aria-label="'+t('Categoría','Category')+'"></select><button id="reset">'+t('Limpiar','Reset')+'</button></div><div id="countDocs" role="status"></div><div id="docs"></div><div id="more"></div><div id="warning"></div></section><section id="cuenta"><small>AVASA DIGITAL</small><h2>'+t('Solicitudes de información','Information requests')+'</h2><div id="personal" aria-live="polite">…</div></section>')
const types=[t('Todos los temas','All topics'),t('Informes','Reports'),t('Becas','Scholarships'),t('Institucional','Corporate'),t('Comunicados','Press releases')]
const data=[[1,t('Informe AVASA 2026','2026 AVASA report'),'/av/Informe-AVASA-2026.pdf','PDF'],[2,t('Solicitudes aprobadas por estado','Approved applications by state'),'#becas',t('Mapa','Map')],[2,t('Programas de becas','Scholarships'),'/fundacion/becas/','Fundación AVASA'],[3,t('Documentos institucionales','Corporate documents'),'/documentos/','Grupo AVASA'],[3,t('Historia del grupo','Group milestones'),'#historia',t('Cronología','Timeline')],[3,t('Biblioteca','Library'),'/biblioteca/','Grupo AVASA'],[3,t('Licitaciones','Tenders'),'/licitaciones/','Grupo AVASA'],[4,t('Sala de prensa','Newsroom'),'/prensa/','Grupo AVASA']]
types.forEach((x,i)=>$('#category').add(new Option(x,i)))
let limit=6
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function draw(){
const q=norm($('#query').value.trim()),cat=Number($('#category').value)
const hits=data.filter(([i,n,u,d])=>(!cat||cat===i)&&norm([n,d,types[i]].join(' ')).includes(q))
$('#countDocs').textContent=hits.length?t('Resultados','Results')+' · '+hits.length:t('Sin resultados. Prueba con otro tema.','No results. Try another topic.')
$('#docs').innerHTML=hits.slice(0,limit).map(([i,n,u,d])=>'<a href="'+esc(u)+'"><span>'+esc(types[i])+'</span><b>'+esc(n)+'</b><em>'+esc(d)+'　↗</em></a>').join('')
$('#more').innerHTML=hits.length>limit?'<button>'+t('Mostrar más','Show more')+'</button>':''
}
$('#more').onclick=()=>{limit+=6;draw()}
$('#query').oninput=$('#category').onchange=()=>{limit=6;draw()}
$('#reset').onclick=()=>{$('#query').value='';$('#category').value='0';limit=6;draw()}
draw()
fetch(base+'web',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(x=>{
for(const p of x.press||[])data.push([4,p.title,'/prensa/comunicado/?id='+encodeURIComponent(p.id),p.date])
draw()
}).catch(()=>$('#warning').textContent=t('No se pudieron añadir los comunicados.','Press releases are unavailable.'))
const area=$('#personal'),prefix='Transparencia · '
async function api(body){
if(!initial||initial!==token())throw Error()
const r=await fetch(base+'hub',{method:'POST',headers:{Authorization:'Bearer '+initial,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'})
if(!r.ok||initial!==token())throw Error()
return r.json()
}
function signin(expired){
area.innerHTML='<p>'+ (expired?t('No se pudo consultar tu cuenta. Revisa tu sesión.','Account unavailable. Check your session.'):t('La consulta es pública. Entra con Llave Digital para enviar una solicitud y consultar tus respuestas.','Public access is open. Sign in to send requests and track replies.'))+'</p><a class="pill" href="'+login+'">'+t('Entrar con Llave Digital','Sign in with Llave Digital')+' →</a>'
}
async function personal(){
if(!initial)return signin(false)
try{
const home=await api({op:'home'})
const items=home.items.filter(x=>x.tipo==='solicitud'&&x.titulo.startsWith(prefix))
area.innerHTML='<div class="split"><form id="request"><label>'+t('Asunto','Subject')+'<input required maxlength="120" name="subject"></label><label>'+t('¿Qué información necesitas?','What information do you need?')+'<textarea required name="detail" rows="4" maxlength="1600"></textarea></label><p>'+t('Evita incluir CURP, contraseñas o datos bancarios. Dirección General recibirá tu solicitud.','Do not include personal identifiers, passwords or bank details. Your request goes to General Management.')+'</p><button>'+t('Enviar solicitud','Send request')+'</button><output id="result"></output></form><div><h3>'+t('Mis solicitudes recientes','My recent requests')+'</h3><div id="track"></div><a href="/digital/avisos/">'+t('Abrir mi buzón','Open inbox')+' →</a></div></div>'
const list=$('#track'),form=$('#request')
function history(){list.innerHTML=items.map(x=>'<details><summary>'+esc(x.titulo.slice(prefix.length))+' · '+esc(x.estado)+'</summary>Folio '+esc(x.id)+'<p>'+esc(x.detalle)+'</p><b>'+esc(x.respuesta||t('En espera de respuesta','Awaiting reply'))+'</b></details>').join('')||'<p>'+t('Aún no tienes solicitudes recientes.','No recent requests.')+'</p>'}
history()
form.onsubmit=async ev=>{
ev.preventDefault();const title=prefix+form.elements.subject.value.trim(),detail=form.elements.detail.value.trim(),b=form.querySelector('button')
if(!detail||title===prefix||b.disabled)return
b.disabled=true
try{
const x=await api({op:'request',kind:'solicitud',title,detail})
if(!items.some(a=>a.id===x.id))items.unshift({id:x.id,titulo:title,detalle:detail,estado:t('Enviada','Sent')})
history();form.reset();$('#result').textContent=t('Solicitud registrada. Folio ','Request recorded. Reference ')+x.id
}catch{$('#result').textContent=t('No se pudo confirmar el envío. Revisa tu buzón antes de reintentar.','Could not confirm. Check your inbox before retrying.')}
finally{b.disabled=false}
}
}catch{signin(true)}
}
personal()
if(new URLSearchParams(location.search).has('solicitar'))location.hash='cuenta'
if(location.hash==='#cuenta')$('#cuenta').scrollIntoView()
})()
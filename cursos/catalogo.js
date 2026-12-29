(()=>{
const seed=[{"id":"finanzas","name":"Finanzas Personales","category":"Economía cotidiana","weeks":26,"months":6,"description":"Construye una relación más consciente con tu dinero. Aprende a organizar tus recursos y a tomar decisiones con mayor claridad."},{"id":"auxilios","name":"Primeros Auxilios","category":"Cuidado y prevención","weeks":35,"months":8,"description":"Aprende conocimientos fundamentales para responder ante situaciones que requieren atención y primeros auxilios."},{"id":"excel","name":"Excel básico para el trabajo","category":"Herramientas de trabajo","weeks":8,"months":null,"description":"Organiza información y transforma tus datos en herramientas útiles para el trabajo y la vida diaria."},{"id":"canva","name":"Canva para redes y negocios","category":"Diseño digital","weeks":6,"months":null,"description":"Comunica tus ideas con piezas visuales claras y desarrolla contenido para la presencia digital de un negocio."},{"id":"atencion","name":"Atención al cliente y ventas","category":"Trato al cliente","weeks":6,"months":null,"description":"Practica una atención clara, respetuosa y orientada a resolver necesidades en cada etapa de una venta."},{"id":"negocios","name":"Administración de pequeños negocios","category":"Emprendimiento","weeks":8,"months":null,"description":"Construye una base de organización para las operaciones y los recursos de un pequeño negocio."},{"id":"marketing","name":"Marketing digital básico","category":"Comunicación digital","weeks":8,"months":null,"description":"Planea una presencia digital con objetivos claros y aprende a revisar los resultados de tu contenido."}]
const endpoint="https://script.google.com/macros/s/AKfycbx7EYBv8AL0iD9yfw0fzEvqzpVII7KOsvOpRB2aDVCKpn5NDCAyEHyZ56A5icFq7vHUXg/exec"
const $=id=>document.getElementById(id)
const base='https://evolvacademy.mx'
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const key='av.evolva.saved'
let courses=seed,mode='loading',saved=new Set()
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
function render(){
 const query=norm($('query').value)
 const rows=courses.filter(c=>(!$('only').checked||saved.has(c.name))&&norm([c.name,c.category,c.description].join(' ')).includes(query))
 $('count').textContent=rows.length===1?'1 curso':rows.length+' cursos'
 $('state').textContent=mode==='live'?'Oferta actualizada desde Evolva Academy.':mode==='loading'?'Consultando la oferta de Evolva…':'Catálogo de referencia. Confirma la disponibilidad en Evolva antes de inscribirte.'
 $('grid').innerHTML=rows.map((c,i)=>{
 const prior=seed.find(x=>x.name===c.name)
 const url=base+'/inscripcion/?diplomado='+encodeURIComponent(c.name)
 const period=c.durationLabel||(c.months?c.months+' meses':c.weeks?c.weeks+' semanas':'Duración por confirmar')
 const on=saved.has(c.name)
 return '<article><div class="meta"><small>'+html(c.category||'Evolva Academy')+'</small><button data-i="'+i+'" aria-label="Guardar '+html(c.name)+'" aria-pressed="'+on+'">'+(on?'★ Guardado':'☆ Guardar')+'</button></div><h2>'+html(c.name)+'</h2><b>'+html(period)+'</b><p>'+html(c.description)+'</p><div class="links"><a class="cta" rel="noopener noreferrer" target="_blank" href="'+html(url)+'">Inscribirme ↗</a>'+(prior?'<a href="'+base+'/cursos/'+prior.id+'/" rel="noopener noreferrer" target="_blank">Ver temario ↗</a>':'')+'</div></article>'
 }).join('')||'<p>'+(courses.length?'No hay coincidencias. Prueba otra búsqueda o desmarca el filtro de guardados.':'Evolva no tiene cursos publicados en este momento.')+'</p>'
 $('grid').querySelectorAll('button').forEach(b=>b.onclick=()=>{
 const name=rows[b.dataset.i].name
 if(saved.has(name))saved.delete(name);else saved.add(name)
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{$('notice').textContent='Los favoritos solo se conservarán en esta pestaña.'}
 render();$('grid').querySelectorAll('button')[b.dataset.i]?.focus({preventScroll:true})
 })
}
async function refresh(){
 $('refresh').disabled=true;mode='loading';render()
 try{
 const r=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'v21_public_catalog'}),signal:AbortSignal.timeout(22000)})
 const d=await r.json()
 if(!r.ok||!d.ok||!d.available||!Array.isArray(d.courses)||!d.courses.every(c=>typeof c?.name==='string'&&c.name.trim()))throw Error()
 courses=Array.from(new Map(d.courses.map(c=>[c.name,{name:c.name,category:c.category,description:c.description,durationLabel:c.plan?.durationLabel,months:c.plan?.months,weeks:c.plan?.weeks}])).values())
 mode='live'
 }catch{mode='fallback';courses=seed}
 $('refresh').disabled=false;render()
}
$('query').oninput=render;$('only').onchange=render;$('refresh').onclick=refresh
refresh()
})()
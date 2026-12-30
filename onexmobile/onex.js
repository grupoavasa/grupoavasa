const $=id=>document.getElementById(id)
const keys=['avasa.portal.v1','avasa.candidato.v1']
const token=()=>sessionStorage.getItem(keys[0])||sessionStorage.getItem(keys[1])
const base='https://qslrledujufeeltimwec.supabase.co/functions/v1/'
let data,timer
function notify(s){
 $('notice').textContent=s
 clearTimeout(timer)
 timer=setTimeout(()=>$('notice').textContent='',6000)
}
function quote(){
 const amount=Number($('amount').value),d=data?.descuento||0
 $('total').textContent='Total estimado $'+(amount*(100-d)/100)+' MXN · '+(data?d+'% de descuento':'Precio regular')
}
$('amount').onchange=quote
quote()
async function api(op,fields={}){
 const r=await fetch(base+'avasa-onex',{method:'POST',headers:{Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify({op,...fields})})
 if(!r.ok)throw Error(r.status===401?'Vuelve a entrar con Llave Digital.':'No pudimos consultar Onex. Inténtalo de nuevo.')
 return r.json()
}
function cards(id,items,staff=false){
 $(id).replaceChildren()
 for(const x of items){
  const card=document.createElement('article'),title=document.createElement('h3'),detail=document.createElement('small'),btn=document.createElement('button')
  title.textContent=x.servicio
  detail.textContent=[x.linea,x.monto?'$'+x.monto+' MXN · '+x.descuento+'% de descuento':'',x.estado,'Folio '+x.folio].filter(Boolean).join(' · ')
  btn.textContent=staff?'Marcar en revisión':'Eliminar solicitud'
  btn.onclick=async()=>{
   if(!staff&&!confirm('¿Eliminar esta solicitud?'))return
   try{
    if(staff)cards(id,(await api('review',{folio:x.folio})).items,true)
    else render(await api('cancel',{folio:x.folio}))
   }catch(e){notify(e.message)}
  }
  card.append(title,detail,btn)
  $(id).append(card)
 }
 if(!items.length)$(id).textContent='Sin solicitudes.'
}
function render(d){
 data=d
 $('login').href='#cuenta'
 $('login').title='Mi cuenta Onex'
 $('cuenta').hidden=false
 $('profile').textContent='Llave Digital · '+d.descuento+'% de descuento en recargas'
 $('admin').hidden=!d.admin
 cards('items',d.items)
 quote()
 for(const f of document.forms){
  const exists=d.items.some(x=>x.servicio===f.dataset.service)
  f.querySelector('button').textContent=exists?'Ver solicitud registrada':f.dataset.service==='Recarga'?'Registrar interés':'Solicitar información'
  f.noValidate=exists
 }
}
for(const f of document.forms){
 const btn=f.querySelector('button')
 btn.textContent='Entrar con Llave Digital'
 f.noValidate=true
 f.onsubmit=async e=>{
  e.preventDefault()
  if(!data){sessionStorage.setItem('onex.section',f.closest('section').id);location.assign($('login').href);return}
  const servicio=f.dataset.service
  if(data.items.some(x=>x.servicio===servicio)){location.hash='cuenta';return}
  btn.disabled=true
  try{
   render(await api('request',{servicio,linea:f.elements.linea?.value||'',monto:servicio==='Recarga'?Number($('amount').value):0}))
   if(f.elements.linea)f.elements.linea.value=''
   $('cuenta').scrollIntoView()
   notify('Consulta tu folio en Mi Onex.')
  }catch(e){notify(e.message)}finally{btn.disabled=false}
 }
}
$('admin').onclick=async()=>{try{cards('reviews',(await api('review')).items,true)}catch(e){notify(e.message)}}
$('exit').onclick=async()=>{
 const employee=sessionStorage.getItem(keys[0])
 try{await fetch(base+(employee?'portal-avasa':'avasa-talento'),{method:'POST',headers:{Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify({op:employee?'logout':'exit'})})}
 finally{[...keys,'avasa.admin','onex.section'].forEach(k=>sessionStorage.removeItem(k));location.replace('./')}
}
if(token())api('profile').then(d=>{
 render(d)
 const target=sessionStorage.getItem('onex.section')
 sessionStorage.removeItem('onex.section')
 if(['recargas','portabilidad'].includes(target))$(target).scrollIntoView()
}).catch(e=>notify(e.message))
window.onpageshow=e=>{if(e.persisted)location.reload()}

const banners=[
 [$('headline').textContent,$('copy').innerHTML,'Me interesa','portabilidad'],
 ['Calcula tu recarga','Elige un monto de referencia.<br>Consulta cuánto pagarías con tu descuento.','Calcular','recargas'],
 ['Beneficios de Grupo AVASA','40% para empleados activos.<br>100% para becarios vigentes.','Ver beneficios','beneficios'],
 ['¿Quieres una línea nueva?','Registra tu interés con Llave Digital.<br>Consulta tu folio en Mi Onex.','Conocer más','nueva']
]
const dots=[...document.querySelectorAll('.pages button')].slice(1)
let slide=0,rotation
function showSlide(n){
 slide=(n+4)%4
 const [title,copy,label,id]=banners[slide]
 $('headline').textContent=title
 $('copy').innerHTML=copy
 $('action').textContent=label
 $('action').href='#'+id
 dots.forEach((b,i)=>b.setAttribute('aria-current',String(i===slide)))
}
function rotate(on){
 clearInterval(rotation)
 rotation=on?setInterval(()=>showSlide(slide+1),7500):null
 $('play').textContent=on?'Ⅱ':'▶'
 $('play').setAttribute('aria-label',on?'Pausar carrusel':'Reproducir carrusel')
}
function choose(i){rotate(false);showSlide(i)}
dots.forEach((b,i)=>b.onclick=()=>choose(i))
$('prev').onclick=()=>choose(slide-1)
$('next').onclick=()=>choose(slide+1)
$('play').onclick=()=>rotate(!rotation)
showSlide(0)
rotate(!matchMedia('(prefers-reduced-motion: reduce)').matches)
document.querySelector('.stage').onfocusin=()=>rotate(false)
document.querySelector('.strip button').onclick=e=>e.currentTarget.parentElement.hidden=true
const finder=$('find'),results=$('results')
const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
function search(){
 const q=clean(finder.value)
 results.replaceChildren()
 for(const link of document.querySelectorAll('.short a,footer a[href*="digital"],footer a[href="#ayuda"],footer a[href="/atencion/"]')){
 const label=link.textContent.trim()
 if(clean(label+(label.includes('Beneficios')?' descuento becarios empleados':label.includes('Portabilidad')?' cambiar numero':label.includes('Llave')?' mi onex iniciar sesion':'')).includes(q)){
 const a=document.createElement('a');a.href=link.href;a.textContent=label;results.append(a)
 }
 }
 if(!results.children.length)results.textContent='Sin resultados'
 results.hidden=!q
}
finder.oninput=finder.onfocus=search
finder.onkeydown=e=>{if(e.key==='Enter')results.querySelector('a')?.click()}
function closeMenus(target){
 if(!target?.closest('.search')||target.closest('a'))results.hidden=true
 document.querySelectorAll('header details').forEach(d=>{if(!d.contains(target)||target?.closest('a'))d.open=false})
}
document.addEventListener('click',e=>closeMenus(e.target))
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus(null)})

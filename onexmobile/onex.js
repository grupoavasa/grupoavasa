const $=id=>document.getElementById(id)
const keys=['avasa.portal.v1','avasa.candidato.v1']
const token=()=>sessionStorage.getItem(keys[0])||sessionStorage.getItem(keys[1])
const base='https://qslrledujufeeltimwec.supabase.co/functions/v1/'
let data,timer,plans=[],loading=false
const page=document.querySelector('main').dataset.page
const path=id=>'/onexmobile/'+({nueva:'linea-nueva',ayuda:'atencion'}[id]||id)+'/'
const loginUrl='/digital/?vista=login&servicio=onex'
const selected=()=>plans.find(p=>p.id===$('amount')?.value)
const cost=n=>Number((n*(100-(data?.descuento||0))/100).toFixed(2))
function display(){
 const box=$('plans')
 if(!box)return
 box.replaceChildren()
 if(!plans.length)box.textContent='Por ahora no hay paquetes publicados.'
 for(const p of plans){
 const card=document.createElement('article')
 function add(tag,txt){const el=document.createElement(tag);el.textContent=txt;card.append(el);return el}
 add('h3',p.nombre)
 add('strong',p.gb+' GB')
 add('div','Vigencia de '+p.dias+(p.dias===1?' día':' días'))
 add('p','$'+p.precio+' MXN'+(data?.descuento?' · Con descuento $'+cost(p.precio)+' MXN':''))
 const link=add('a','Elegir paquete →')
 link.className='btn';link.href=path('recargas')+'?plan='+p.id
 box.append(card)
 }
}
async function catalog(){
 const select=$('amount'),wanted=new URLSearchParams(location.search).get('plan')
 try{
 if(select){loading=true;select.disabled=true;quote()}
 const r=await fetch(base+'onex-catalogo',{cache:'no-store'})
 if(!r.ok)throw Error()
 plans=(await r.json()).items
 display()
 if(select){
 for(const p of plans)select.add(new Option(p.nombre+' · '+p.gb+' GB · '+p.dias+' días · $'+p.precio,p.id))
 const saved=new URLSearchParams(location.search).get("monto");if(saved&&[...select.options].some(o=>o.value===saved))select.value=saved
 if(wanted){
 select.value=wanted
 if(!selected()){select.selectedIndex=-1;notify('Paquete no disponible. Elige otro monto.')}
 }
 }
 }catch{
 if($('plans'))$('plans').textContent='No se pudo cargar el catálogo. Actualiza la página.'
 if(select&&wanted){select.selectedIndex=-1;notify('No pudimos verificar el paquete. Vuelve a intentarlo.')}
 }
 if(select){loading=false;select.disabled=false}
 quote()
}
if($('plans')||$('amount'))catalog()
if($('access'))$('access').onclick=()=>sessionStorage.setItem('onex.return','mionex/')

function notify(s){
 $('notice').textContent=s
 clearTimeout(timer)
 timer=setTimeout(()=>$('notice').textContent='',6000)
}
function quote(){
 if(!$('amount'))return
 const btn=$('amount').form.querySelector('button')
 if(loading){btn.disabled=true;$('total').textContent='Consultando paquete…';return}
 btn.disabled=!$('amount').value
 if(btn.disabled){$('total').textContent='Selecciona un monto o paquete';return}
 const amount=selected()?.precio||Number($('amount').value),d=data?.descuento||0
 $('total').textContent='Total estimado $'+(cost(amount))+' MXN · '+(data?d+'% de descuento':'Precio regular')
}
if($('amount'))$('amount').onchange=quote
quote()
async function api(op,fields={}){
 const r=await fetch(base+'avasa-onex',{method:'POST',headers:{Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify({op,...fields})})
 if(r.status===409)throw Error("El paquete cambió. Actualiza la página.")
 if(!r.ok)throw Error(r.status===401?'Vuelve a entrar con Llave Digital.':'No pudimos consultar Onex. Inténtalo de nuevo.')
 return r.json()
}
function cards(id,items,staff=false){
 $(id).replaceChildren()
 for(const x of items){
  const card=document.createElement('article'),title=document.createElement('h3'),detail=document.createElement('small'),btn=document.createElement('button')
  title.textContent=x.servicio
  detail.textContent=[x.paquete,x.linea,x.monto?'$'+x.monto+' MXN · '+x.descuento+'% de descuento':'',x.estado,'Folio '+x.folio].filter(Boolean).join(' · ')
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
 display();if($('enter'))$('enter').hidden=true
 $('login').title='Mi cuenta Onex'
 $('cuenta').hidden=page!=='mionex'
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
  if(btn.disabled)return
  if(!data){sessionStorage.setItem('onex.return',page+'/'+(selected()?'?plan='+selected().id:$('amount')?'?monto='+$('amount').value:''));location.assign(loginUrl);return}
  const servicio=f.dataset.service
  if(data.items.some(x=>x.servicio===servicio)){location.assign(path('mionex'));return}
  btn.disabled=true
  try{
   render(await api('request',{servicio,linea:f.elements.linea?.value||'',plan:selected()?.id,version:selected()?.version,monto:servicio==='Recarga'?selected()?.precio||Number($('amount').value):0}))
   if(f.elements.linea)f.elements.linea.value=''
   location.assign(path('mionex'))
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
 const back=sessionStorage.getItem('onex.return')
 sessionStorage.removeItem('onex.return')
 if(!page&&back&&/^(mionex|recargas|portabilidad|linea-nueva)\/(\?(plan|monto)=[a-f0-9-]+)?$/.test(back))location.replace('/onexmobile/'+back)
}).catch(e=>notify(e.message))
window.onpageshow=e=>{if(e.persisted)location.reload()}

if($('headline')){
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
 $('action').href=path(id)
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
}
document.querySelector('.strip button').onclick=e=>e.currentTarget.parentElement.hidden=true
const finder=$('find'),results=$('results')
const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
function search(){
 const q=clean(finder.value)
 results.replaceChildren()
 for(const link of document.querySelectorAll('footer a')){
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
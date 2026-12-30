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
 $('login').textContent='Mi Onex'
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

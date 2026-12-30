const mx=n=>Number(n).toLocaleString('es-MX',{style:'currency',currency:'MXN'})
function addNode(parent,tag,value,cls=''){
 const el=document.createElement(tag);el.textContent=value;el.className=cls;parent.append(el);return el
}
function historyOnex(box,l){
 const rows=[...l.onex_recargas].sort((a,b)=>b.creado.localeCompare(a.creado))
 const list=addNode(box,'details','')
 addNode(list,'summary','Historial de recargas ('+rows.length+')')
 if(!rows.length)addNode(list,'p','Aún no hay recargas registradas.')
 for(const x of rows)addNode(list,'p',new Date(x.creado).toLocaleString('es-MX')+' · '+x.concepto+' · '+mx(x.importe)+' de valor nominal')
}
let tab8=0
function switch8(i){
 tab8=i
 document.querySelectorAll('[data-view]').forEach(el=>el.hidden=Number(el.dataset.view)!==i)
 document.querySelectorAll('[data-tab]').forEach(el=>el.setAttribute('aria-current',String(Number(el.dataset.tab)===i)))
}
async function account8(op,fields={},auth=''){
 const r=await fetch(base+'onex-cuenta',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},body:JSON.stringify({op,...fields})})
 const d=await r.json()
 if(!r.ok)throw Error(r.status===403?'La Llave debe pertenecer al titular de la línea.':d.error||'No se pudo completar la operación.')
 return d
}
async function phone8(numero,password){
 const res=await account8('login',{numero,password})
 sessionStorage.setItem('onex.line',res.token)
 sessionStorage.removeItem('onex.return')
 render(await api('profile'))
}
function onexDashboard(d){
 const picker=$('number8'),old=picker.value
 picker.replaceChildren()
 for(const l of d.lineas)picker.add(new Option(l.numero,l.id,false,l.id===old))
 picker.hidden=!d.lineas.length
 picker.onchange=draw8
 $('profile').textContent=d.descuento?d.descuento+'% de descuento en recargas':'Explora tus beneficios Onex'
 $('hello').textContent='¡Hola'+(d.nombre?', '+d.nombre.split(' ')[0]:'')+'!'
 $('refresh8').onclick=async()=>{try{render(await api('profile'))}catch(e){notify(e.message)}}
 document.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>switch8(Number(el.dataset.tab)))
 draw8()
 if(sessionStorage.getItem('onex.pair')&&d.direct){tab8=3;sessionStorage.removeItem('onex.pair')}
 switch8(tab8)
 function draw8(){
 const l=d.lineas.find(x=>x.id===picker.value)
 const home=$('summary8'),usage=$('usage8'),settings=$('settings8'),parcel=$('parcel8')
 for(const el of [home,usage,settings,parcel])el.replaceChildren()
 $('stamp').textContent='Consulta del '+new Date().toLocaleString('es-MX')
 const action=(el,label,fn)=>{
 const btn=addNode(el,'button',label,'primary8')
 btn.onclick=async()=>{btn.disabled=true;try{await fn()}catch(e){notify(e.message)}finally{btn.disabled=false}}
 }
 if(!l){
 for(const el of [home,usage,settings])addNode(el,'p','No hay una línea asignada. Consulta tus solicitudes en Servicios o solicita un número nuevo.')
 addNode(home,'a','Solicitar línea','btn').href=path('linea-nueva')
 return
 }
 addNode(settings,'h3','Acceso a la línea '+l.numero)
 if(l.locked){
 for(const el of [home,usage,settings])addNode(el,'p','Esta línea tiene acceso independiente. Entra con tu número y contraseña Onex para consultar los datos o vincular tu Llave Digital.')
 action(home,'Entrar con número Onex',()=>{$('exit').click()})
 return
 }
 const expired=l.vence&&l.vence<new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Ciudad_Juarez'}).format(new Date())
 const gb=(expired||l.estado!=='Activa'?0:l.gb)+' GB'
 const date=l.vence?(expired?'Venció el ':'Vence el ')+l.vence.split('-').reverse().join('/'):'Sin vigencia'
 const card=addNode(home,'div','','summary8')
 const left=addNode(card,'div',''),right=addNode(card,'div','')
 addNode(left,'small',l.sim+' · '+l.estado)
 addNode(left,'h2',l.paquete||'Prepago Onex')
 addNode(left,'strong',gb,'metric8')
 addNode(left,'p','Datos disponibles')
 action(left,'Mostrar detalles',()=>switch8(1))
 addNode(right,'p','Saldo · '+mx(l.saldo))
 addNode(right,'p',date)
 const top=addNode(right,'a','Recargar','btn')
 top.href=path('recargas')
 top.onclick=()=>sessionStorage.setItem('onex.topup',l.numero)
 action(right,'Quiero un paquete',()=>switch8(2))
 addNode(home,'p','Saldo registrado el '+new Date(l.actualizado).toLocaleString('es-MX')+' · Sin medición en tiempo real.')
 const box=addNode(usage,'article','')
 addNode(box,'h3',l.numero+' · '+(l.paquete||'Prepago'))
 addNode(box,'strong',gb+' disponibles · '+mx(l.saldo))
 addNode(box,'p',date)
 historyOnex(box,l)
 const track=addNode(parcel,'article','')
 addNode(track,'h3','Seguimiento de '+l.sim+' · '+(l.logistica||'Sin novedades'))
 if(l.guia&&l.sim==='SIM física'){
 addNode(track,'p',l.paqueteria+' · '+l.guia)
 action(track,'Copiar guía',async()=>{await navigator.clipboard.writeText(l.guia);notify('Guía copiada')})
 }
 for(const ev of l.seguimiento||[])addNode(track,'p',ev.texto+' · '+new Date(ev.fecha).toLocaleString('es-MX'))
 if(!l.activada&&l.estado!=='Baja'){
 addNode(settings,'p','Crea una contraseña exclusiva de Mi Onex, de 12 a 128 caracteres. Después podrás entrar con el número de esta línea.')
 const form=addNode(settings,'form','')
 form.method='post'
 form.innerHTML='<label>Contraseña de Mi Onex<input type="password" required autocomplete="new-password" minlength="12" maxlength="128"></label><label>Repetir contraseña<input type="password" required minlength="12" maxlength="128" autocomplete="new-password"></label><label><input type="checkbox"> Vincular con mi Llave Digital para entrar también con ella</label><button class="primary8">Activar acceso Onex</button>'
 form.onsubmit=async e=>{
 e.preventDefault()
 const [a,b,check,btn]=form.elements
 if(a.value!==b.value){notify('Las contraseñas no coinciden.');return}
 btn.disabled=true
 try{
 await account8('activate',{id:l.id,password:a.value,link:check.checked},avToken())
 await phone8(l.numero,a.value)
 notify('Acceso Onex activado.')
 }catch(err){notify(err.message)}finally{form.reset();btn.disabled=false}
 }
 }else if(l.activada){
 addNode(settings,'p',l.vinculada?'Llave Digital vinculada.':'Acceso independiente con tu número Onex.')
 if(d.direct){
 if(l.vinculada)action(settings,'Desvincular Llave Digital',async()=>{
 if(!confirm('¿Quitar el acceso por Llave Digital a esta línea? Conservarás tu contraseña Onex.'))return
 await account8('unlink',{},direct8())
 render(await api('profile'))
 })
 else action(settings,avToken()?'Confirmar vinculación con Llave Digital':'Vincular Llave Digital',async()=>{
 if(!avToken()){sessionStorage.setItem('onex.pair','1');sessionStorage.setItem('onex.return','mionex/');location.assign(loginUrl);return}
 if(!confirm('¿Permitir el acceso a esta línea con la Llave Digital del titular?'))return
 await account8('link',{id:l.id,onex:direct8()},avToken())
 render(await api('profile'))
 })
 }else addNode(settings,'p','Para desvincular, inicia sesión con tu número Onex y contraseña.')
 }
 }
}
const $=id=>document.getElementById(id)
const keys=['avasa.portal.v1','avasa.candidato.v1']
const avToken=()=>sessionStorage.getItem(keys[0])||sessionStorage.getItem(keys[1])
const base='https://qslrledujufeeltimwec.supabase.co/functions/v1/'
let data,timer,plans=[],loading=false
const page=document.querySelector('main').dataset.page
const direct8=()=>sessionStorage.getItem('onex.line')
const using8=()=>['mionex','recargas','paquetes'].includes(page)&&!!direct8()
const token=()=>using8()?direct8():avToken()
const path=id=>'/onexmobile/'+({nueva:'linea-nueva',ayuda:'atencion'}[id]||id)+'/'
const loginUrl='/digital/?vista=login&servicio=onex'
const selected=()=>plans.find(p=>p.id===$('amount')?.value)
const cost=n=>Number((n*(100-(data?.descuento||0))/100).toFixed(2))
function display(){
 const box=$('plans')
 if(!box)return
 box.replaceChildren()
 if($('featured8'))$('featured8').replaceChildren()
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
 if($('featured8')&&$('featured8').childElementCount<3)$('featured8').append(card.cloneNode(true))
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
 if(using8())return account8(op,fields,direct8())
 const r=await fetch(base+'avasa-onex',{method:'POST',headers:{Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify({op,detalle:page==='mionex',...fields})})
 if(r.status===409)throw Error("El paquete cambió. Actualiza la página.")
 if(r.status===400)throw Error((await r.json()).error)
 if(!r.ok)throw Error(r.status===401?'Vuelve a entrar con Llave Digital.':'No pudimos consultar Onex. Inténtalo de nuevo.')
 return r.json()
}
function cards(id,items,staff=false){
 $(id).replaceChildren()
 for(const x of items){
  const card=document.createElement('article'),title=document.createElement('h3'),detail=document.createElement('small'),btn=document.createElement('button')
  title.textContent=x.servicio
  detail.textContent=[x.sim,x.sim?'Envío '+mx(x.envio):'',x.paquete,x.linea,x.monto?'$'+x.monto+' MXN · '+x.descuento+'% de descuento':'',x.estado,'Folio '+x.folio].filter(Boolean).join(' · ')
  btn.textContent=staff?'Marcar en revisión':'Eliminar solicitud'
  btn.onclick=async()=>{
   if(!staff&&!confirm('¿Eliminar esta solicitud?'))return
   try{
    if(staff)cards(id,(await api('review',{folio:x.folio})).items,true)
    else render(await api('cancel',{folio:x.folio}))
   }catch(e){notify(e.message)}
  }
  card.append(title,detail);if(!data?.direct)card.append(btn)
  $(id).append(card)
 }
 if(!items.length)$(id).textContent='Sin solicitudes.'
}
function render(d){
 data=d
 display();if($('enter')){$('enter').hidden=true;document.body.classList.add('signed')}
 $('login').title='Mi cuenta Onex'
 $('cuenta').hidden=page!=='mionex'
 $('profile').textContent='Llave Digital · '+d.descuento+'% de descuento en recargas'
 $('admin').hidden=!d.admin
 if($('hello'))$('hello').textContent=d.nombre?'Hola, '+d.nombre:'Mi Onex'
 if($('number8'))onexDashboard(d)
 if(d.direct&&$('amount')){
 const target=document.querySelector('input[name=linea]')
 target.value=d.lineas[0].numero;target.readOnly=true
 }
 cards('items',d.items)
 quote()
 for(const f of document.querySelectorAll('form[data-service]')){
  const exists=d.items.some(x=>x.servicio===f.dataset.service)
  f.querySelector('button').textContent=exists?'Ver solicitud registrada':f.dataset.service==='Recarga'?'Registrar interés':'Solicitar información'
  if(f.elements.sim){$('identity').disabled=exists;f.querySelector('fieldset').disabled=exists;f.querySelector('fieldset').hidden=exists;$('authNote').hidden=true}
  f.noValidate=exists
 }
}
for(const f of document.querySelectorAll('form[data-service]')){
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
   render(await api('request',{servicio,datos:f.elements.sim?Object.fromEntries(new FormData(f)):undefined,linea:f.elements.linea?.value||'',plan:selected()?.id,version:selected()?.version,monto:servicio==='Recarga'?selected()?.precio||Number($('amount').value):0}))
   if(f.elements.linea)f.elements.linea.value=''
   location.assign(path('mionex'))
   notify('Consulta tu folio en Mi Onex.')
  }catch(e){notify(e.message)}finally{btn.disabled=false}
 }
}
$('admin').onclick=()=>location.assign('/admin/onex/lineas/')
$('exit').onclick=async()=>{
 if(direct8()){
 try{await account8('logout',{},direct8())}catch{}
 sessionStorage.removeItem('onex.line')
 }
 const employee=sessionStorage.getItem(keys[0])
 try{if(avToken())await fetch(base+(employee?'portal-avasa':'avasa-talento'),{method:'POST',headers:{Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify({op:employee?'logout':'exit'})})}
 finally{[...keys,'avasa.admin','onex.section'].forEach(k=>sessionStorage.removeItem(k));location.replace('./')}
}
if(token())api('profile').then(d=>{
 render(d)
 const back=sessionStorage.getItem('onex.return')
 sessionStorage.removeItem('onex.return')
 if(!page&&back&&/^(mionex|recargas|portabilidad|linea-nueva)\/(\?(plan|monto)=[a-f0-9-]+)?$/.test(back))location.replace('/onexmobile/'+back)
}).catch(e=>{if(using8()){sessionStorage.removeItem('onex.line');notify('Vuelve a iniciar sesión en Mi Onex.')}else notify(e.message)})
window.onpageshow=e=>{if(e.persisted)location.reload()}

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
if($('shipping')){
 const f=document.querySelector('form[data-service]')
 const refresh=()=>{
 const physical=f.elements.sim.value==='SIM física'
 for(const id of ['shipping','device']){
 $(id).disabled=$(id).hidden=id==='shipping'?!physical:physical
 }
 $('fee').textContent=physical?'Envío de SIM física · $130 MXN':'eSIM · Sin envío ($0 MXN)'
 }
 if(sessionStorage.getItem('onex.sim')==='eSIM')f.elements.sim.value='eSIM'
 f.elements.sim.onchange=()=>{sessionStorage.setItem('onex.sim',f.elements.sim.value);refresh()}
 refresh()
}

if(page==='recargas'){
 const n=sessionStorage.getItem('onex.topup')
 sessionStorage.removeItem('onex.topup')
 if(n&&/^\d{10}$/.test(n))document.querySelector('input[name=linea]').value=n
}

if($('phoneLogin')){
 const phone=$('cell7'),pass=$('pass7'),show=$('show7'),go=$('go7'),form=$('phoneLogin'),info=$('loginInfo')
 let busy=false
 const valid=()=>{go.disabled=busy||!/^\d{10}$/.test(phone.value)||!pass.value}
 form.oninput=form.onchange=valid
 valid()
 show.onclick=()=>{
 const reveal=pass.type==='password'
 pass.type=reveal?'text':'password'
 show.setAttribute('aria-pressed',String(reveal))
 show.setAttribute('aria-label',reveal?'Ocultar contraseña':'Mostrar contraseña')
 $('slash7').style.display=reveal?'none':''
 }
 form.onsubmit=async e=>{
 e.preventDefault()
 if(busy||!form.reportValidity())return
 busy=true;valid();info.textContent='Verificando tu cuenta…'
 try{
 await phone8(phone.value,pass.value)
 info.textContent=''
 }catch(err){info.textContent=err.message}
 finally{pass.value='';busy=false;valid()}
 }
}

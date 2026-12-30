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
function showLines(lines){
 const root=document.getElementById('myLines')
 if(!root)return
 root.replaceChildren()
 if(!lines.length){addNode(root,'p','Todavía no tienes líneas vinculadas.');addNode(root,'a','Solicitar una línea →','btn').href='/onexmobile/linea-nueva/';return}
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Ciudad_Juarez'}).format(new Date())
 for(const l of lines){
 const card=addNode(root,'article','','accountLine')
 if(l.nombre_cliente)addNode(card,'b',l.nombre_cliente)
 addNode(card,'h3',l.numero+' · '+l.sim+' · '+l.estado)
 const grid=addNode(card,'div','','grid')
 const expired=l.vence&&l.vence<today
 for(const [name,v] of [['Saldo registrado',mx(l.saldo)],['Datos disponibles',(expired||l.estado!=='Activa'?0:l.gb)+' GB'],[l.paquete||'Sin paquete',l.vence?(expired?'Venció ':'Hasta ')+l.vence.split('-').reverse().join('/'):'Sin vigencia']]){
 const tile=addNode(grid,'div','')
 addNode(tile,'small',name);addNode(tile,'strong',v)
 }
 addNode(card,'p','Actualizado el '+new Date(l.actualizado).toLocaleString('es-MX'))
 const reload=addNode(card,'a','Recargar esta línea →','btn')
 reload.href='/onexmobile/recargas/'
 reload.onclick=()=>sessionStorage.setItem('onex.topup',l.numero)
 const parcel=addNode(card,'div','','parcel')
 addNode(parcel,'b','Seguimiento de '+l.sim+' · '+(l.logistica||'Sin actualización'))
 if(l.guia&&l.sim==='SIM física'){
 addNode(parcel,'p',l.paqueteria+' · Guía '+l.guia)
 const copy=addNode(parcel,'button','Copiar guía')
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(l.guia);copy.textContent='Guía copiada'}catch{copy.textContent='Selecciona el número para copiarlo'}}
 }
 const steps=addNode(parcel,'ol','')
 for(const ev of l.seguimiento||[])addNode(steps,'li',ev.texto+' · '+new Date(ev.fecha).toLocaleString('es-MX'))
 addNode(parcel,'small','El equipo de Onex actualiza el seguimiento manualmente.')
 historyOnex(card,l)
 }
}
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
  card.append(title,detail,btn)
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
 showLines(d.lineas||[])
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
 const r=await fetch(base+'avasa-central',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'login',usuario:phone.value,password:pass.value,portal:''})})
 if(!r.ok){info.textContent='Revisa tu celular registrado y contraseña, o entra con Llave Digital.';return}
 const d=await r.json()
 if(!d.token||(!d.empleados&&!d.vacantes))throw Error()
 for(const key of [...keys,'avasa.admin','onex.return'])sessionStorage.removeItem(key)
 if(d.empleados)sessionStorage.setItem(keys[0],d.token)
 if(d.vacantes)sessionStorage.setItem(keys[1],d.token)
 if(d.admin)sessionStorage.setItem('avasa.admin','1')
 render(await api('profile'));info.textContent=''
 }catch{info.textContent='No se pudo abrir Mi Onex. Vuelve a intentarlo.'}
 finally{pass.value='';busy=false;valid()}
 }
}

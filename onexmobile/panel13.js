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
const routes10=['','consumos','paquetes','servicios','ayuda','recargas','movimientos']
const initial10=()=>Math.max(0,routes10.indexOf(location.pathname.split('/').filter(Boolean).pop()))
let tab8=initial10()
const route10=i=>'/onexmobile/mionex/'+(i?routes10[i]+'/':'')
window.addEventListener('popstate',()=>{if($('number8'))switch8(initial10(),false)})
function switch8(i,push=true){
 if(push&&i!==tab8)history.pushState({},'',route10(i))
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
 const saved=sessionStorage.getItem('onex.tab10')
 if(saved!==null&&routes10[Number(saved)]!==undefined){sessionStorage.removeItem('onex.tab10');switch8(Number(saved))}
 const picker=$('number8'),old=picker.value||sessionStorage.getItem('onex.selected')
 const newNumber=sessionStorage.getItem('onex.new')
 if(newNumber)sessionStorage.removeItem('onex.new')
 picker.replaceChildren()
 for(const l of d.lineas)picker.add(new Option(l.numero,l.id,false,newNumber?l.numero===newNumber:l.id===old))
 picker.hidden=!d.lineas.length
 picker.onchange=()=>{$('done10').hidden=true;draw8()}
 $('profile').textContent=d.descuento?d.descuento+'% de descuento en recargas':'Explora tus beneficios Onex'
 $('hello').textContent='¡Hola'+(d.nombre?', '+d.nombre.split(' ')[0]:'')+'!'
 $('refresh8').onclick=async()=>{try{render(await api('profile'))}catch(e){notify(e.message)}}
 document.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>switch8(Number(el.dataset.tab)))
 draw8()
 if(sessionStorage.getItem('onex.pair')&&d.direct){tab8=3;sessionStorage.removeItem('onex.pair')}
 switch8(tab8)
 function draw8(){
 const l=d.lineas.find(x=>x.id===picker.value)
 window.club13?.(l,$('hub13'))
 const home=$('summary8'),usage=$('usage8'),settings=$('settings8'),parcel=$('parcel8')
 for(const el of [home,usage,settings,parcel,$('activity10'),$('checkout10')])el.replaceChildren()
 if(l)sessionStorage.setItem('onex.selected',l.id)
 if(!l||l.locked){
 for(const id of ['activity10','checkout10'])addNode($(id),'a','Abre Inicio para consultar el acceso a tu línea →','btn').href=route10(0)
 }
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
 activity10(l)
 const preselect=sessionStorage.getItem('onex.plan10')||new URLSearchParams(location.search).get('plan')
 checkout10(l,preselect)
 if(plans.length||!preselect)sessionStorage.removeItem('onex.plan10')
 const expired=l.vence&&l.vence<new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Ciudad_Juarez'}).format(new Date())
 const gb=(expired||l.estado!=='Activa'?0:l.gb)+' GB'
 const date=l.vence?(expired?'Venció el ':'Vence el ')+l.vence.split('-').reverse().join('/'):'Sin vigencia'
 dashboard12(home,usage,l)
 const box=addNode(usage,'article','')
 addNode(box,'h3',l.numero+' · '+(l.paquete||'Prepago'))
 addNode(box,'strong',gb+' disponibles · '+mx(l.saldo))
 addNode(box,'p',date)
 historyOnex(box,l)
 action(box,'Ver movimientos y PDF',()=>switch8(6))
 panel9(usage,l)

 action(home,'Estados de cuenta',()=>{switch8(1);usage.querySelector('.pdf9').scrollIntoView({block:'center'})})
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
 add('p','Referencia '+mx(p.precio)+' · Prueba $0 MXN')
 const link=add('a','Comprar por $0 →')
 link.className='btn';link.href=route10(5)+'?plan='+p.id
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
 if($('number8')&&data){
 const line=data.lineas.find(x=>x.id===$('number8').value)
 const wanted=sessionStorage.getItem('onex.plan10')||new URLSearchParams(location.search).get('plan')
 if(wanted&&line&&!line.locked){checkout10(line,wanted);sessionStorage.removeItem('onex.plan10')}
 else if(line&&!line.locked&&$('checkout10').querySelector('select')?.options.length===1)checkout10(line)
 }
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
if($('access'))$('access').onclick=()=>{
 sessionStorage.setItem('onex.return','mionex/')
 sessionStorage.setItem('onex.tab10',String(tab8))
 const wanted=new URLSearchParams(location.search).get('plan')
 if(wanted)sessionStorage.setItem('onex.plan10',wanted)
}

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
 if($('buy9')){ $('owner9').hidden=false;$('owner9').disabled=false;$('auth9').hidden=true;$('order9').textContent='Comprar línea · $0 MXN' }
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
 $('fee').textContent=physical?'Envío de referencia $130 · Total de prueba $0 MXN':'eSIM · Sin envío ($0 MXN)'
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

async function statement9(l,month,logoBytes,receipt){
 const {PDFDocument,StandardFonts,rgb}=window.AVDoc
 const pdf=await PDFDocument.create()
 const normal=await pdf.embedFont(StandardFonts.Helvetica),bold=await pdf.embedFont(StandardFonts.HelveticaBold)
 const logo=await pdf.embedJpg(logoBytes)
 const blue=rgb(.02,.28,.55),ink=rgb(.07,.2,.34),pale=rgb(.9,.96,1),white=rgb(1,1,1)
 const clean=x=>String(x??'').replace(/[^\x20-\x7e\xa0-\xff]/g,' ').trim()
 let page,y
 function text9(x,h,t,size=11,font=normal,color=ink){
 page.drawText(clean(t),{x,y:h,size,font,color})
 }
 function rect(h,height,c){page.drawRectangle({x:38,y:h,width:519,height,color:c})}
 function start(){
 page=pdf.addPage([595,842])
 rect(729,77,blue)
 page.drawImage(logo,{x:51,y:741,width:111,height:51})
 text9(195,771,receipt?'Comprobante de recarga':'Estado de cuenta de prueba',21,bold,white)
 text9(195,748,'ONEX MOBILE   /   '+(receipt?'PRUEBA':month)+'   /   Línea '+l.numero,11,normal,white)
 rect(685,32,pale)
 text9(52,697,'SIMULACIÓN   -   SIN VALIDEZ FISCAL NI COMO COMPROBANTE DE DOMICILIO',10,bold,blue)
 text9(40,34,'Grupo AVASA   /   Onex Mobile   /   Sin cobros ni servicio de red real',9)
 text9(494,34,'Pág. '+pdf.getPageCount(),9,bold)
 y=661
 }
 function space(n){if(y-n<56)start()}
 function wrap(str,w){
 const out=[];let line=''
 for(const ch of clean(str)){if(normal.widthOfTextAtSize(line+ch,11)>w){out.push(line);line=''}line+=ch}
 out.push(line);return out
 }
 function row(label,value){
 const lines=wrap(value,359);space(19*lines.length+6)
 text9(48,y,label,10,bold,blue)
 for(const line of lines){text9(180,y,line);y-=17}
 y-=6
 }
 function heading(t){space(54);rect(y-8,24,pale);text9(48,y,t,11,bold,blue);y-=29}
 const fmt=new Intl.DateTimeFormat('es-MX',{timeZone:'America/Ciudad_Juarez',day:'2-digit',month:'2-digit',year:'numeric'})
 const date=v=>fmt.format(new Date(v)),inMonth=v=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Ciudad_Juarez'}).format(new Date(v)).startsWith(month)
 const d=l.detalle_prueba,a=l.domicilio||{}
 start()
 if(receipt){
 const r=receipt,x=r.resumen
 row('Folio',r.id)
 row('Fecha y hora',new Date(r.creado).toLocaleString('es-MX',{timeZone:'America/Ciudad_Juarez'})+' · Ciudad Juárez')
 row('Titular',x?.nombre||l.nombre_cliente||'Sin nombre registrado')
 row('Línea',x?.numero||l.numero)
 heading('Detalle de la operación simulada')
 row('Concepto',r.concepto)
 row('Valor nominal',mx(r.importe))
 row('Bonificación de prueba','- '+mx(r.importe))
 heading('Total pagado    '+mx(0)+' MXN   /   Sin cargo')
 if(x){
 row('Saldo anterior',mx(x.saldoAnterior))
 row('Saldo resultante',mx(x.saldo))
 row('Paquete',x.paquete||'Sin paquete')
 row('Datos disponibles',x.gb+' GB')
 row('Vigencia',x.vence||'Sin paquete vigente')
 }
 row('Información','Movimiento interno de prueba. No acredita un pago ni una activación de red.')
 return pdf.save()
 }
 row('Titular',l.nombre_cliente||'Sin nombre registrado')
 row('Domicilio',d?.domicilio||[a.calle,a.colonia,a.cp,a.ciudad,a.estado].filter(Boolean).join(', ')||'Sin domicilio registrado')
 row('Número y SIM',l.numero+' / '+l.sim+' / '+l.estado)
 row('Fecha de emisión',date(Date.now())+' · Importes en MXN')
 heading('Resumen actual al emitir el documento')
 row('Paquete',l.paquete||'Sin paquete')
 row('Vigencia',l.vence||'Sin vigencia')
 const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Ciudad_Juarez'}).format(new Date())
 row('Datos disponibles',(l.estado!=='Activa'||l.vence&&l.vence<now?0:l.gb)+' GB')
 row('Saldo registrado',mx(l.saldo))
 heading('Movimientos del periodo   /   '+month)
 let total=0
 if(d&&inMonth(d.fecha)){
 row(date(d.fecha),d.paquete+' · '+d.gb+' GB · '+d.dias+' días · '+mx(d.precio))
 row('Envío simulado',mx(d.envio))
 total+=Number(d.precio)+Number(d.envio)
 }
 const records=l.onex_recargas.filter(x=>inMonth(x.creado)).sort((a,b)=>a.creado.localeCompare(b.creado))
 if(!records.length&&!(d&&inMonth(d.fecha)))row('Actividad','Sin movimientos registrados en este periodo.')
 for(const r of records){row(date(r.creado),r.concepto+' · '+mx(r.importe));total+=Number(r.importe)}
 space(115)
 row('Valor de referencia',mx(total))
 row('Bonificación de prueba','- '+mx(total))
 heading('Total a pagar    '+mx(0)+' MXN   /   Sin cargo')
 return pdf.save()
}
async function download9(l,month,receipt){
 try{
 const img=new Image();img.src='/onexmobile/logo.webp';await img.decode()
 const c=document.createElement('canvas');c.width=600;c.height=276
 c.getContext('2d').drawImage(img,0,(img.height-img.width*.46)/2,img.width,img.width*.46,0,0,600,276)
 const logo=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.94))
 const bytes=await statement9(l,month,await logo.arrayBuffer(),receipt)
 if(navigator.userAgent.includes('MiOnexApp/2')){
 let raw='';for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384))
 prompt('onexPDF',btoa(raw));return
 }
 const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
 const a=document.createElement('a');a.href=url;a.download='Onex-Prueba-'+l.numero+'-'+month+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
 }catch{notify('No se pudo crear el PDF. Actualiza la página y vuelve a intentarlo.')}
}
function panel9(container,l){
 const card=addNode(container,'article','','pdf9')
 addNode(card,'h3','Estados de cuenta')
 addNode(card,'p','Elige un mes para descargar el desglose de prueba. El saldo y los GB son los registrados al emitir el PDF.')
 const month=addNode(card,'input','');month.type='month';month.setAttribute('aria-label','Mes del estado de cuenta')
 month.max=month.value=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Ciudad_Juarez'}).format(new Date()).slice(0,7)
 if(l.detalle_prueba)month.min=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Ciudad_Juarez'}).format(new Date(l.detalle_prueba.fecha)).slice(0,7)
 month.required=true
 const save=addNode(card,'button','Descargar PDF','primary8')
 save.onclick=async()=>{if(!month.reportValidity()||!/^\d{4}-\d{2}$/.test(month.value))return;save.disabled=true;await download9(l,month.value);save.disabled=false}
}
if($('buy9')){
 const form=$('buy9'),els=form.elements,submit=$('order9'),result=$('result9')
 const pedido=crypto.randomUUID()
 let options=[]
 const cost9=()=>{
 const plan=options.find(p=>p.id===els.plan.value)
 const other=!els.lada.value
 $('other9').hidden=!other;els.custom.disabled=!other
 if(!plan)return
 const shipping=els.sim.value==='SIM física'?130:0
 const root=$('cost9');root.replaceChildren()
 for(const [label,amount] of [['Paquete',plan.precio],['Envío de referencia',shipping],['Bonificación',-(plan.precio+shipping)],['Total a pagar',0]]){
 const row=addNode(root,'div','')
 row.style.cssText='display:flex;justify-content:space-between;padding:6px;background:#e6f4ff'
 addNode(row,'span',label);addNode(row,'b',mx(amount))
 }
 }
 form.onchange=cost9
 form.onsubmit=async e=>{
 e.preventDefault()
 if(!data){
 sessionStorage.setItem('onex.return','linea-nueva/')
 sessionStorage.setItem('onex.choice',JSON.stringify([els.lada.value,els.custom.value,els.sim.value,els.plan.value]))
 location.assign(loginUrl);return
 }
 const plan=options.find(p=>p.id===els.plan.value)
 if(!plan||submit.disabled)return
 submit.disabled=true
 try{
 const res=await api('buyDemo',{pedido,lada:els.lada.value||els.custom.value,plan:plan.id,revision:plan.version,nombre:els.nombre.value,domicilio:els.domicilio.value,sim:els.sim.value,accepted:els.accepted.checked})
 if(direct8()){try{await account8('logout',{},direct8())}catch{}sessionStorage.removeItem('onex.line')}
 sessionStorage.setItem('onex.new',res.numero)
 form.replaceChildren()
 addNode(form,'h2','Tu número de prueba')
 addNode(form,'strong',res.numero).style.fontSize='30px'
 addNode(form,'p',plan.nombre+' · '+plan.gb+' GB · '+plan.dias+' días · $0 MXN')
 addNode(form,'p','No se realizó ningún cobro. En Mi Onex abre Consumos para descargar tu estado de cuenta.')
 addNode(form,'a','Ver mi línea →','btn').href=path('mionex')
 form.scrollIntoView({block:'center'})
 }catch(err){result.textContent=err.message;submit.disabled=false}
 }
 fetch(base+'onex-catalogo',{cache:'no-store'}).then(r=>r.json()).then(r=>{
 options=r.items
 els.plan.replaceChildren()
 for(const p of options)els.plan.add(new Option(p.nombre+' · '+p.gb+' GB · '+p.dias+' días · '+mx(p.precio),p.id))
 if(!options.length)throw Error()
 const choice=JSON.parse(sessionStorage.getItem('onex.choice')||'null')
 if(choice){els.lada.value=choice[0];els.custom.value=choice[1];els.sim.value=choice[2];if(options.some(p=>p.id===choice[3]))els.plan.value=choice[3];sessionStorage.removeItem('onex.choice')}
 cost9();submit.disabled=false
 }).catch(()=>result.textContent='No hay paquetes disponibles. Actualiza la página.')
}
function receiptButton(box,line,r){
 const btn=addNode(box,'button','Descargar comprobante PDF','primary8 receipt10')
 btn.type='button'
 btn.onclick=async()=>{btn.disabled=true;try{await download9(line,'Recarga-'+r.id,r)}finally{btn.disabled=false}}
}
function activity10(line){
 const root=$('activity10')
 root.replaceChildren()
 const rows=[...line.onex_recargas].sort((a,b)=>b.creado.localeCompare(a.creado))
 const filters=addNode(root,'div','','filter10')
 const kind=addNode(filters,'select','')
 kind.setAttribute('aria-label','Tipo de movimiento')
 for(const label of ['Todos','Saldo','Paquete'])kind.add(new Option(label,label))
 const month=addNode(filters,'input','');month.type='month';month.setAttribute('aria-label','Mes')
 const clear=addNode(filters,'button','Limpiar')
 clear.onclick=()=>{month.value='';kind.selectedIndex=0;show()}
 const out=addNode(root,'div','')
 function show(){
 out.replaceChildren()
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Ciudad_Juarez'})
 const filtered=rows.filter(r=>(kind.value==='Todos'||kind.value===(r.resumen?.tipo||(/saldo/i.test(r.concepto)?'Saldo':'Paquete')))&&fmt.format(new Date(r.creado)).startsWith(month.value))
 addNode(out,'p',filtered.length+' movimientos · Valor de referencia '+mx(filtered.reduce((a,r)=>a+Number(r.importe),0))+' · Pagado $0 MXN')
 for(const r of filtered){
 const row=addNode(out,'article','','movement10')
 const item=addNode(row,'div','')
 addNode(item,'small',new Date(r.creado).toLocaleString('es-MX',{timeZone:'America/Ciudad_Juarez'}))
 addNode(item,'h3',r.concepto)
 addNode(item,'small','Folio '+r.id)
 addNode(row,'b',mx(r.importe))
 receiptButton(row,line,r)
 }
 }
 kind.onchange=month.onchange=show;show()
}
function checkout10(line,preselect){
 const root=$('checkout10')
 if(!root)return
 root.replaceChildren()
 if(!line||line.locked||line.estado!=='Activa'){
 addNode(root,'p','Selecciona una línea activa para hacer una recarga.')
 addNode(root,'a','Comprar línea de prueba','btn').href=path('linea-nueva')
 return
 }
 const choices=addNode(root,'div','','choice10')
 addNode(choices,'small','LÍNEA · '+line.numero)
 addNode(choices,'h2','¿Qué quieres agregar?')
 const group=addNode(choices,'div','','amounts10')
 const select=addNode(choices,'select','')
 select.setAttribute('aria-label','Paquete de prepago')
 select.add(new Option('Elegir paquete de datos',''))
 for(const p of plans)select.add(new Option(p.nombre+' · '+p.gb+' GB · '+p.dias+' días',p.id))
 const summary=addNode(root,'article','','ticket10')
 let amount=100,order=crypto.randomUUID(),busy=false
 const amounts=[50,100,150,200,300,500]
 for(const n of amounts){
 const button=addNode(group,'button','$'+n)
 button.onclick=()=>{if(!busy){amount=n;select.value='';review()}}
 }
 select.onchange=review
 if(preselect&&plans.some(x=>x.id===preselect))select.value=preselect
 else if(preselect&&amounts.includes(Number(preselect)))amount=Number(preselect)
 else if(preselect){amount=0}
 function review(){
 order=crypto.randomUUID()
 summary.replaceChildren()
 const p=plans.find(x=>x.id===select.value)
 for(const btn of group.children)btn.setAttribute('aria-pressed',String(!p&&btn.textContent==='$'+amount))
 if(!p&&!amount){addNode(summary,'p','Elige una opción disponible.');return}
 const price=p?p.precio:amount
 addNode(summary,'small','RESUMEN DE PRUEBA')
 addNode(summary,'h2',p?p.nombre:'Recarga de saldo')
 addNode(summary,'p',p?'Reemplaza los datos actuales por '+p.gb+' GB durante '+p.dias+' días desde hoy. Conservas tu saldo.':'Tu saldo pasa de '+mx(line.saldo)+' a '+mx(Number(line.saldo)+amount)+'. Conservas tus GB y vigencia.')
 addNode(summary,'p','Precio de referencia   '+mx(price))
 addNode(summary,'p','Bonificación de prueba   −'+mx(price))
 addNode(summary,'h3','Total $0.00 MXN')
 const buy=addNode(summary,'button',p?'Activar paquete gratis':'Recargar gratis','primary8')
 buy.onclick=async()=>{
 if(busy)return
 busy=true;buy.disabled=select.disabled=true
 for(const btn of group.children)btn.disabled=true
 $('number8').disabled=true;$('refresh8').disabled=true
 buy.textContent='Aplicando…'
 let receipt
 try{
 const r=await api('applyDemo',{id:line.id,pedido:order,plan:p?.id,revision:p?.version,valor:p?null:amount})
 receipt=r.receipt
 }catch(err){
 notify(err.message);buy.textContent='Reintentar';buy.disabled=select.disabled=false
 for(const btn of group.children)btn.disabled=false
 }finally{busy=false;$('number8').disabled=false;$('refresh8').disabled=false}
 if(!receipt)return
 const done=$('done10')
 done.replaceChildren();done.hidden=false
 addNode(done,'strong',(p?'Paquete activado':'Saldo actualizado')+' · '+line.numero+' · $0 MXN')
 addNode(done,'p',receipt.concepto+' · Saldo '+mx(receipt.resumen.saldo)+' · '+receipt.resumen.gb+' GB · Vigencia '+(receipt.resumen.vence||'sin paquete'))
 receiptButton(done,line,receipt)
 const home=addNode(done,'button','Ver mi línea')
 home.onclick=()=>{switch8(0);window.scrollTo(0,0)}
 buy.textContent='Aplicado'
 try{render(await api('profile'))}catch{notify('Operación registrada. Pulsa Actualizar para ver los datos recientes.')}
 done.scrollIntoView({block:'center'})
 }
 }
 review()
}

function dashboard12(home,usage,l){
const day=s=>Date.parse(s+'T00:00:00Z')/86400000
const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Ciudad_Juarez'})
const today=day(fmt.format(new Date())),left=l.vence?day(l.vence)-today+1:null
const all=[...l.onex_recargas].sort((a,b)=>b.creado.localeCompare(a.creado))
const rows=all.filter(r=>r.resumen)
const start=rows.find(r=>r.resumen.tipo==='Paquete')
const base=start&&start.resumen.vence===l.vence&&start.resumen.paquete===l.paquete?start:null
const active=l.estado==='Activa'&&(left===null||left>0)
const gb=Number(l.gb),available=active?gb:0
const limit=base&&base.resumen.gb>=gb?Number(base.resumen.gb):0
const duration=base&&left!==null?day(l.vence)-day(fmt.format(new Date(base.creado)))+1:0
const n=addNode
home.replaceChildren()
const hero=n(home,'div','','hero12')
n(hero,'small',l.estado+'   /   '+l.sim+'   /   '+l.numero)
n(hero,'h2',l.paquete||'Prepago Onex')
const grid=n(hero,'div','','metrics12')
function metric(label,value,hint,frac){
 const card=n(grid,'div','')
 n(card,'small',label)
 n(card,'strong',value)
 if(frac!=null){const bar=n(card,'div','','bar12');n(bar,'i','').style.width=Math.max(0,Math.min(100,100*frac))+'%'}
 n(card,'span',hint)
}
const used=limit&&active?+(limit-gb).toFixed(2):null
metric('Datos disponibles',available+' GB',used!==null?used+' GB usados de '+limit:'Sin medición de consumo',used!==null?available/limit:null)
metric('Saldo de prueba',mx(l.saldo),'MXN · Sin cargos reales',null)
metric('Vigencia',left===null?'Sin fecha':left<1?'Vencida':left===1?'Último día':left+' días',l.vence?'Hasta el '+l.vence.split('-').reverse().join('/'):'Consulta tus paquetes',duration>0?left/duration:null)
const quick=n(home,'div','','quick12')
for(const [label,i] of [['Recargar',5],['Comprar paquete',2],['Comprobantes',6],['Ver consumos',1],['Mi SIM',3],['Ayuda',4]]){
 const b=n(quick,'button',label+'  →');b.onclick=()=>{switch8(i);window.scrollTo(0,0)}
}
const panels=n(home,'div','','panels12')
function graph(parent){
 const chart=n(parent,'article','','chart12')
 const select=n(chart,'select','');select.setAttribute('aria-label','Gráfica')
 for(const name of ['GB disponibles','Saldo en MXN','Consumo del paquete'])select.add(new Option(name,name))
 const plot=n(chart,'div','')
 function draw(){
 plot.replaceChildren()
 const mode=select.selectedIndex
 if(mode===2){
 if(used===null){n(plot,'p','Para calcular el consumo necesitas una activación registrada y vigente.');return}
 const ring=n(plot,'div','','ring12')
 ring.style.setProperty('--arc',used/limit*360+'deg')
 n(ring,'b',Math.round(used/limit*100)+'%')
 n(plot,'p',used+' GB usados · '+available+' GB disponibles')
 n(plot,'small','Diferencia entre los GB activados y los registrados hoy.');return
 }
 const key=mode?'saldo':'gb'
 const pts=rows.slice(0,6).reverse().map(r=>[fmt.format(new Date(r.creado)).slice(5).split('-').reverse().join('/'),Number(r.resumen[key])])
 pts.push(['Ahora',mode?Number(l.saldo):available])
 const max=Math.max(1,...pts.map(x=>x[1]))
 const bars=n(plot,'div','','bars12')
 for(const [title,v] of pts){
 const col=n(bars,'div','')
 n(col,'b',String(v));n(col,'i','').style.height=(v/max*100)+'px';n(col,'small',title)
 }
 n(plot,'small','Valores después de cada movimiento y al actualizar. Sin medición de red en tiempo real.')
 }
 select.onchange=draw;draw()
}
graph(panels);graph(usage)
const alerts=n(panels,'article','','alerts12')
const messages=[]
if(l.estado!=='Activa')messages.push('Estado de línea · '+l.estado)
if(left!==null&&left<=3)messages.push(left<=0?'Tu paquete venció.':left===1?'Tu paquete vence hoy.':'Tu paquete vence en '+(left-1)+' días.')
if(active&&(!gb||(limit&&gb<=limit*.2)))messages.push('Quedan '+gb+' GB disponibles.')
if(Number(l.saldo)<50)messages.push('Saldo de prueba inferior a $50.')
if(l.guia)messages.push('Guía disponible en Servicios · '+l.guia)
if(all.length)messages.push('Último movimiento · '+all[0].concepto+' · '+fmt.format(new Date(all[0].creado)))
const key='onex.read12.'+l.id
const stamp=[today,l.actualizado,all[0]?.id,l.logistica].join('-')
let read=false;try{read=localStorage.getItem(key)===stamp}catch{}
const title=n(alerts,'h3','Avisos')
for(const m of messages)n(alerts,'p',m)
if(!messages.length)n(alerts,'p','Tu línea está al día.')
else if(!read){
 title.textContent+=' · '+messages.length+' para revisar'
 const mark=n(alerts,'button','Marcar como leídos')
 mark.onclick=()=>{try{localStorage.setItem(key,stamp)}catch{}title.textContent='Avisos · Leídos';mark.hidden=true}
}
n(home,'small','Último registro de la línea · '+new Date(l.actualizado).toLocaleString('es-MX'))
}
;(()=>{
const staff=!!document.getElementById('staff13'),n=addNode,app=navigator.userAgent.includes('MiOnexApp/2')
let poll
function button(el,label,fn){
const b=n(el,'button',label);b.type='button'
b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){alert(e.message)}finally{b.disabled=false}}
return b}
function input(el,label,type='text',length=600){
const wrap=n(el,'label',label),x=n(wrap,'input','');x.type=type;x.maxLength=length;x.placeholder=label;return x}
function card(el,name){
const box=n(el,'details','');n(box,'summary',name);return box}
function list(el,items){
el.replaceChildren()
for(const i of items){
const row=n(el,'div','','event13')
n(row,'small',new Date(i.fecha).toLocaleString('es-MX')+' · '+i.tipo+(i.origen?' · '+i.origen:''))
n(row,'div',i.texto+(i.estado?' · '+i.estado:''))
if(staff&&i.estado==='Pendiente')for(const [name,action] of [['Aprobar','approve'],['Rechazar','reject']])button(row,name,async()=>{
if(confirm(name+' '+i.texto+' de prueba?')){await op(action,{event:i.id});await refresh()}})
if(staff&&i.origen)button(row,'Abrir línea',async()=>{number.value=i.origen;await refresh();number.focus()})
}
if(!items.length)n(el,'p','Sin movimientos.')
}
const op=(action,params={})=>call('club13',{staff:'yes',number:number.value.trim(),action,...params})
let number,feed,info,status
async function refresh(){
const r=await op('queue')
list(feed,r.items)
info.textContent=number.value?(await op('read')).club.puntos+' puntos disponibles':'Últimos movimientos y solicitudes pendientes'
}
if(staff){
const root=document.getElementById('staff13')
number=input(root,'Número Onex','tel',10)
button(root,'Consultar línea',refresh)
button(root,'Ver todas',async()=>{number.value='';await refresh()})
info=n(root,'h3','')
const amount=input(root,'Puntos a sumar o restar (ej. -10)','number')
const msg=input(root,'Mensaje o motivo del ajuste')
status=n(root,'p','')
for(const [title,action] of [['Ajustar puntos','points'],['Enviar aviso','notice'],['Responder al chat','chat']])button(root,title,async()=>{
if(!/^\d{10}$/.test(number.value)||!msg.value.trim())throw Error('Indica el número y el mensaje o motivo.')
if(action==='points'&&(!Number.isInteger(+amount.value)||!+amount.value||msg.value.length>200))throw Error('Usa puntos enteros y un motivo de hasta 200 caracteres.')
if(!confirm(title+' · '+number.value+' · '+(action==='points'?amount.value+' puntos · ':'')+msg.value))return
const r=await op(action,{text:msg.value,amount:action==='points'?+amount.value:null})
status.textContent=action==='points'?'Puntos actualizados':'Guardado en Mi Onex · Push web aceptados '+(r.push||0)
msg.value=amount.value='';await refresh()})
feed=n(root,'div','','feed13')
root.ontoggle=()=>{if(root.open)refresh().catch(e=>status.textContent=e.message)}
return
}
window.club13=async(l,root)=>{
clearInterval(poll)
root.replaceChildren()
if(!l||l.locked)return
const area=n(root,'div','','club13')
const get=(action='read',p={})=>api('club13',{action,id:l.id,...p})
try{
let state=await get()
if(!area.isConnected)return
const top=n(area,'div','','welcome13')
n(top,'small','ONEX PUNTOS   /   '+(state.club.alias||l.numero))
const score=n(top,'strong',state.club.puntos+' puntos')
n(top,'p','Recibe 1 punto por cada $10 de saldo que recargues.')
button(top,'Canjear 10 puntos por $10',async()=>{
if(confirm('¿Canjear 10 puntos por $10 de saldo de prueba?')){await get('redeem');render(await api('profile'))}})
const tools=n(area,'div','','tools13')
const send=card(tools,'Transferir saldo')
const target=input(send,'Línea de destino','tel',10),amount=input(send,'Importe de $1 a $500','number')
n(send,'p','Solo puedes tener una solicitud pendiente. El saldo se mueve al aprobarla el administrador.')
button(send,'Solicitar transferencia',async()=>{
if(!/^\d{10}$/.test(target.value)||!Number.isInteger(+amount.value)||+amount.value<1||+amount.value>500)throw Error('Revisa el número y el monto.')
if(confirm('¿Transferir $'+amount.value+' de prueba a '+target.value+'?')){
update(await get('transfer',{number:target.value,amount:+amount.value}));target.value=amount.value='';history.open=true}})
const family=card(tools,'Mis líneas familiares')
n(family,'p','Solo se muestran líneas de tu cuenta. Entra con Llave Digital para ver las vinculadas.')
for(const z of data.lineas.filter(x=>!x.locked))button(family,z.numero+' · '+z.estado,()=>{$('number8').value=z.id;$('number8').onchange()})
const alias=input(family,'Alias de la línea actual','text',35);alias.value=state.club.alias||''
button(family,'Guardar alias',async()=>{await get('alias',{text:alias.value});render(await api('profile'))})
n(family,'a','Agregar línea →').href='/onexmobile/linea-nueva/'
const auto=card(tools,'Renovación automática')
n(auto,'p',(state.club.renovar?'Activada':'Desactivada')+' · Renueva el mismo paquete al vencer por $0. Si cambia el catálogo, revisa la selección.')
button(auto,state.club.renovar?'Desactivar':'Activar renovación',async()=>{
const p=plans.find(x=>x.nombre===l.paquete)
if(!state.club.renovar&&(!p||!l.vence))throw Error('Primero activa un paquete vigente del catálogo.')
await get('auto',{plan:state.club.renovar?'':p.id});render(await api('profile'))})
const qr=card(tools,'Mi tarjeta digital')
qr.ontoggle=()=>{if(!qr.open||qr.children.length>1)return
n(qr,'h3',l.nombre_cliente||data.nombre||'Mi Onex')
n(qr,'p',l.numero+' · '+l.sim+' · Prueba')
const code=qrcode(0,'M');code.addData('tel:+52'+l.numero);code.make()
const img=n(qr,'img','');img.alt='QR con tu número de prueba';img.src=code.createDataURL(6,24)
n(qr,'p','El QR contiene solo tu número. No acredita identidad.') }
const inbox=card(tools,'Avisos y chat'),history=card(tools,'Historial de puntos y envíos')
const messages=n(inbox,'div','','feed13'),log=n(history,'div','','feed13')
const chat=input(inbox,'Mensaje para Atención')
button(inbox,'Enviar',async()=>{if(chat.value.trim()){update(await get('chat',{text:chat.value}));chat.value=''}})
button(inbox,'Actualizar',async()=>update(await get()))
const push=n(inbox,'p','Avisos opcionales en este dispositivo por 30 días. Solo para la última línea seleccionada al activar.')
for(const remove of [false,true])button(inbox,remove?'Desactivar avisos':'Activar avisos',async()=>{
if(app){
let endpoint=localStorage.getItem('onex.device13')||'android:'+crypto.randomUUID()
await get('read',{endpoint,remove})
localStorage.setItem('onex.device13',endpoint)
prompt('onexAlerts',remove?'off':endpoint)
}else{
if(!('serviceWorker'in navigator)||!('PushManager'in window))throw Error('Este dispositivo no admite push web.')
if(!remove&&await Notification.requestPermission()!=='granted')throw Error('Permiso de notificaciones desactivado.')
await navigator.serviceWorker.register('/onexmobile/mionex/sw13.js')
const reg=await navigator.serviceWorker.ready
let sub=await reg.pushManager.getSubscription()
if(!sub&&!remove){const key=(await get('read',{key:true})).pub;sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})}
if(sub){await get('read',{endpoint:sub.endpoint,remove});if(remove)await sub.unsubscribe()}
}
push.textContent=remove?'Avisos desactivados.':'Registro solicitado. Verifica los permisos de notificación del dispositivo.'})
function update(r){
state=r;score.textContent=r.club.puntos+' puntos'
const chatItems=r.items.filter(x=>['Aviso','Cliente','Atención'].includes(x.tipo))
list(messages,chatItems);list(log,r.items.filter(x=>!chatItems.includes(x)))
inbox.firstChild.textContent='Avisos y chat · '+chatItems.length
}
update(state)
poll=setInterval(async()=>{if(!area.isConnected){clearInterval(poll);return}if(!document.hidden&&inbox.open)try{update(await get())}catch{}},20000)
}catch(e){n(area,'p','Club Onex · '+e.message)}
}
})()
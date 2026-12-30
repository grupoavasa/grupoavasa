(()=>{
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
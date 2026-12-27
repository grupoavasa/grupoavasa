(()=>{
const $=id=>document.getElementById(id),keys=['avasa.portal.v1','avasa.candidato.v1']
const routes={empleados:['Empleados','/empleados/'],admin:['Administración','/admin/'],vacantes:['Vacantes','/vacantes/perfil/']}
const param=new URLSearchParams(location.search),portal=param.get('portal')||({ '#ingresar':'empleados','#tramites':'empleados','#registro':'vacantes' }[location.hash]),target=Object.hasOwn(routes,portal)?portal:''
const beca=document.body.dataset.beca==='leona'||param.get('servicio')==='becas'
if(beca){$('destination').textContent=param.has('anterior')?'Beca Fundación AVASA':'Beca Leona Vicario';document.querySelector('a.create').href='/vacantes/perfil/?servicio=becas#registro'}
const embedded=beca&&param.get('vista')==='portal'&&window.frameElement?.id==='av-central-frame'
if(embedded){
 document.body.classList.add('en-becarios')
 document.querySelectorAll('a[href]').forEach(a=>{if(!a.getAttribute('href').startsWith('#'))a.target='_top'})
 const frame=window.frameElement
 new ResizeObserver(()=>{frame.style.height=Math.ceil(document.body.getBoundingClientRect().height+12)+'px'}).observe(document.body)
}
const message=$('message'),form=$('signin')
if(location.hash==='#registro'){location.replace(beca?'/vacantes/perfil/?servicio=becas#registro':'/vacantes/perfil/#registro');return}
if(target){$('destination').textContent=routes[target][0];document.querySelector('nav a[href="?portal='+target+'"]').setAttribute('aria-current','page')}
$('preview').hidden=target!=='admin'
$('show').onclick=()=>{const b=$('pass');b.type=b.type==='password'?'text':'password';$('show').setAttribute('aria-pressed',String(b.type==='text'));$('show').setAttribute('aria-label',b.type==='text'?'Ocultar contraseña':'Mostrar contraseña')}
const clear=()=>{keys.forEach(k=>sessionStorage.removeItem(k));sessionStorage.removeItem('avasa.admin')},base='https://qslrledujufeeltimwec.supabase.co/functions/v1/'
const token=()=>sessionStorage.getItem(keys[0])||sessionStorage.getItem(keys[1])
function open(d){
 clear()
 if(d.empleados)sessionStorage.setItem(keys[0],d.token)
 if(d.vacantes)sessionStorage.setItem(keys[1],d.token)
 if(d.admin)sessionStorage.setItem('avasa.admin','1')
 if(embedded&&(d.empleados||d.vacantes)){window.frameElement.dispatchEvent(new Event('avasa-ready'));return}
 if(beca&&(d.empleados||d.vacantes)){location.replace('/digital/becarios/'+(param.has('anterior')?'anterior/':param.has('consulta')?'?consulta=1':param.has('registro')?'?registro=1':''));return}
 if(param.get('servicio')==='atencion'&&(d.empleados||d.vacantes)){location.replace('/atencion/#solicitud');return}
 const available=['admin','empleados','vacantes'].filter(k=>d[k]===true)
 const next=target||available[0]
 if(next&&available.includes(next)){
 const suffix=target&&/^#[a-z]{1,28}$/.test(location.hash)&&location.hash!=='#ingresar'?location.hash:''
 $('destination').textContent=routes[next][0]
 location.replace(routes[next][1]+suffix);return
 }
 form.hidden=true;$('exit').hidden=false
 message.textContent='Tu cuenta no tiene permiso para entrar a este portal.'
 if(available.length){
 const k=available[0],a=document.createElement('a')
 a.href=routes[k][1];a.textContent='Ir a '+routes[k][0]+' →'
 $('choices').append(a);$('choices').hidden=false
 }
}
async function auth(t){
 const b=form.querySelector('.submit');b.disabled=true;message.textContent='Verificando tu acceso…'
 try{
 const r=await fetch(base+'avasa-central',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:JSON.stringify(t?{op:'session'}:{op:'login',portal:target,...Object.fromEntries(new FormData(form))})})
 const d=await r.json()
 if(!r.ok){if(t&&r.status===401)clear();throw Error(t?'Inicia sesión para continuar.':d.error||'Revisa tus datos.')}
 $('pass').value='';open(d)
 }catch(e){form.hidden=false;message.textContent=e instanceof TypeError?'No hay conexión. Vuelve a intentarlo.':e.message}
 finally{b.disabled=false}
}
form.onsubmit=e=>{e.preventDefault();auth()}
$('exit').onclick=async()=>{const employee=sessionStorage.getItem(keys[0]);try{await fetch(base+(employee?'portal-avasa':'avasa-talento'),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token()},body:JSON.stringify({op:employee?'logout':'exit'})})}finally{clear();location.replace(target?'/digital/?portal='+target:'/digital/')}}
if(param.has('activada'))message.textContent='Cuenta activada. Ya puedes iniciar sesión.';if(token()){form.hidden=true;auth(token())}
window.onpageshow=e=>{if(e.persisted)location.reload()}
})()

;(()=>{
const menu=document.getElementById('services'),size=document.getElementById('typeSize')
size.onclick=()=>size.setAttribute('aria-pressed',String(document.documentElement.classList.toggle('large')))
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}})
})()

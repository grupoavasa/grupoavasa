(()=>{
const $=id=>document.getElementById(id),keys=['avasa.portal.v1','avasa.candidato.v1']
const routes={empleados:['Empleados','/empleados/'],admin:['Administración','/admin/'],vacantes:['Vacantes','/vacantes/perfil/']}
const ui=window.avKey
const notify=s=>ui?ui.message(s):$('message').textContent=s
const destination=s=>ui?ui.destination(s):$('destination').textContent=s
const param=new URLSearchParams(location.search),portal=param.get('portal')||({ '#ingresar':'empleados','#tramites':'empleados','#registro':'vacantes' }[location.hash]),target=Object.hasOwn(routes,portal)?portal:''
const beca=document.body.dataset.beca==='leona'||param.get('servicio')==='becas'
if(param.get('servicio')==='onex')destination('Onex Mobile')
if(param.get('servicio')==='evolva')destination('Evolva Academy')
if(beca){destination(param.has('anterior')?'Beca Fundación AVASA':'Beca Leona Vicario');document.querySelector('a.create').href='/vacantes/perfil/?servicio=becas#registro'}
const embedded=beca&&param.get('vista')==='portal'&&window.frameElement?.id==='av-central-frame'
if(embedded){
 document.body.classList.add('en-becarios')
 document.querySelectorAll('a[href]').forEach(a=>{if(!a.getAttribute('href').startsWith('#'))a.target='_top'})
 const frame=window.frameElement
 new ResizeObserver(()=>{frame.style.height=Math.ceil(document.body.getBoundingClientRect().height+12)+'px'}).observe(document.body)
}
const message=$('message'),form=$('signin')
if(location.hash==='#registro'){location.replace(beca?'/vacantes/perfil/?servicio=becas#registro':'/digital/?vista=registro');return}
if(target){destination(routes[target][0]);document.querySelector('nav a[href="?portal='+target+'"]').setAttribute('aria-current','page')}
$('preview').hidden=target!=='admin'
$('show').onclick=()=>{const b=$('pass');b.type=b.type==='password'?'text':'password';$('show').setAttribute('aria-pressed',String(b.type==='text'));$('show').setAttribute('aria-label',(ui?.translate||(s=>s))(b.type==='text'?'Ocultar contraseña':'Mostrar contraseña'))}
const clear=()=>{keys.forEach(k=>sessionStorage.removeItem(k));sessionStorage.removeItem('avasa.admin')},base='https://qslrledujufeeltimwec.supabase.co/functions/v1/'
const token=()=>sessionStorage.getItem(keys[0])||sessionStorage.getItem(keys[1])
function authorizeEvolva(){
 if(!window.opener||window.top!==window.self){location.replace('https://evolvacademy.mx/llave/');return}
 const article=form.closest('article')
 const host=document.createElement('div')
 const root=host.attachShadow({mode:'closed'})
 root.innerHTML="<style>:host{display:block;min-width:0;color:#103440;font:16px/1.45 system-ui;overflow-wrap:anywhere;text-align:left}*{box-sizing:border-box}[hidden]{display:none!important}small{color:#00665d;letter-spacing:2px;font-size:12px;font-weight:750;text-transform:uppercase}h1{font:600 31px/1.14 Georgia;margin:10px 0}p{margin:12px 0}#msg,#terms,#complete p{font-size:15px}details{background:#f0f6f5;border-radius:12px;padding:14px;margin:16px 0}summary{cursor:pointer;color:#075956;font-weight:650}#info{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;margin-top:14px;font-size:14px}#info:empty{display:none}#info strong{color:#43666a}a{color:#00675f;font-size:14px;text-underline-offset:3px}label{cursor:pointer;display:flex;align-items:flex-start;gap:8px}input[type=checkbox]{width:18px;height:18px;flex:none;accent-color:#00675f}#photo{align-items:center}img{width:46px;height:46px;object-fit:contain;border-radius:8px}button{padding:15px;width:100%;background:#00675f;color:white;font:bold 16px system-ui;border:0;border-radius:10px;cursor:pointer}button:disabled{background:#dce7e6;color:#45615e;cursor:default}#cancel{display:block;text-align:center}#complete label{display:block}#complete input{width:100%;padding:12px;margin:5px 0 12px;border-radius:8px;border:1px solid #9ab8b5;font:inherit}code{display:block;background:#edf4f3;padding:12px}</style><main><small>Evolva Academy</small><h1 id=\"title\">Autoriza tu inscripción</h1><p id=\"msg\" role=\"status\">Consultando tu perfil…</p><form id=\"complete\" hidden><p id=\"owner\"></p><label id=\"curpRow\">CURP<input name=\"curp\" maxlength=\"18\" minlength=\"18\" autocapitalize=\"characters\" autocomplete=\"off\" spellcheck=\"false\"></label><label id=\"celularRow\">Celular<input name=\"celular\" type=\"tel\" maxlength=\"22\" autocomplete=\"tel\"></label><p>Verifica los datos antes de guardarlos. Para corregirlos después, contacta a Recursos Humanos. El envío a Evolva requiere tu autorización en el siguiente paso.</p><button id=\"save\" type=\"submit\">Guardar en AVASA y continuar</button></form><section hidden id=\"panel\"><details><summary>Revisar los datos que compartiré</summary><div id=\"info\"></div></details><label hidden id=\"photo\"><img alt=\"Foto de credencial\" id=\"pic\"><input type=\"checkbox\" id=\"include\"> Incluir esta foto</label><p><label><input type=\"checkbox\" id=\"yes\"> <span id=\"terms\"></span></label></p><button id=\"send\" disabled>Compartir con Evolva</button></section><p><a href=\"#\" id=\"cancel\">Cancelar</a></p></main>"
 for(const child of article.children)child.style.setProperty('display','none','important')
 article.append(host)
 article.setAttribute('aria-label','Autorización para Evolva Academy')
 host.scrollIntoView({block:'nearest'})
 
const $=id=>root.getElementById(id),originEA='https://evolvacademy.mx',say=t=>$('msg').textContent=t
$('cancel').onclick=()=>window.close()
const token=()=>sessionStorage.getItem('avasa.portal.v1')||sessionStorage.getItem('avasa.candidato.v1')
async function api(name,data){
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-'+name,{method:'POST',headers:{Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify(data)})
 if([401,403].includes(r.status)){keys.forEach(k=>sessionStorage.removeItem(k));location.replace('/digital/?servicio=evolva');throw Error('Volviendo a Llave Digital…')}
 const j=await r.json()
 if(r.status===422&&data.op==='preview'&&Array.isArray(j.missing))return j
 if(!r.ok)throw Error(j.error||'Intenta de nuevo.')
 return j
}
function details(p){
 const info=$('info');info.replaceChildren()
 for(const [k,v] of [['Nombre',p.nombre],['CURP',p.curp],['Correo',p.correo],['Celular',p.celular],['Pase',p.pase]]){
 if(!v)continue
 const label=document.createElement('strong'),value=document.createElement('span')
 label.textContent=k;value.textContent=v;info.append(label,value)
 }
}
let used=false
async function receive(e){
 if(used||e.origin!==originEA||e.source!==opener||e.data?.type!=='ea-request')return
 used=true
 const {file,id}=e.data
 try{
 if(!token()){location.replace('/digital/?servicio=evolva');return}
 root.querySelector('main').hidden=false
 if(e.data.mode==='campus'){
 $('title').textContent='¿Entrar a Evolva?'
 let p=await api('pase',{op:'preview'})
 if(p.missing){
 const form=$('complete')
 $('title').textContent='Completa tu perfil de AVASA'
 say('Tu empleo está activo. Solo faltan estos datos para tu primer acceso.')
 $('owner').textContent=p.nombre+' · '+p.correo
 for(const key of ['curp','celular']){
 const show=p.missing.includes(key)
 $(key+'Row').hidden=!show
 form.elements.namedItem(key).required=show
 form.elements.namedItem(key).disabled=!show
 }
 form.hidden=false
 await new Promise(resolve=>{form.onsubmit=async ev=>{
 ev.preventDefault()
 $('save').disabled=true
 try{
 await api('pase',{op:'complete',save:true,...Object.fromEntries(new FormData(form))})
 form.reset();form.hidden=true;resolve()
 }catch(err){say(err.message);$('save').disabled=false}
 }})
 say('Datos guardados. Consultando tu perfil…')
 p=await api('pase',{op:'preview'})
 if(p.missing)throw Error('Vuelve a abrir el pase para verificar tu perfil.')
 }
 $('title').textContent='¿Entrar a Evolva?'
 details(p)
 if(p.foto){$('photo').hidden=false;$('pic').src='data:image/jpeg;base64,'+p.foto;$('include').checked=false;$('include').onchange=()=>{$('yes').checked=false;$('send').disabled=true}}
 say('Usaremos tu perfil para darte acceso a los cursos disponibles con beca del 100 %.')
 const legal=document.createElement('p')
 legal.innerHTML='<a target="_blank" rel="noopener" href="https://evolvacademy.mx/privacidad/">Aviso de privacidad</a> · <a target="_blank" rel="noopener" href="https://evolvacademy.mx/reglamento/">Reglamento</a>'
 $('panel').prepend(legal)
 $('terms').textContent='Autorizo el envío de estos datos'+(p.foto?' y, solo si la selecciono, la foto':'')+' a Evolva Academy y acepto el aviso de privacidad y el reglamento del campus.'
 $('send').textContent='Autorizar y entrar'
 $('panel').hidden=false
 $('yes').onchange=()=>$('send').disabled=!$('yes').checked
 $('send').onclick=async()=>{
 if(!$('yes').checked||!opener||opener.closed)return
 $('send').disabled=true;$('yes').disabled=true
 try{
 $('include').disabled=true;say('Preparando tu acceso…')
 const r=await api('pase',{op:'issue',fingerprint:p.fingerprint,accept:true,includePhoto:$('include').checked})
 $('panel').hidden=true
 $('title').textContent='Tu acceso a Evolva'
 $('cancel').textContent='Cerrar'
 say('Correo del campus · '+r.email)
 if(r.password){
 const label=document.createElement('p');label.textContent='Guarda tu contraseña. Se muestra una sola vez.'
 const output=document.createElement('code');output.style.overflowWrap='anywhere';output.textContent=r.password
 $('msg').after(label,output)
 }
 opener.postMessage({type:'av-campus-session',id,session:r.session},originEA)
 if(!r.password)window.close()
 }catch(err){say(err.message);$('include').disabled=false;$('send').disabled=false;$('yes').disabled=false}
 }
 return
 }
 const p=await api('evolva',{})
 if(file){
 if(!(file instanceof File)||file.size>4194304||!file.name.toLowerCase().endsWith('.pdf'))throw Error('Selecciona un PDF de hasta 4 MB.')
 $('title').textContent='Guardar constancia'
 $('info').parentElement.open=true;$('info').style.display='block';$('info').textContent=p.nombre+' · '+file.name
 $('terms').textContent='Confirmo que es mi documento. Autorizo guardarlo en Estudios, visible para mí y Dirección General de AVASA.'
 $('send').textContent='Guardar en mi expediente'
 say('Se guardará una copia del PDF sin verificar su autenticidad.')
 }else{
 details(p)
 if(p.foto){$('photo').hidden=false;$('pic').src='data:image/jpeg;base64,'+p.foto}
 say('Revisa los datos que recibirá Evolva Academy para tu inscripción. Se mantienen los precios y requisitos del curso.')
 $('terms').textContent='Autorizo compartir los datos mostrados y la foto si la selecciono.'
 }
 $('panel').hidden=false
 $('yes').onchange=()=>$('send').disabled=!$('yes').checked
 $('send').onclick=async()=>{
 if(!$('yes').checked||!opener||opener.closed)return say('Vuelve a iniciar la conexión desde Evolva.')
 $('send').disabled=true;$('yes').disabled=true
 try{
 const current=await api('evolva',{})
 if(JSON.stringify(p)!==JSON.stringify(current))throw Error('El perfil cambió. Reinicia la conexión.')
 if(file){
 const contenido=await new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=fail;reader.readAsDataURL(file)})
 await api('expediente',{op:'upload',categoria:'estudios',archivo:file.name,contenido})
 }
 opener.postMessage({type:'ea-result',id,profile:file?null:{...p,foto:$('include').checked?p.foto:''}},originEA)
 $('panel').hidden=true;say(file?'Documento guardado.':'Datos enviados.');window.close()
 }catch(err){say(err.message||'Vuelve a intentarlo.');$('send').disabled=false;$('yes').disabled=false}
 }
 }catch(err){say(err.message)}
}
if(top===self&&opener){addEventListener('message',receive);opener.postMessage({type:'av-ready'},originEA);setTimeout(()=>{if(!used&&token()){root.querySelector('main').hidden=false;say('Reinicia el trámite desde Evolva Academy.')}},5000)}else say('Inicia la conexión desde Evolva Academy.')

}
function open(d){
 clear()
 if(d.empleados)sessionStorage.setItem(keys[0],d.token)
 if(d.vacantes)sessionStorage.setItem(keys[1],d.token)
 if(d.admin)sessionStorage.setItem('avasa.admin','1')
 if(param.get('servicio')==='onex'&&(d.empleados||d.vacantes)){location.replace('/onexmobile/');return}
 if(param.get('servicio')==='evolva'&&(d.empleados||d.vacantes)){authorizeEvolva();return}
 if(embedded&&(d.empleados||d.vacantes)){window.frameElement.dispatchEvent(new Event('avasa-ready'));return}
 if(beca&&(d.empleados||d.vacantes)){location.replace('/digital/becarios/'+(param.has('anterior')?'anterior/':param.has('consulta')?'?consulta=1':param.has('registro')?'?registro=1':''));return}
 if(param.get('servicio')==='atencion'&&(d.empleados||d.vacantes)){location.replace('/atencion/#solicitud');return}
 const available=['admin','empleados','vacantes'].filter(k=>d[k]===true)
 if((ui?.file||ui?.home)&&!target&&available.length){ui.records(d);return}
 const next=target||available[0]
 if(next&&available.includes(next)){
 const suffix=target&&/^#[a-z]{1,28}$/.test(location.hash)&&location.hash!=='#ingresar'?location.hash:''
 $('destination').textContent=routes[next][0]
 location.replace(routes[next][1]+suffix);return
 }
 form.hidden=true;$('exit').hidden=false
 notify('Tu cuenta no tiene permiso para entrar a este portal.')
 if(available.length){
 const k=available[0],a=document.createElement('a')
 a.href=routes[k][1];a.textContent='Ir a '+routes[k][0]+' →'
 ui?.option(a,routes[k][0]);$('choices').append(a);$('choices').hidden=false
 }
}
async function auth(t){
 const b=form.querySelector('.submit');b.disabled=true;notify('Verificando tu acceso…')
 try{
 const r=await fetch(base+'avasa-central',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:JSON.stringify(t?{op:'session'}:{op:'login',portal:target,...Object.fromEntries(new FormData(form))})})
 const d=await r.json()
 if(!r.ok){if(t&&r.status===401)clear();throw Error(t?'Inicia sesión para continuar.':d.error||'Revisa tus datos.')}
 $('pass').value='';open(d)
 }catch(e){form.hidden=false;notify(e instanceof TypeError?'No hay conexión. Vuelve a intentarlo.':e.message);if(ui?.home)form.hidden=false}
 finally{b.disabled=false}
}
form.onsubmit=e=>{e.preventDefault();auth()}
$('exit').onclick=async()=>{const employee=sessionStorage.getItem(keys[0]);try{await fetch(base+(employee?'portal-avasa':'avasa-talento'),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token()},body:JSON.stringify({op:employee?'logout':'exit'})})}finally{clear();location.replace(target?'/digital/?portal='+target:'/digital/')}}
if(param.has('activada'))notify('Cuenta activada. Ya puedes iniciar sesión.');if(token()&&param.get('vista')!=='registro'){form.hidden=true;auth(token())}
window.onpageshow=e=>{if(e.persisted)location.reload()}
})()

;(()=>{
const menu=document.getElementById('services'),size=document.getElementById('typeSize')
size.onclick=()=>size.setAttribute('aria-pressed',String(document.documentElement.classList.toggle('large')))
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}})
})()

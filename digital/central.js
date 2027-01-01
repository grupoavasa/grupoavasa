(()=>{
const $=id=>document.getElementById(id),keys=['avasa.portal.v1','avasa.candidato.v1']
const routes={empleados:['Empleados','/empleados/'],admin:['Administración','/admin/'],vacantes:['Vacantes','/vacantes/perfil/']}
const ui=window.avKey
const notify=s=>ui?ui.message(s):$('message').textContent=s
const destination=s=>ui?ui.destination(s):$('destination').textContent=s
const param=new URLSearchParams(location.search),portal=param.get('portal')||({ '#ingresar':'empleados','#tramites':'empleados','#registro':'vacantes' }[location.hash]),target=Object.hasOwn(routes,portal)?portal:''
const beca=document.body.dataset.beca==='leona'||param.get('servicio')==='becas'
if(param.get('servicio')==='onex')destination('Onex Mobile')
if(param.get('servicio')==='evolva'){
 destination('Evolva Academy')
 document.body.classList.add('eaFlow')
 const design=document.createElement('style')
 design.textContent="body.eaFlow{background:#f4f2ed;color:#102f3f;margin:0;font:16px/1.55 system-ui,sans-serif}\n.eaFlow #access{display:grid;grid-template-columns:47% 53%;width:min(1080px,94%);margin:clamp(22px,5vh,60px) auto;padding:0;min-height:0;border-radius:24px;overflow:hidden;box-shadow:0 14px 50px #122c3714;background:white}\n.eaFlow #access>section{display:flex;flex-direction:column;justify-content:space-between;text-align:left;padding:0;background:#0c3748;color:white;position:relative;overflow:hidden}\n.eaFlow #access>section:before,.eaFlow #access>section:after{display:none}\n.eaFlow #access>section .hero{width:100%;box-sizing:border-box;padding:clamp(28px,4vw,56px) clamp(26px,4vw,52px) 26px}\n.eaFlow #access>section .hero:before{content:'EVOLVA    /    AVASA';font:700 11px system-ui;letter-spacing:.19em;color:#f6ce93}\n.eaFlow #access .hero h1{font:normal clamp(42px,4.6vw,65px)/1.04 Georgia;letter-spacing:-.045em;color:white;margin:24px 0 16px}\n.eaFlow #access .hero h1 span{display:block;font:italic 1em Georgia;color:#ffd798;letter-spacing:inherit}\n.eaFlow #access .hero p{color:#d2e8e7;font-size:17px;line-height:1.5;margin:0}\n.eaFlow #access .hero details,.eaFlow #access .mark{display:none}\n.eaFlow #access .vistaEA{width:100%;height:auto;display:block;margin:auto 0 0}\n.eaFlow #access>article{box-sizing:border-box;align-self:center;background:white;border:none;margin:0;padding:clamp(26px,4vw,58px);min-width:0}\n.eaFlow #access .dest{background:#eef6f3;color:#18594f;border-radius:12px;font-size:14px}\n.eaFlow #access h2{font:normal 34px/1.1 Georgia;color:#0b3445;letter-spacing:-.025em}\n.eaFlow #access #signin input{border-radius:11px;min-height:46px}\n.eaFlow #access .submit,.eaFlow #connect{background:#00675f;color:white;border:none;border-radius:12px;font:650 16px system-ui;padding:16px;width:100%;cursor:pointer}\n.eaFlow #access .submit:hover,.eaFlow #connect:hover{background:#004c48}\n@media(max-width:760px){.eaFlow #access{display:block;width:min(94%,535px);margin:16px auto}.eaFlow #access>section .hero{padding:22px 24px}.eaFlow #access .hero h1{font-size:32px;margin:9px 0}.eaFlow #access .hero h1 span{display:inline;margin-left:6px}.eaFlow #access .hero p{font-size:14px;display:block}.eaFlow #access .vistaEA{display:none}.eaFlow #access>article{padding:24px}}"
 document.head.append(design)
 document.querySelector('#access>section')?.insertAdjacentHTML('beforeend',"<svg class=\"vistaEA\" viewBox=\"0 0 500 232\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\" aria-label=\"Amanecer entre los arcos del campus\"><defs><linearGradient id=\"solEA\" x2=\"0\" y2=\"1\"><stop stop-color=\"#ffe5aa\"/><stop offset=\"1\" stop-color=\"#ee986c\"/></linearGradient><linearGradient id=\"skyEA\" x2=\"0\" y2=\"1\"><stop stop-color=\"#0c3748\"/><stop offset=\"1\" stop-color=\"#228a84\"/></linearGradient></defs><path fill=\"url(#skyEA)\" d=\"M0 0H500V232H0z\"/><circle cx=\"302\" cy=\"109\" r=\"62\" fill=\"url(#solEA)\"/><g fill=\"none\" stroke=\"#ffe1aa\" opacity=\".42\"><circle cx=\"302\" cy=\"109\" r=\"76\"/><circle cx=\"302\" cy=\"109\" r=\"85\"/></g><path fill=\"#499d90\" d=\"M0 164L162 74l91 76 75-33 54 13 118-78v180H0z\"/><path fill=\"#16616a\" d=\"M0 154l151-48 67 56 42-13 66 13 86-58 88 34v94H0z\"/><path fill=\"#103c4b\" d=\"M0 186l150-56 92 42 100-7 105-32 53 50v49H0z\"/><path fill=\"#edb97a\" d=\"M268 165h48l107 67H116z\"/><path fill=\"#072e40\" fill-rule=\"evenodd\" d=\"M0 0h203v232H0z M30 232V118a67 67 0 01134 0v114zM374 232V115a106 106 0 01126-104v221h-28V80a56 56 0 00-58 56v96z\"/><path stroke=\"#d5ab78\" stroke-width=\"2\" fill=\"none\" d=\"M19 232V118a78 78 0 01156 0v114M383 232V118A100 100 0 01500 20\"/><path fill=\"#0a3948\" d=\"M0 190h199v12h-26v14h-26v16H0zm500-8H353v11h12v12h22v14h21v13h92z\"/><path stroke=\"#ffe4aa\" d=\"M0 190h199m-26 12H0m0 14h147m206-34h147m-135 11h135m-113 12h113m-92 14h92\"/><g fill=\"#ffdda4\"><path d=\"M111 77l2 7 7 2-7 2-2 7-2-7-7-2 7-2zM238 14l1 5 5 1-5 1-1 5-1-5-5-1 5-1z\"/></g></svg>")
}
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
 root.innerHTML="<style>:host{display:block;min-width:0;color:#103440;font:16px/1.45 system-ui;overflow-wrap:anywhere;text-align:left}*{box-sizing:border-box}[hidden]{display:none!important}small{color:#00665d;letter-spacing:2px;font-size:12px;font-weight:750;text-transform:uppercase}h1{font:600 31px/1.14 Georgia;margin:10px 0}p{margin:12px 0}#msg,#terms,#complete p{font-size:15px}details{background:#f0f6f5;border-radius:12px;padding:14px;margin:16px 0}summary{cursor:pointer;color:#075956;font-weight:650}#info{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;margin-top:14px;font-size:14px}#info:empty{display:none}#info strong{color:#43666a}a{color:#00675f;font-size:14px;text-underline-offset:3px}label{cursor:pointer;display:flex;align-items:flex-start;gap:8px}input[type=checkbox]{width:18px;height:18px;flex:none;accent-color:#00675f}#photo{align-items:center}img{width:46px;height:46px;object-fit:contain;border-radius:8px}button{padding:15px;width:100%;background:#00675f;color:white;font:bold 16px system-ui;border:0;border-radius:10px;cursor:pointer}button:disabled{background:#dce7e6;color:#45615e;cursor:default}#cancel{display:block;text-align:center}#complete label{display:block}#complete input{width:100%;padding:12px;margin:5px 0 12px;border-radius:8px;border:1px solid #9ab8b5;font:inherit}code{display:block;background:#edf4f3;padding:12px}:host{font-family:system-ui,sans-serif}main>small{display:flex;align-items:center;gap:9px;color:#75213d}main>small:before{content:'E';display:grid;place-items:center;width:33px;height:33px;background:#701c39;color:white;font:italic bold 23px Georgia;border-radius:50%}main h1{font:normal 34px/1.1 Georgia;letter-spacing:-.03em;color:#0c3748;margin-top:18px}#msg{line-height:1.55;color:#3e5964}details{background:#f1f7f5;border:1px solid #d7e8e4}#photo{padding:10px 14px;background:#fbf7ed;border-radius:12px}#panel button:hover:enabled{background:#004a45}#panel label{font-size:14px}#cancel{text-decoration:none;font-weight:600}#cancel:hover{text-decoration:underline}#panel>p:first-child{font-size:14px}</style><main><small>Evolva Academy</small><h1 id=\"title\">Autoriza tu inscripción</h1><p id=\"msg\" role=\"status\">Consultando tu perfil…</p><form id=\"complete\" hidden><p id=\"owner\"></p><label id=\"curpRow\">CURP<input name=\"curp\" maxlength=\"18\" minlength=\"18\" autocapitalize=\"characters\" autocomplete=\"off\" spellcheck=\"false\"></label><label id=\"celularRow\">Celular<input name=\"celular\" type=\"tel\" maxlength=\"22\" autocomplete=\"tel\"></label><p>Verifica los datos antes de guardarlos. Para corregirlos después, contacta a Recursos Humanos. El envío a Evolva requiere tu autorización en el siguiente paso.</p><button id=\"save\" type=\"submit\">Guardar en AVASA y continuar</button></form><section hidden id=\"panel\"><details><summary>Ver mis datos de AVASA</summary><div id=\"info\"></div></details><label hidden id=\"photo\"><img alt=\"Foto de credencial\" id=\"pic\"><input type=\"checkbox\" id=\"include\"> Incluir esta foto</label><p><label><input type=\"checkbox\" id=\"yes\"> <span id=\"terms\"></span></label></p><button id=\"send\" disabled>Compartir con Evolva</button></section><p><a href=\"#\" id=\"cancel\">Cancelar</a></p></main>"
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
 $('title').textContent='Tu acceso al campus'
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
 $('title').textContent='Tu acceso al campus'
 details(p)
 if(p.foto){$('photo').hidden=false;$('pic').src='data:image/jpeg;base64,'+p.foto;$('include').checked=false;$('include').onchange=()=>{$('yes').checked=false;$('send').disabled=true}}
 say('Usaremos tu perfil para darte acceso a los cursos disponibles con beca del 100 %.')
 const legal=document.createElement('p')
 legal.innerHTML='<a target="_blank" rel="noopener" href="https://evolvacademy.mx/privacidad/">Aviso de privacidad</a> · <a target="_blank" rel="noopener" href="https://evolvacademy.mx/reglamento/">Reglamento</a>'
 $('panel').prepend(legal)
 const sync=document.createElement('input'),option=document.createElement('label'),original=token()
 sync.type='checkbox';option.append(sync,' Guardar las constancias que descargue en los próximos 10 minutos en Estudios, visible para mí y Dirección General. Mantén abierta esta ventana.')
 $('send').before(option)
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
 opener.postMessage({type:'av-campus-session',id,session:r.session,sync:sync.checked},originEA)
 if(sync.checked){
 const peer=opener,until=Date.now()+600000,status=document.createElement('p'),seen=new Set()
 $('msg').after(status);status.textContent='Conectando tu expediente…'
 const ping=setInterval(()=>{if(peer.closed||original!==token())return stop();peer.postMessage({type:'av-sync-ready',id,until},originEA)},1200)
 const stop=()=>{clearInterval(ping);removeEventListener('message',save);status.textContent='Conexión finalizada.'}
 async function save(e){
 if(e.source!==peer||e.origin!==originEA||e.data?.id!==id)return
 if(e.data.type==='ea-ack'){clearInterval(ping);status.textContent='Expediente conectado. Cierra esta ventana para detener el guardado.';return}
 if(e.data.type!=='ea-save'||original!==token()||Date.now()>=until)return
 const file=e.data.file
 try{
 if(!(file instanceof File)||file.size>4194304||!/^constancia-finalizacion-[\w.-]+\.pdf$/i.test(file.name)||await file.slice(0,5).text()!=='%PDF-')throw Error()
 const contenido=await new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=fail;reader.readAsDataURL(file)})
 if(original!==token()||Date.now()>=until||seen.size>=20||seen.has(file.name))throw Error()
 seen.add(file.name)
 await api('expediente',{op:'upload',categoria:'estudios',archivo:file.name,contenido})
 status.textContent='Guardada en Estudios · '+file.name
 peer.postMessage({type:'av-result',id,ok:true},originEA)
 }catch{status.textContent='No se guardó otra copia. Revisa Estudios o sube tu PDF manualmente.';peer.postMessage({type:'av-result',id,ok:false},originEA)}
 }
 addEventListener('message',save);setTimeout(stop,600000)
 }else if(!r.password)window.close()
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
 if(ui?.file&&!target&&available.length){ui.records(d);return}
 if(!target&&available.length&&(ui?.home||param.get('vista')==='login'||!param.has('servicio')&&!param.has('vista'))){const back=param.get('volver');location.replace(back==='transparencia'?'/transparencia/?solicitar=1#cuenta':["alianzas","clientes","denuncias","tramites","asistencia","operaciones","inversionistas","universidad","atencion","licitaciones","mi-avasa/agenda","mi-avasa/favoritos","mi-avasa/actividad","mi-avasa/mensajes","mi-avasa/dispositivos","mi-avasa/preferencias","mi-avasa/beneficios","mi-avasa/metas","mi-avasa/soporte","mi-avasa/centro-de-pagos","mi-avasa/campus","firma","citas","directorio","auditoria","compras","patrimonio","presupuesto","expedientes","comunicacion","encuestas","emergencias","organigrama","mi-avasa","admin/servicios","digital/wallet","digital/personal","admin/control","fundacion/programas","tesoreria/nomina","admin/tesoreria","becas/familias","digital/inicio","digital/identidad","digital/aplicaciones","digital/seguridad","digital/certificados","digital/avisos","beneficios","talento","tutores","comunidad","convenios","admin/plataformas","digital/estado"].includes(back)?'/'+back+'/':'/mi-avasa/');return}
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

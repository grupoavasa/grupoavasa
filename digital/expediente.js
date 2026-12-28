(()=>{
'use strict'
const $=id=>document.getElementById(id)
const root='https://qslrledujufeeltimwec.supabase.co/functions/v1/'
const tr=(es,en)=>document.documentElement.lang==='en'?en:es
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const token=()=>sessionStorage.getItem('avasa.portal.v1')||sessionStorage.getItem('avasa.candidato.v1')
async function call(op,data={}){
 const key=token()
 if(!key)throw Error(tr('Inicia sesión en AVASA Digital.','Please sign in.'))
 const r=await fetch(root+'avasa-expediente',{method:'POST',cache:'no-store',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({op,...data})})
 const d=await r.json()
 if(key!==token())throw Error(tr('La sesión cambió.','Session changed.'))
 if(!r.ok)throw Error(r.status===403?tr('Revisa tu sesión y permisos. La consulta general es exclusiva de Dirección General.','Check your session and permissions.'):d.error||'Error '+r.status)
 return d
}
const base64=file=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(file)})
async function download(id,team){
 const d=await call('download',{id,team})
 const bytes=Uint8Array.from(atob(d.contenido),c=>c.charCodeAt(0))
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
 if(hash!==d.sha||bytes.length!==d.bytes)throw Error(tr('No se pudo verificar el archivo.','File verification failed.'))
 return {blob:new Blob([bytes],{type:d.mime}),file:d.archivo}
}
const size=n=>n<1048576?Math.ceil(n/1024)+' KB':(n/1048576).toFixed(1)+' MB'
function mount(host,team,demo=false){
 host.classList.add('vault')
 const cats={identidad:tr('Identificación','ID'),estudios:tr('Estudios','Education'),laboral:tr('Trabajo','Work'),domicilio:tr('Domicilio','Address'),otro:tr('Otro','Other')}
 host.innerHTML='<div class="vaultTop"><small>AVASA DIGITAL &nbsp; / &nbsp; '+(team?'DIRECCIÓN GENERAL':tr('MI CUENTA','MY ACCOUNT'))+'</small><h2>'+(team?'Expedientes digitales':tr('Mis documentos','My documents'))+'</h2><p class="owner"></p></div>'
 if(demo){host.insertAdjacentHTML('beforeend','<p>Los documentos privados solo están disponibles con una sesión de Dirección General.</p>');return}
 host.insertAdjacentHTML('beforeend',(team?'<form class="findDoc"><label>Buscar titular o archivo<input name="query" type="search" maxlength="70"></label><button>Buscar</button></form>':'<form class="addDoc"><label>'+tr('Tipo de documento','Document type')+'<select name="categoria">'+Object.entries(cats).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label><label>'+tr('Archivo · PDF, JPG o PNG · hasta 4 MB','File · PDF, JPG or PNG · up to 4 MB')+'<input type="file" required name="archivo" accept=".pdf,.jpg,.jpeg,.png"></label><button>'+tr('Subir documento','Upload file')+'</button><small>'+tr('Solo tú y Dirección General de Grupo AVASA pueden consultar estos archivos. No subas contraseñas ni datos bancarios.','Only you and Grupo AVASA General Management can access these files. Do not upload passwords or banking details.')+'</small></form>')+'<p class="feedback" role="status"></p><div class="docList"></div><div class="pageActions"><button class="refresh">'+tr('Actualizar','Refresh')+'</button></div>')
 const find=s=>host.querySelector(s),form=find('form'),list=find('.docList'),note=s=>find('.feedback').textContent=s
 let offset=0,filter='',rev=0
 async function refresh(){
 const current=++rev
 const d=await call('list',{team,offset,filter})
 if(current!==rev||!list.isConnected)return
 if(team&&d.director)find(".pageActions").lastElementChild.hidden=false
 find('.owner').textContent=(team?'':d.name+' · ')+d.total+(team?'':' / 30')+tr(' documentos',' documents')
 list.innerHTML=d.items.map(x=>'<div class="docRow"><div><small>'+esc(cats[x.categoria])+' · '+size(x.bytes)+' · '+new Date(x.creado).toLocaleDateString(tr('es-MX','en-US'))+'</small><strong>'+esc(x.archivo)+'</strong>'+(team?'<span>'+esc(x.nombre)+' · '+esc(x.titular)+'</span>':'')+'</div><div>'+(team?'<button data-view="'+x.id+'">Ver</button>':'')+'<button data-get="'+x.id+'">'+tr('Descargar','Download')+'</button>'+(!team?'<button class="removeDoc" data-remove="'+x.id+'">'+tr('Eliminar','Delete')+'</button>':'')+'</div></div>').join('')||'<p>'+tr('No hay documentos para mostrar.','No documents to display.')+'</p>'
 if(team)list.insertAdjacentHTML('beforeend',(offset?'<button data-step="-30">Anterior</button>':'')+(offset+30<d.total?'<button data-step="30">Siguiente</button>':''))
 }
 if(team){
 const test=document.createElement('button')
 test.hidden=true;test.textContent='Probar carga y descarga'
 test.onclick=()=>run(test,async()=>{
 const tag='prueba-avasa-'+crypto.randomUUID()+'.png'
 const content='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
 const saved=await call('upload',{categoria:'otro',archivo:tag,contenido:content})
 try{
 const r=await call('list',{team:true,filter:tag})
 if(!r.items.some(x=>x.id===saved.id))throw Error('No se encontró la prueba en administración.')
 for(const side of [false,true]){
 const d=await download(saved.id,side)
 if(await base64(d.blob)!==content)throw Error('Archivo de prueba distinto.')
 }
 }finally{await call('remove',{id:saved.id})}
 await refresh()
 return 'Prueba correcta · Carga, consulta administrativa y ambas descargas verificadas. Archivo de prueba eliminado.'
 })
 find('.pageActions').append(test)
 }
 async function run(button,fn){
 button.disabled=true;note(tr('Procesando…','Working…'))
 try{const result=await fn();note(result||'')}catch(e){note(e.message)}finally{button.disabled=false}
 }
 form.onsubmit=e=>{e.preventDefault();run(form.querySelector('button'),async()=>{
 if(team){offset=0;filter=form.elements.query.value;return refresh()}
 const file=form.elements.archivo.files[0]
 if(!file||file.size>4194304||!file.size||!/[.](pdf|jpe?g|png)$/i.test(file.name))throw Error(tr('Selecciona un PDF, JPG o PNG de hasta 4 MB.','Select a PDF, JPG or PNG up to 4 MB.'))
 await call('upload',{categoria:form.elements.categoria.value,archivo:file.name,contenido:await base64(file)})
 form.reset();await refresh();return tr('Documento guardado.','File saved.')
 })}
 find('.refresh').onclick=e=>run(e.currentTarget,refresh)
 list.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 run(b,async()=>{
 if(b.dataset.step){offset+=Number(b.dataset.step);return refresh()}
 if(b.dataset.remove){
 if(!confirm(tr('¿Eliminar definitivamente este archivo?','Permanently delete this file?')))return
 await call('remove',{id:b.dataset.remove});return refresh()
 }
 const {blob,file}=await download(b.dataset.get||b.dataset.view,team)
 const url=URL.createObjectURL(blob)
 if(b.dataset.view){
 const modal=document.createElement('dialog');modal.className='docViewer'
 const close=document.createElement('button');close.textContent='Cerrar ×';close.onclick=()=>modal.close()
 const el=document.createElement(blob.type==='application/pdf'?'iframe':'img')
 el.title=file;el.src=url;modal.append(close,el);document.body.append(modal)
 modal.onclose=()=>{URL.revokeObjectURL(url);modal.remove()};modal.showModal()
 }else{
 const a=document.createElement('a');a.href=url;a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 })
 }
 run(find('.refresh'),refresh)
}
window.avVault=mount
if(!$('langD'))return
$('langD').addEventListener('change',()=>{if(!$('records').hidden)mount($('myFiles'),false)})
const q=new URLSearchParams(location.search)
if(q.get('vista')==='registro'){
 const form=$('publicSignup')
 $('signin').hidden=true;form.hidden=false
 $('destination').parentElement.hidden=true
 $('access').querySelector('.hero h1').hidden=true
 document.querySelector('.mini').href='?vista=login'
 document.querySelector('.skip').href='#publicSignup'
 const words=[
 ['Crear cuenta','Create account'],['Tu cuenta para todo Grupo AVASA. No necesitas postularte ni enviar un CV.','One account for Grupo AVASA. No job application or résumé required.'],
 ['Nombre completo','Full name'],['Correo electrónico','Email'],['Celular opcional · 10 dígitos','Mobile number · optional, 10 digits'],['Usuario · 5 a 30 letras sin acentos, números, _ o -','Username · 5 to 30 letters, numbers, _ or -'],['Contraseña · mínimo 12 caracteres','Password · at least 12 characters'],['Confirmar contraseña','Confirm password'],['Autorizo a Grupo AVASA a guardar estos datos para gestionar mi cuenta de AVASA Digital.','I authorize Grupo AVASA to store this information to manage my AVASA Digital account.'],['Crear mi cuenta','Create my account'],['Ya tengo cuenta · Iniciar sesión','I have an account · Sign in']]
 function paint(){form.querySelectorAll('[data-t]').forEach(el=>el.textContent=tr(...words[+el.dataset.t]))}
 paint();$('langD').addEventListener('change',paint)
 form.onsubmit=async e=>{
 e.preventDefault();const b=form.querySelector('button'),msg=form.querySelector('output')
 if(b.disabled)return
 b.disabled=true
 try{
 const data=Object.fromEntries(new FormData(form))
 if(data.password!==data.repeat)throw Error(tr('Las contraseñas no coinciden.','Passwords do not match.'))
 if(new TextEncoder().encode(data.password).length>72)throw Error(tr('Usa una contraseña más corta.','Use a shorter password.'))
 if(/^\d+$/.test(data.usuario))throw Error(tr('Incluye una letra en tu usuario.','Include a letter in your username.'))
 delete data.repeat
 msg.textContent=tr('Creando cuenta…','Creating account…')
 const r=await fetch(root+'avasa-talento',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({op:'register',...data})})
 const d=await r.json()
 if(!r.ok)throw Error(tr(d.error||'Revisa tus datos.','Could not register. Check your details or try another username.'))
 form.reset();location.replace('/digital/?vista=expediente&activada=1')
 }catch(err){msg.textContent=err.message;b.disabled=false}
 }
}
})()
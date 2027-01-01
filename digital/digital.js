(()=>{
'use strict'
const root=document.querySelector('#av-app')
if(!root||self!==top)return
const page=root.dataset.page,embedded=!!document.querySelector('#credenciales'),key='avasa.portal.v1',token=()=>sessionStorage.getItem(key)
root.innerHTML='<div id="av-note" role="status"></div><div id="av-view"></div>'
const $=id=>document.getElementById('av-'+id),view=$('view'),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),num=n=>'AV-'+String(n).padStart(6,'0'),date=d=>d.split('-').reverse().join('/'),firm=id=>s.companies.find(c=>c.id===id)?.nombre||'',option=(id,text)=>'<option value="'+esc(id)+'">'+esc(text)+'</option>'
let s,busy=false,selected,photo,canvas,serial=0
function note(t='',bad=false){$('note').className=t?'notice'+(bad?' error':''):'';$('note').textContent=t}
async function run(fn){
 if(busy)return
 busy=true;note('Procesando…')
 try{await fn();if($('note').textContent==='Procesando…')note()}catch(e){note(e instanceof TypeError?'No se pudo completar la operación. Comprueba tu conexión y vuelve a intentarlo.':e.message,true)}finally{busy=false}
}
async function api(op,data={},portal=false){
 const headers={'Content-Type':'application/json'}
 if(token()&&op!=='verify'&&op!=='login')headers.Authorization='Bearer '+token()
 const res=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/'+(portal?'portal-avasa':'avasa-digital'),{method:'POST',headers,body:JSON.stringify({...data,op}),cache:'no-store',signal:AbortSignal.timeout(30000)})
 const v=await res.json()
 if(!res.ok){if(res.status===401&&op!=='login'){sessionStorage.removeItem(key);login()}throw Error(v.error||'Vuelve a iniciar sesión.')}
 return v
}
function form(id,fn){$(id).onsubmit=e=>{e.preventDefault();run(()=>fn(Object.fromEntries(new FormData(e.target))))}}
function login(){
 if(!embedded&&page==='empleados'){location.replace('/digital/?portal=empleados'+location.hash);return}
 view.innerHTML=embedded?'<p>Inicia sesión como administrador para emitir credenciales.</p>':'<section class="av-access"><div class="av-intro"><small>GRUPO AVASA</small><h1>Portal de empleados</h1><p>Consulta tus documentos y gestiona tu jornada desde AVASA Digital.</p><ul><li>Contratos y firma electrónica</li><li>Credencial digital con QR</li><li>Asistencia y solicitudes</li></ul></div><div class="av-enter"><h2>Iniciar sesión</h2><form id="av-login"><label>Usuario<input name="usuario" required autocomplete="username"></label><label>Contraseña<input type="password" name="password" required autocomplete="current-password"></label><button>Entrar a Empleados</button></form><p>¿Primera vez? <a href="/empleados/gestion/#activar">Activar cuenta</a></p></div></section>'
 if(!embedded)form('login',async data=>{sessionStorage.setItem(key,(await api('login',data,true)).token);await refresh()})
}
const pic=async src=>{const im=new Image();im.src=src;await im.decode();return im}
async function draw(p,g,img,code){
 const c=document.createElement('canvas');c.width=640;c.height=1014
 const a=c.getContext('2d'),navy='#092f46',gold='#c0a477',teal='#18616b'
 function rect(x,y,w,h,color){a.fillStyle=color;a.fillRect(x,y,w,h)}
 function txt(t,x,y,size,width,color=navy,bold=false,align='center'){a.fillStyle=color;a.textAlign=align;a.font=(bold?'bold ':'')+size+'px Arial';a.fillText(t,x,y,width)}
 rect(0,0,640,1014,'white');rect(0,0,640,14,gold)
 a.drawImage(await pic('/logo.webp'),100,40,440,69)
 rect(0,146,640,255,navy);rect(192,129,256,336,'white')
 if(img)a.drawImage(await pic('data:image/jpeg;base64,'+img),200,137,240,320)
 else{rect(200,137,240,320,'#eff3f4');txt('Fotografía',320,302,28,200)}
 txt(p.nombre,320,525,42,584,navy,true);txt(g.puesto||'Puesto',320,574,32,580,teal,true)
 txt(g.departamento||'Departamento',320,616,26,572)
 txt(firm(p.empresa),320,661,28,580,navy,true)
 rect(36,695,568,2,gold)
 txt('N.º DE EMPLEADO',42,754,20,270,teal,true,'left');txt(num(p.numero),42,800,39,292,navy,true,'left')
 txt('VIGENTE HASTA',42,857,20,280,teal,true,'left');txt(g.vence?date(g.vence):'—',42,902,35,280,navy,true,'left')
 if(code){
 const q=window.AVDoc.qr(0,'M');q.addData('https://grupoavasa.mx/credencial/#'+code);q.make()
 const n=q.getModuleCount(),z=Math.floor(262/(n+8)),left=475-Math.floor(n*z/2),top=824-Math.floor(n*z/2)
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))rect(left+j*z,top+i*z,z,z,'black')
 }else txt('Vista previa',473,833,26,230)
 rect(0,955,640,59,navy);txt(code?'CREDENCIAL INTERNA   ·   GRUPO AVASA':'BORRADOR   ·   SIN VALIDEZ',320,994,21,590,'white',true)
 return c
}
async function download(p,c){
 const pdf=await window.AVDoc.PDFDocument.create(),w=54*72/25.4,h=85.6*72/25.4
 const image=await pdf.embedPng(c.toDataURL())
 pdf.addPage([w,h]).drawImage(image,{x:0,y:0,width:w,height:h})
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await pdf.save()],{type:'application/pdf'}));a.download='Credencial-'+num(p.numero)+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function badge(p,edit){
 const g=p.card,box=$('badge');photo='';canvas=null;serial++
 box.innerHTML='<p>Consultando credencial…</p>'
 if(!edit&&!g){box.innerHTML='<p>Recursos Humanos aún no ha emitido tu credencial.</p>';return}
 const old=g?(await api('card',{persona:p.id,codigo:g.codigo})).foto:''
 box.innerHTML='<div class="av-split"><div><h3>'+esc(p.nombre)+'</h3><p>'+num(p.numero)+' · '+esc(firm(p.empresa))+'</p>'+(g?'<p>'+(p.vigente?'Vigente hasta el ':'Vencida el ')+date(g.vence)+'</p><div class="row"><button id="av-pdf">Descargar PDF</button>'+(edit?'<button class="danger" id="av-revoke">Revocar</button>':'')+'</div>':'')+(edit?'<form id="av-issue"><label>Foto vertical (JPG, PNG o WebP)<input id="av-photo" type="file" accept="image/jpeg,image/png,image/webp" '+(g?'':'required')+'></label><label>Puesto<input name="puesto" required minlength="2" maxlength="80" value="'+esc(g?.puesto)+'"></label><label>Departamento<input name="departamento" required minlength="2" maxlength="70" value="'+esc(g?.departamento)+'"></label><label>Vigente hasta<input name="vence" type="date" required min="'+s.today+'" value="'+esc(g?.vence)+'"></label><small>El QR permite consultar las iniciales, número, empresa, puesto y vigencia. La foto es privada.</small><button>'+(g?'Renovar':'Emitir')+' y descargar PDF</button></form>':'')+'</div><div id="av-art"></div></div>'
 const art=$('art')
 if(g){
 canvas=await draw(p,g,old,g.codigo);art.replaceChildren(canvas)
 $('pdf').onclick=()=>run(()=>download(p,canvas))
 if(edit)$('revoke').onclick=()=>run(async()=>{if(confirm('¿Revocar esta credencial? El QR dejará de ser válido.')){await api('revoke',{persona:p.id,codigo:g.codigo});await refresh();note('Credencial revocada.')}})
 }
 if(!edit)return
 const f=$('issue')
 async function preview(){const i=++serial,c=await draw(p,Object.fromEntries(new FormData(f)),photo||old);if(i===serial)art.replaceChildren(c)}
 if(!g)await preview()
 f.oninput=e=>{if(e.target.type!=='file')preview()}
 $('photo').onchange=async e=>{
 const file=e.target.files[0];photo='';f.querySelector('button').disabled=true
 try{
 if(file){
 if(file.size>10000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error()
 const im=await createImageBitmap(file),c=document.createElement('canvas');c.width=450;c.height=600
 const factor=Math.max(450/im.width,600/im.height),w=im.width*factor,h=im.height*factor
 c.getContext('2d').drawImage(im,(450-w)/2,(600-h)/2,w,h);im.close()
 if(f!==$('issue'))return
 photo=c.toDataURL('image/jpeg',.86).split(',')[1];if(photo.length>400000)throw Error()
 }
 await preview();note()
 }catch{photo='';e.target.value='';note('Selecciona una imagen válida de hasta 10 MB.',true)}
 finally{f.querySelector('button').disabled=false}
 }
 form('issue',async data=>{
 if(g&&!confirm('La renovación invalidará el QR anterior. ¿Continuar?'))return
 const {codigo}=await api('issue',{...data,persona:p.id,anterior:g?.codigo,foto:photo})
 await refresh()
 if(!canvas||s.staff.find(x=>x.id===p.id)?.card?.codigo!==codigo)throw Error('Actualiza la página para consultar la credencial emitida.')
 await download(p,canvas);note('Credencial emitida. Puedes volver a descargarla sin cambiar el QR.')
 })
}
function attendance(all){
 return '<h3>Últimos registros de asistencia</h3>'+s.clock.filter(x=>all||x.persona===s.me.id).map(x=>'<div class="item">'+esc(s.staff.find(p=>p.id===x.persona)?.nombre||'Personal')+' · '+[x.entrada,x.salida].map(t=>t?new Date(t).toLocaleString('es-MX',{timeZone:'America/Ciudad_Juarez'}):'Turno abierto').join(' — ')+'</div>').join('')||''
}
const metric=(t,v)=>'<div class="metric">'+t+'<b>'+v+'</b></div>'
function ledger(it){
 const rows=s.operations.filter(x=>(x.tipo==='Equipo')===it),types=it?['Equipo']:['Ingreso','Egreso','Proyecto','Presupuesto','Por cobrar','Por pagar']
 const total=t=>rows.filter(x=>x.tipo===t&&!x.cerrada).reduce((a,x)=>a+Number(x.importe),0).toLocaleString('es-MX',{style:'currency',currency:'MXN'})
 $('ops').innerHTML='<h2>'+(it?'Inventario de tecnología':'Proyectos y finanzas')+'</h2><p>Resumen de los últimos '+rows.length+' registros visibles · MXN</p><div class="grid">'+types.map(t=>metric(t,t==='Proyecto'||it?rows.filter(x=>x.tipo===t&&!x.cerrada).length:total(t))).join('')+'</div><form id="av-entry"><label>Empresa<select name="empresa">'+s.companies.map(c=>option(c.id,c.nombre)).join('')+'</select></label><label>Tipo<select name="tipo">'+types.map(t=>option(t,t)).join('')+'</select></label><label>Concepto<input name="concepto" required minlength="2" maxlength="180"></label><label>Importe en MXN<input type="number" name="importe" min="0" step=".01" required value="0"></label><label>Fecha<input type="date" name="fecha" required value="'+s.today+'"></label><button>Registrar</button></form>'+rows.map(x=>'<div class="item"><b>'+esc(x.tipo)+' · '+esc(x.concepto)+'</b>'+esc(firm(x.empresa))+' · '+date(x.fecha)+' · $'+Number(x.importe).toFixed(2)+(x.cerrada?' · Cerrado':['Proyecto','Equipo','Por cobrar','Por pagar'].includes(x.tipo)?' <button data-close="'+esc(x.id)+'">Cerrar registro</button>':'')+'</div>').join('')
 form('entry',async data=>{await api('operation',data);await refresh();note('Registro guardado.')})
 $('ops').querySelectorAll('[data-close]').forEach(btn=>btn.onclick=()=>run(async()=>{if(confirm('¿Cerrar el registro y retirarlo de los pendientes?')){await api('close',{id:btn.dataset.close});await refresh()}}))
}
const candidateKey='avasa.candidato.v1'
root.addEventListener('input',e=>{
 if(!e.target.matches('.findhelp input'))return
 const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const box=e.target.closest('.av-faq'),questions=[...box.querySelectorAll('details')]
 const matches=questions.filter(q=>norm(q.textContent).includes(norm(e.target.value.trim())))
 questions.forEach(q=>q.hidden=matches.length>0&&!matches.includes(q))
 box.querySelector('.nohelp').hidden=!!matches.length
})
function faq(){
 const list=[
 ['¿Cómo puedo crear mi cuenta de AVASA Digital?','Si buscas empleo, elige <a href="/vacantes/perfil/#registro">Crear cuenta</a>. Si ya trabajas aquí, solicita a Recursos Humanos tu usuario y código de activación y entra en <a href="/empleados/gestion/#activar">Activar cuenta de empleado</a>.'],
 ['¿Qué datos necesito para registrarme?','Para una cuenta de postulante necesitas nombre, correo de contacto, usuario y contraseña. El celular y la CURP son opcionales.'],
 ['¿Para qué sirve la CURP?','Puedes incluirla como dato de identificación en tu perfil privado. Al guardarla revisamos el formato. La consulta ante RENAPO y la prueba de vida se solicitan por separado con tu autorización. Puedes retirarla al editar tu perfil.'],
 ['¿Cómo envío mi CV?','Adjunta tu CV en el paso 4 del registro. Si ya tienes cuenta, inicia sesión y selecciona Enviar mi CV.'],
 ['¿Dónde consulto mi postulación?','En <a href="/vacantes/perfil/">Mi cuenta de postulante</a> verás el estado de las solicitudes enviadas con tu sesión iniciada. Si enviaste tu CV sin cuenta, escribe a contacto@proyectos.grupoavasa.mx con tu folio.'],
 ['¿Cómo actualizo mi correo o celular?','Inicia sesión en tu cuenta de postulante y elige Editar perfil. Los cambios se aplican a las próximas postulaciones.'],
 ['¿Cómo descargo mi credencial de empleado?','Entra en <a href="/empleados/">Mi espacio</a> y selecciona Descargar PDF. Si aún no aparece, solicita la emisión a Recursos Humanos.'],
 ['¿Cómo solicito vacaciones, permisos o un préstamo?','En <a href="/empleados/#tramites">Mis solicitudes</a> selecciona el trámite y envía los datos. Puedes consultar la respuesta en el portal de empleados.'],
 ['¿Qué hago si no puedo entrar?','Comprueba que estés usando el acceso correspondiente a tu cuenta. Para pedir ayuda escribe a contacto@proyectos.grupoavasa.mx sin enviar contraseñas, códigos ni tu CURP.']]
 return '<div class="av-faq" id="preguntas"><h2>¿En qué podemos ayudarte?</h2><label class="findhelp">Buscar en preguntas frecuentes<input type="search" placeholder="Ej. CURP, vacaciones o credencial"></label><p class="nohelp" hidden>Prueba otra palabra o consulta las preguntas de abajo.</p>'+list.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div>'
}
const vmLabels={pendiente:'Pendiente',iniciando:'Iniciando',en_curso:'En curso',procesando:'Procesando',confirmada:'CURP y prueba de vida confirmadas',revisar:'Revisión pendiente',sin_servicio:'Servicio no disponible'}
async function identity(p){
 const box=$('identity')
 if(!box)return
 box.innerHTML='<h3>Identidad · Verificamex</h3><p role="status"></p><div></div>'
 const status=box.querySelector('p'),controls=box.querySelector('div')
 status.textContent=vmLabels[p.vm_estado]||'Pendiente'
 if(p.vm_estado==='confirmada')return
 if(!p.curp){status.textContent='Agrega tu CURP para iniciar la prueba de vida con Verificamex.';return}
 const info=await talent('vm_info')
 if(!info.enabled){status.textContent='Verificación aún no disponible. Puedes enviar tu CV y volver más tarde.';return}
 const show=async()=>{
 const r=await talent('vm_check')
 status.textContent=vmLabels[r.state]||'Pendiente'
 controls.replaceChildren()
 if(r.state==='confirmada')return
 if(r.url){const a=document.createElement('a');a.href=r.url;a.className='action';a.textContent='Retomar prueba de vida';controls.append(a)}
 if(['en_curso','procesando','iniciando'].includes(r.state)){
 const b=document.createElement('button');b.textContent='Actualizar resultado';b.onclick=()=>run(show);controls.append(b)
 if(r.state==='procesando')return
 }
 if(r.state==='revisar')status.textContent='No pudimos confirmar todos los datos. Revisa tu nombre y CURP. Tu postulación sigue disponible.'
 if(!r.url||['en_curso'].includes(r.state)){
 controls.insertAdjacentHTML('beforeend','<details '+(r.url?'':'open')+'><summary>'+(r.url?'Iniciar otra sesión después de 24 horas':'Verificar mi identidad')+'</summary><p>Necesitas tu INE vigente, una cámara y buena iluminación. Verificamex capturará tu INE y una selfie, realizará la prueba de vida y consultará tu CURP ante RENAPO. AVASA comparará tu nombre y CURP con el resultado y guardará el estado y la referencia de sesión. Puedes omitir este paso y enviar tu CV.</p><a href="'+esc(info.notice)+'" target="_blank" rel="noopener noreferrer">Aviso de Grupo AVASA</a> · <a href="https://verificamex.com/aviso-de-privacidad" target="_blank" rel="noopener noreferrer">Aviso de Verificamex</a><form><label class="vm-consent"><input required type="checkbox"> Leí ambos avisos y autorizo expresamente la captura de mi INE y autorretrato, la consulta de mi CURP ante RENAPO y el tratamiento de mis datos biométricos para esta verificación con Verificamex.</label><button>Continuar a Verificamex ↗</button></form></details>')
 controls.querySelector('form').onsubmit=e=>{e.preventDefault();run(async()=>{
 const response=await talent('vm_start',{consent:true,notice:info.notice})
 if(response.url)location.assign(response.url);else await account()
 })}
 }
 }
 await show()
}
function signup(){
 const steps=['Identidad','Contacto','Acceso','CV','Revisión']
 view.innerHTML=`<div class="join">
 <aside><span class="join-brand">AVASA DIGITAL</span><h1>Crea tu perfil y envía tu CV</h1>
 <ol>${steps.map((x,i)=>'<li><span>'+(i+1)+'</span>'+x+'</li>').join('')}</ol>
 <svg viewBox="0 0 360 150" aria-hidden="true" fill="none"><circle cx="263" cy="62" r="37" fill="#e6bf81"/><path fill="#246370" d="M0 30L38 42 66 27 114 66 148 45 198 91 251 70 280 88 330 51 360 66V150H0Z"/><path fill="#124757" d="M0 91L47 69 103 98 161 80 222 112 306 69 360 87V150H0Z"/><g stroke="#e4c191" stroke-width="1.5"><path d="M0 129H360M84 150V57L94 48V150M202 150V57L212 48V150"/><path d="M0 129L84 57 38 129 84 57 66 129M94 57L116 129 94 57 150 129 202 57 174 129 202 57 191 129M212 57L233 129 212 57 267 129 212 57 302 129"/></g></svg>
 </aside>
 <form id="av-join" novalidate>
 <div class="j-top"><strong id="av-count"></strong><a href="/digital/?portal=vacantes">Ya tengo cuenta</a></div>
 <progress max="5" value="1" aria-label="Avance del registro"></progress>
 <div class="j-page"><h2 tabindex="-1">Verifica tu identidad</h2><p>Ten a la mano tu INE y activa la cámara cuando Verificamex lo solicite. Al terminar, completaremos tu nombre y apellidos con la CURP validada.</p>
 <label>CURP<input name="curp" maxlength="18" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="18 caracteres"></label>
 <div id="av-counter" aria-live="polite"></div>
 <div class="j-info" id="av-vmzone"><strong>01 · INE &nbsp; → &nbsp; 02 · Prueba de vida &nbsp; → &nbsp; 03 · CURP</strong>
 <p id="av-availability" role="status">Consultando disponibilidad…</p>
 <div id="av-permission" hidden><a href="/privacidad-biometrica/" target="_blank" rel="noopener noreferrer">Aviso de Grupo AVASA</a> · <a href="https://verificamex.com/aviso-de-privacidad" target="_blank" rel="noopener noreferrer">Aviso de Verificamex</a>
 <label class="vm-consent"><input type="checkbox" id="av-allow">Leí ambos avisos y autorizo expresamente la captura de mi INE y autorretrato, la prueba de vida, la comparación facial y la consulta de mi CURP ante RENAPO para verificar mi identidad.</label></div>
 <a id="av-resume" hidden>Retomar la captura ↗</a></div></div>
 <div class="j-page" hidden><h2 tabindex="-1">Tus datos de contacto</h2><p><span id="av-suggest">Escribe tu nombre tal como aparece en tu identificación.</span></p>
 <label>Nombre completo<input required name="nombre" autocomplete="name" minlength="2" maxlength="120" placeholder="Nombre y apellidos"></label>
 <label>Correo de contacto<input required name="correo" autocomplete="email" type="email" maxlength="200" placeholder="tu@correo.com"></label>
 <label>Celular <small>Opcional</small><input name="celular" type="tel" autocomplete="tel-national" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10 dígitos"></label></div>
 <div class="j-page" hidden><h2 tabindex="-1">Elige tu acceso</h2><p>Con este usuario podrás consultar tus postulaciones.</p>
 <label>Usuario<input name="usuario" autocomplete="username" required maxlength="30" minlength="5" autocapitalize="none" placeholder="Ejemplo: ana_soto"></label><small>De 5 a 30 letras sin acentos, números o guiones.</small>
 <label>Contraseña<input type="password" required name="password" minlength="12" autocomplete="new-password"></label>
 <small id="av-keyhint">Usa al menos 12 caracteres.</small>
 <label>Confirma tu contraseña<input type="password" required name="repeat" autocomplete="new-password"></label>
 <button type="button" class="j-link" id="av-reveal">Mostrar contraseñas</button></div>
 <div class="j-page" hidden><h2 tabindex="-1">Tu primera postulación</h2><p>Usaremos el nombre y correo de tu perfil. El envío se hará al confirmar el registro.</p>
 <label class="vm-consent"><input type="checkbox" name="later"> Crear solo mi perfil y enviar el CV después</label>
 <fieldset id="av-files"><legend>Vacante y documentos</legend>
 <label>Empresa<select name="empresa" required><option value="">Cargando empresas…</option></select></label>
 <button type="button" id="av-retry" class="j-link" hidden>Volver a cargar empresas</button>
 <label>Puesto de interés<input name="puesto" required minlength="2" maxlength="120" placeholder="Ej. Auxiliar administrativo"></label>
 <small>PDF de hasta 3 MB por archivo. Evita incluir identificaciones, datos médicos o bancarios.</small>
 <label>Currículum<input type="file" name="cv" required accept=".pdf,application/pdf"></label>
 <label>Portafolio (opcional)<input type="file" name="extra" accept=".pdf,application/pdf"></label>
 <small id="av-filesummary" aria-live="polite"></small>
 <label class="vm-consent"><input type="checkbox" name="share" required> Autorizo a Grupo AVASA y a la empresa seleccionada a revisar mis documentos y contactarme para esta postulación.</label></fieldset></div>
 <div class="j-page" hidden><h2 tabindex="-1">Revisa tus datos</h2><p>Confirma la información antes de crear tu cuenta.</p><div id="av-review"></div>
 <label class="vm-consent"><input type="checkbox" name="consent" required value="si"> Autorizo a Grupo AVASA a guardar mis datos para gestionar mi perfil de postulante. La verificación biométrica requiere una autorización aparte.</label></div>
 <div class="j-buttons"><button type="button" class="j-link" id="av-skip">Registro manual</button><button type="button" id="av-prev" class="j-link" hidden>← Atrás</button><button id="av-next">Continuar →</button></div></form></div>`+faq()
 const f=$('join'),u=f.elements,panels=[...f.querySelectorAll('.j-page')],rail=view.querySelectorAll('.join li')
 async function companies(){
 $('retry').hidden=true
 try{
 const firms=await talent('companies')
 if(!firms.length)throw Error()
 if(f.isConnected)u.empresa.innerHTML='<option value="">Selecciona una empresa</option>'+firms.map(x=>option(x.id,x.nombre)).join('')
 }catch{if(f.isConnected){u.empresa.innerHTML='<option value="">No se pudieron cargar las empresas</option>';$('retry').hidden=false}}
 }
 $('retry').onclick=companies;companies()
 u.later.onchange=()=>{$('files').disabled=$('files').hidden=u.later.checked}
 if(new URLSearchParams(location.search).get('servicio')==='becas'){
 u.later.checked=true;u.later.onchange();u.later.closest('label').hidden=true
 const panel=u.later.closest('.j-page')
 panel.querySelector('h2').textContent='Beca Fundación AVASA'
 panel.querySelector('p').textContent='Para solicitar la beca solo necesitas crear tu cuenta. No se enviará una postulación laboral ni necesitas adjuntar un CV.'
 const title=view.querySelector('aside h1');if(title)title.textContent='Crea tu cuenta para solicitar la beca'
 }
 for(const item of [u.cv,u.extra])item.onchange=()=>{
 item.setCustomValidity('')
 $('filesummary').textContent=[u.cv,u.extra].map(x=>x.files[0]).filter(Boolean).map(x=>x.name+' · '+Math.ceil(x.size/1024)+' KB').join(' / ')
 }
 u.puesto.oninput=()=>u.puesto.setCustomValidity('')
 let step=0
 const storage='avasa.pre.v1'
 let pending=null,info=null,verified='',timer
 const status=$('availability')
 function paint(){
 $('skip').hidden=step!==0
 $('next').textContent=step===4?(u.later.checked?'Crear mi cuenta':'Crear cuenta y enviar CV'):step?'Continuar →':verified?'Continuar →':pending?'Consultar resultado':info?.enabled?'Verificar con cámara ↗':'Verificación no disponible'
 $('next').disabled=step===0&&!pending&&!info?.enabled
 $('permission').hidden=!!pending||!info?.enabled
 u.curp.readOnly=!!pending
 }
 function forget(){
 clearTimeout(timer);sessionStorage.removeItem(storage);pending=null;verified='';u.nombre.readOnly=false;u.curp.readOnly=false
 $('suggest').textContent='Escribe tu nombre tal como aparece en tu identificación.'
 $('allow').checked=false;$('resume').hidden=true
 }
 $('skip').onclick=()=>{if(busy)return;forget();u.curp.value='';u.nombre.value='';status.textContent='La verificación es opcional.';check();go(1)}
 async function result(n=0){
 if(!pending||!f.isConnected||verified)return
 const current=pending
 clearTimeout(timer)
 try{
 const r=await talent('pre_result',pending)
 if(current!==pending||!f.isConnected)return
 $('resume').hidden=true
 if(r.state==='confirmada'){
 verified=r.nombre;u.nombre.value=verified;u.nombre.readOnly=true
 $('suggest').textContent='✓ Nombre y apellidos completados con la CURP confirmada. Para corregirlos, vuelve a Identidad y elige Registro manual.'
 status.textContent='✓ CURP y prueba de vida confirmadas.'
 $('counter').textContent='Identidad confirmada'
 check();go(1);return
 }
 if(r.url){$('resume').href=r.url;$('resume').hidden=false;status.textContent='Termina la prueba en Verificamex y regresa a esta pestaña.'}
 else if(r.state==='procesando'){status.textContent='Procesando tu prueba de vida y CURP…';if(n<5)timer=setTimeout(()=>result(n+1),5000)}
 else status.textContent='No se confirmó la coincidencia. Puedes registrarte manualmente y solicitar revisión.'
 }catch(e){status.textContent=e.message+' Puedes usar Registro manual.'}
 }
 async function begin(){
 if(pending)return result()
 if(!info?.enabled)return
 if(!u.curp.value){u.curp.focus();status.textContent='Ingresa tu CURP o elige Registro manual.';return}
 if(!$('allow').checked){status.textContent='Para iniciar, lee los avisos y autoriza la verificación.';$('allow').focus();return}
 const data={ticket:crypto.randomUUID(),curp:u.curp.value,at:Date.now()}
 sessionStorage.setItem(storage,JSON.stringify(data))
 try{
 const r=await talent('pre_start',{...data,consent:true,notice:info.notice})
 if(!r.url)throw Error('Sesión no disponible.')
 pending=data;paint();location.assign(r.url)
 }catch(e){sessionStorage.removeItem(storage);status.textContent=e.message}
 }
 try{const saved=JSON.parse(sessionStorage.getItem(storage));if(saved&&Date.now()-saved.at<3600000){pending=saved;u.curp.value=saved.curp}else sessionStorage.removeItem(storage)}catch{}
 talent('vm_info').then(r=>{if(!f.isConnected)return;info=r;paint()
 if(!pending)status.textContent=r.enabled?'La captura se abre en Verificamex. Regresa en esta misma pestaña para continuar.':'Puedes continuar con Registro manual.'
 }).catch(()=>{status.textContent='Usa Registro manual o vuelve a intentarlo.'})
 function go(i){
 step=i;note();rail.forEach((li,k)=>li.querySelector('button').disabled=k>=i)
 panels.forEach((p,n)=>{p.hidden=n!==i;rail[n].className=n<i?'past':n===i?'current':'';rail[n].firstChild.textContent=n<i?'✓':n+1})
 $('count').textContent='Paso '+(i+1)+' de 5'
 f.querySelector('progress').value=i+1
 $('prev').hidden=i===0;$('next').textContent=i===4?'Crear mi cuenta':'Continuar →'
 paint()
 if(i===4){
 $('review').innerHTML=[['Nombre',u.nombre.value,1],['Correo',u.correo.value,1],['Celular',u.celular.value,1],['CURP',u.curp.value?'•••• '+u.curp.value.slice(-4):'',0],['Usuario',u.usuario.value,2],...(u.later.checked?[['CV','Enviar después',3]]:[['Empresa',u.empresa.selectedOptions[0].textContent,3],['Puesto',u.puesto.value,3],['CV',u.cv.files[0]?.name,3],...(u.extra.files.length?[['Portafolio',u.extra.files[0].name,3]]:[])])].map(([k,v,n])=>'<div><div><small>'+k+'</small><br>'+esc(v||'Sin registrar')+'</div><button type="button" data-page="'+n+'" class="j-link" aria-label="Editar '+k+'">Editar</button></div>').join('')
 $('review').querySelectorAll('button').forEach(b=>b.onclick=()=>go(Number(b.dataset.page)))
 }
 panels[i].querySelector('h2').focus({preventScroll:true})
 if(i||window.scrollY>160)f.scrollIntoView({block:'start'})
 }
 rail.forEach((li,k)=>{
 const b=document.createElement('button');b.type='button';b.textContent=li.lastChild.textContent;li.lastChild.replaceWith(b)
 b.onclick=()=>{if(!busy&&k<step)go(k)}
 })
 $('prev').onclick=()=>go(step-1)
 $('reveal').onclick=e=>{const hidden=u.password.type==='password';u.password.type=u.repeat.type=hidden?'text':'password';e.currentTarget.textContent=hidden?'Ocultar contraseñas':'Mostrar contraseñas'}
 function check(){
 const c=u.curp.value
 const ok=/^[A-Z]{4}\d{2}(0[1-9]|1[012])(0[1-9]|[12]\d|3[01])[HM][A-Z]{5}[A-Z0-9]\d$/.test(c)
 $('counter').textContent=verified?'✓ CURP confirmada':ok?'Formato correcto · Falta consulta oficial':c.length+' de 18 caracteres'
 u.curp.setCustomValidity(c&&!ok?'Revisa los 18 caracteres de la CURP o deja el campo vacío.':'')
 u.nombre.setCustomValidity(u.nombre.value.trim().length<2?'Escribe tu nombre completo.':'')
 u.correo.setCustomValidity(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u.correo.value.trim())?'':'Escribe un correo válido.')
 u.usuario.setCustomValidity(/^[a-zA-Z0-9_-]{5,30}$/.test(u.usuario.value)?'':'Usa de 5 a 30 letras sin acentos, números o guiones.')
 u.password.setCustomValidity(new TextEncoder().encode(u.password.value).length>72?'Usa una contraseña más corta.':u.password.value.length<12?'Usa al menos 12 caracteres.':'')
 $('keyhint').textContent=u.password.value.length>=12?'✓ Longitud mínima alcanzada':'Faltan '+(12-u.password.value.length)+' caracteres para el mínimo.'
 u.repeat.setCustomValidity(u.password.value!==u.repeat.value?'Las contraseñas no coinciden.':'')
 }
 f.oninput=e=>{if(e.target===u.curp)u.curp.value=u.curp.value.toUpperCase().replace(/\s/g,'');check()}
 f.onsubmit=e=>{
 e.preventDefault();if(busy)return
 check()
 for(let n=0;n<=step;n++)for(const input of panels[n].querySelectorAll('input,select'))if(!input.checkValidity()){if(n!==step)go(n);input.reportValidity();return}
 if(step===0&&!verified){run(begin);return}
 if(step<3||step===3&&u.later.checked){go(step+1);return}
 if(step===3){run(async()=>{
 if(u.puesto.value.trim().length<2){u.puesto.setCustomValidity('Escribe el puesto que buscas.');u.puesto.reportValidity();return}
 for(const el of [u.cv,u.extra]){
 const file=el.files[0];if(!file)continue
 if(file.size>3145728||file.type!=='application/pdf'||await file.slice(0,5).text()!=='%PDF-'||!(await file.slice(-2048).text()).includes('%%EOF')){
 el.setCustomValidity('Elige un PDF válido de hasta 3 MB.');el.reportValidity();return
 }}
 if(f.isConnected&&step===3)go(4)
 });return}
 const upload=u.later.checked?null:new FormData()
 if(upload){
 for(const k of ['nombre','correo','empresa','puesto'])upload.set(k,u[k].value.trim())
 upload.set('consent','si');upload.set('cv',u.cv.files[0]);if(u.extra.files.length)upload.set('extra',u.extra.files[0])
 }
 const data=Object.fromEntries(new FormData(f));for(const k of ['repeat','later','share','cv','extra','empresa','puesto'])delete data[k];if(verified)data.ticket=pending.ticket
 run(async()=>{
 const buttons=f.querySelectorAll('button');buttons.forEach(b=>b.disabled=true)
 try{await talent('register',data);sessionStorage.removeItem(storage)}catch(err){buttons.forEach(b=>b.disabled=false);paint();throw err}
 if(!f.isConnected)return
 history.replaceState(null,'','/vacantes/perfil/#identidad')
 try{const s=await talent('signin',{usuario:data.usuario,password:data.password});sessionStorage.setItem(candidateKey,s.token)}
 catch{await account();note(upload?'Cuenta creada. Inicia sesión y vuelve a adjuntar tu CV para enviarlo.':'Cuenta creada. Inicia sesión para continuar.');return}
 if(upload){
 note('Cuenta creada. Enviando tu CV…')
 let res
 try{res=await talent('send',upload)}
 catch(err){
 view.innerHTML='<section><h2>Tu cuenta ya está creada</h2><p>No pudimos confirmar el envío del CV. Revisa tus postulaciones antes de volver a enviarlo.</p><a href="/vacantes/perfil/">Ver mis postulaciones →</a> · <a href="/vacantes/postular/">Volver a adjuntar CV</a></section>'
 note(err instanceof TypeError?'Comprueba tu conexión.':err.message,true);scrollTo(0,0);return
 }
 await account();note('Cuenta creada y postulación recibida. Folio: '+res.folio)
 }else{await account();note('Cuenta creada. Puedes enviar tu CV desde el perfil.')}
 scrollTo(0,0)
 })
 }
 go(0);check();paint();if(pending)result()
}
function fields(p={}){
 return '<label>Nombre completo<input name="nombre" autocomplete="name" required minlength="2" maxlength="120" value="'+esc(p.nombre)+'"></label><label>Correo de contacto<input type="email" name="correo" required maxlength="200" value="'+esc(p.correo)+'"></label><label>Celular (opcional)<input name="celular" inputmode="numeric" pattern="[0-9]{10}" placeholder="10 dígitos" value="'+esc(p.celular)+'"></label><label>CURP (opcional)<input name="curp" minlength="18" maxlength="18" autocomplete="off" placeholder="'+esc(p.curp||'18 caracteres')+'"></label><small>Dato privado de identificación. Cambiar la CURP o el nombre reinicia la verificación.</small>'+(p.curp?'<label><input type="checkbox" name="borrar" value="si"> Eliminar mi CURP guardada</label>':'')
}
async function account(){
 const session=sessionStorage.getItem(candidateKey)
 if(session){
 const p=await talent('profile')
 if(new URLSearchParams(location.search).get('servicio')==='becas'){location.replace('/fundacion/becas/');return}
 const jobs=p.history, hired=jobs.some(x=>x.estado==='Contratado')
 const paths={inicio:'M3 10L12 3l9 7v11H3z M9 21v-8h6v8',solicitudes:'M3 7h18v13H3z M8 7V4h8v3 M3 12h18',datos:'M12 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8 M4 21a8 7 0 0 1 16 0',ayuda:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M9 9a3 3 0 1 1 3 3v2 M12 17h.01',check:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11l3 3 5-6'}
 const icon=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
 const names={inicio:'Mis datos',solicitudes:'Mis trámites',datos:'Editar perfil',avisos:'Avisos y CV',ayuda:'Ayuda'}
 const initials=p.nombre.trim().split(/\s+/).slice(0,2).map(t=>t[0]).join('').toUpperCase()
 const latest=jobs[0]
 const notice=hired?'Tu acceso de empleado está disponible. Usa tu misma cuenta para entrar.':!latest?'Tu perfil está listo. Envía tu CV para iniciar una postulación.':({'Recibida':'Recibimos tu postulación. Puedes consultar su avance en Mis trámites.','En revisión':'Tu postulación está en revisión. Consulta tus avisos para ver si hay novedades.',Entrevista:'Tu proceso avanzó a entrevista. Consulta la fecha y los detalles en Avisos y CV.',Finalizada:'El proceso de tu última postulación ha finalizado. Puedes consultar otras vacantes.'}[latest.estado]||'Revisa tus trámites para consultar el estado actual.')
 view.innerHTML=`<div class="identitybar"><a href="/digital/">AVASA Digital · Vacantes</a><span>${esc(p.nombre)}</span></div><div class="talentdesk">
 <aside><div class="who"><b>${esc(initials)}</b><div><strong>${esc(p.nombre)}</strong><small>Postulante</small></div></div>
 <nav aria-label="Mi cuenta">${Object.entries(names).map(([k,v])=>'<button data-open="'+k+'">'+icon(k==="avisos"?"solicitudes":k)+v+'</button>').join('')}</nav>
 <a href="/fundacion/becas/">Beca Fundación AVASA</a><button id="av-signout">Cerrar sesión</button></aside>
 <div class="deskbody">
 <div class="crumb">Vacantes &nbsp; › &nbsp; <span id="av-current">Mis datos</span></div>
 <div id="av-homepanel">
 <div class="statusnote" role="status">ⓘ &nbsp; ${esc(notice)}</div>
 <div class="profilecard"><h2>Datos del postulante</h2>
 <dl>${[['Nombre completo',p.nombre],['Correo electrónico',p.correo],['Celular',p.celular||'Sin registrar'],['CURP',p.curp?'•••• '+p.curp.slice(-4):'Sin registrar'],['Último folio',latest?latest.id.slice(0,12).toUpperCase():'Sin postulación'],['Estado de la última solicitud',latest?.estado||'Sin solicitud']].map(([k,v],i)=>'<div><dt>'+k+'</dt><dd class="'+(i===5?'state':'')+'">'+esc(v)+'</dd></div>').join('')}</dl>
 <div><a href="${hired?'/digital/?portal=empleados':'/vacantes/postular/'}">${hired?'Entrar a Empleados':'Enviar mi CV'} →</a><a href="/vacantes/">Ver vacantes</a></div></div>
  <div class="idblock"><span>${icon('check')}</span><div><div id="av-identity"></div>
 ${p.curp?'':`<form id="av-fast"><label for="av-curp">CURP</label><div><input id="av-curp" name="curp" required minlength="18" maxlength="18" autocomplete="off" spellcheck="false" placeholder="18 caracteres"><button>Guardar CURP</button></div><small id="av-length">0 de 18 · Verificación opcional</small></form>`}
 </div></div></div>
 <div id="av-track"><div class="tracktitle"><h2>Mis postulaciones <span>${jobs.length}</span></h2><a href="/vacantes/postular/">+ Nueva</a></div>
 ${jobs.length?`<div id="av-filters" hidden><input type="search" aria-label="Buscar por puesto o empresa" placeholder="Buscar puesto o empresa"></div><div id="av-results"></div>`:`<div class="emptyjobs">${icon('solicitudes')}<div><strong>Aún no has enviado tu CV</strong><small>Aquí verás el avance de cada solicitud.</small></div><a href="/vacantes/">Explorar vacantes →</a></div>`}</div>
 <div id="av-settings" hidden><h2>Mis datos</h2><p>Actualiza tu información de contacto e identidad.</p><form id="av-edit">${fields(p)}<button>Guardar cambios</button></form></div>
 <div id="av-notices" hidden><div class="avx" data-avdesk="candidate"></div></div><div id="av-support" hidden>${faq()}</div></div></div>`
 function results(all=false){
 if(!jobs.length)return
 const query=all?$('filters').querySelector('input').value.trim().toLowerCase():''
 $('filters').hidden=!all
 const filtered=jobs.filter(x=>(x.puesto+' '+x.av_empresas?.nombre).toLowerCase().includes(query))
 $('results').innerHTML=filtered.slice(0,all?jobs.length:2).map(x=>'<div class="follow"><small>'+esc(x.estado)+'</small><h3>'+esc(x.puesto)+'</h3><progress aria-label="Etapa de postulación" max="4" value="'+({Recibida:1,"En revisión":2,Entrevista:3,Finalizada:4,Contratado:4}[x.estado]||1)+'"></progress>'+esc(x.av_empresas?.nombre)+' · '+date(x.creada.slice(0,10))+' · Folio '+esc(x.id.slice(0,12).toUpperCase())+'</div>').join('')||'<p>No se encontraron postulaciones.</p>'
 if(!all&&jobs.length>2){const more=document.createElement('button');more.textContent='Ver todas';more.onclick=()=>openPanel('solicitudes');$('results').append(more)}
 }
 if(jobs.length)$('filters').querySelector('input').oninput=()=>results(true)
 function openPanel(k){
 $('notices').hidden=k!=='avisos';$('current').textContent=names[k]
 $('homepanel').hidden=k!=='inicio';$('track').hidden=!['inicio','solicitudes'].includes(k)
 $('settings').hidden=k!=='datos';$('support').hidden=k!=='ayuda'
 view.querySelectorAll('[data-open]').forEach(b=>b.setAttribute('aria-current',b.dataset.open===k?'page':'false'))
 results(k==='solicitudes')
 }
 view.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{openPanel(b.dataset.open);note()})
 openPanel('inicio')
 identity(p).catch(()=>{if($('identity'))$('identity').textContent='No pudimos consultar Verificamex. Inténtalo más tarde.'})
 if(!p.curp){
 $('curp').oninput=e=>{const input=e.target;input.value=input.value.toUpperCase().replace(/\s/g,'');$('length').textContent=input.value.length+' de 18 · Verificación opcional'}
 form('fast',async data=>{await talent('edit',{nombre:p.nombre,correo:p.correo,celular:p.celular||'',curp:data.curp});await account();note('CURP guardada. Puedes iniciar la verificación con tu INE y cámara.')})
 }
 form('edit',async data=>{await talent('edit',data);await account();note('Perfil actualizado.')})
 $('signout').onclick=()=>run(async()=>{try{await talent('exit')}finally{window.avEndSession();location.replace('/digital/')}})
 return
 }
 const reg=location.hash==='#registro'||!!sessionStorage.getItem('avasa.pre.v1')&&location.hash!=='#entrar'
 if(reg)return signup()
 if(page==='cuenta'){location.replace('/digital/?portal=vacantes');return}
 view.innerHTML='<section class="av-narrow entry"><small>ACCESO DE POSTULANTES</small><h2>Iniciar sesión</h2><form id="av-account"><label>Usuario<input name="usuario" required autocomplete="username" minlength="5" maxlength="30"></label><label>Contraseña<input type="password" required name="password" minlength="12" autocomplete="current-password"></label><button>Entrar</button></form><p><a href="#registro">Crear cuenta de postulante</a></p><a href="/empleados/gestion/#activar">Activar cuenta de empleado</a></section>'+faq()
 form('account',async d=>{
 const res=await talent('signin',d);sessionStorage.setItem(candidateKey,res.token);await account()
 })
}
function panorama(){
 return `<svg class="juarez" preserveAspectRatio="xMaxYMid slice" viewBox="0 0 640 360" fill="none" aria-hidden="true"><defs><linearGradient id="cielo" x2="0" y2="1"><stop stop-color="#85d2cc"/><stop offset=".75" stop-color="#ffdda0"/></linearGradient><pattern id="luces" width="12" height="16" patternUnits="userSpaceOnUse"><path fill="#ffdaa0" d="M2 4h4v7H2z"/></pattern></defs>
 <path fill="url(#cielo)" d="M0 0H640V360H0z"/><circle cx="438" cy="143" r="82" fill="#fff1be"/>
 <g stroke="#fff6d4" stroke-width="4" stroke-linecap="round"><path d="M280 82h102m-60-10h32m168 49h102m-65-11h26"/></g>
 <path fill="#d69569" d="M0 235l188-93 24 22 60-30 45 29 31-12 90 61 97-58 25 13 80-54v247H0Z"/>
 <path fill="#ac6858" d="M0 252l208-88 79 22 33 25 52-18 43 13 105-24 46 5 74-42v215H0Z"/>
 <path fill="#347679" d="M0 275l210-57 151 20 166-27 113-4v153H0Z"/>
 <g fill="#125261"><path d="M95 290v-87h43v19h35v-42h41v89h42v-49h38v36h85v-32h47v45h85v-64h43v-35h44v55h42v135H0Z"/><path fill="url(#luces)" d="M178 190h30v62h-30zM559 172h34v86h-34zM265 224h24v32h-24z"/></g>
 <g stroke="#f5d5a0" stroke-width="2"><path d="M123 307L306 110 168 305 306 110 209 303 306 110 251 301 306 110 291 299M317 110l31 185-31-185 72 182-72-182 113 179-113-179 156 176-156-176 202 172"/><path stroke-width="8" d="M306 360V110l11-10v260"/><path stroke-width="9" d="M0 320L640 273"/></g>
 <path fill="#073444" d="M0 335l640-55v80H0z"/><path stroke="#ffbf79" stroke-width="3" stroke-dasharray="29 12" d="M80 356L640 299"/></svg>`
}
async function talent(op,data={}){
 const upload=data instanceof FormData,headers=upload?{}:{'Content-Type':'application/json'}
 const session=sessionStorage.getItem(candidateKey)
 if(session&&(upload||['profile','edit','exit','vm_start','vm_check'].includes(op)))headers.Authorization='Bearer '+session
 else if(!upload&&!['pre_result','pre_start','vm_info','companies','register','signin','profile','edit','exit'].includes(op))headers.Authorization='Bearer '+token()
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-talento',{method:'POST',headers,body:upload?data:JSON.stringify({op,...data}),cache:'no-store'})
 if(r.status===401&&session&&(upload||op==='profile'||op==='edit')){sessionStorage.removeItem(candidateKey);view.innerHTML='<a href="/vacantes/perfil/">Volver a iniciar sesión</a>';throw Error('La sesión de postulante terminó.')}
 if(!r.ok)throw Error((await r.json()).error||'Acceso restringido. Vuelve a iniciar sesión.')
 return op==='file'?r.blob():r.json()
}
async function apply(){
 if(!sessionStorage.getItem(candidateKey)){location.replace('/vacantes/perfil/#registro');return}
 const firms=await talent('companies')
 view.innerHTML='<section class="av-narrow"><h2>Envía tu CV</h2><p>Consulta la <a href="/vacantes/">bolsa de trabajo</a> o indica el puesto que te interesa.</p><form id="av-apply"><label>Nombre completo<input name="nombre" autocomplete="name" minlength="2" maxlength="120" required></label><label>Correo electrónico<input type="email" name="correo" autocomplete="email" maxlength="200" required></label><label>Empresa<select name="empresa" required><option value="">Selecciona la empresa</option>'+firms.map(x=>option(x.id,x.nombre)).join('')+'</select></label><label>Puesto de interés<input name="puesto" required minlength="2" maxlength="120"></label><small>Archivos PDF de hasta 3 MB cada uno. Evita adjuntar identificaciones, datos bancarios o información médica.</small><label>Currículum<input type="file" name="cv" required accept="application/pdf"></label><label>Portafolio o documento adicional (opcional)<input type="file" name="extra" accept="application/pdf"></label><input name="web" hidden><label><input type="checkbox" name="consent" value="si" required> Autorizo a Grupo AVASA y a la empresa seleccionada a revisar mis documentos y contactarme para el proceso de selección.</label><small>Para solicitar el retiro de tus documentos escribe a contacto@proyectos.grupoavasa.mx con tu folio.</small><button>Enviar postulación</button></form></section>'
 if(sessionStorage.getItem(candidateKey)){
 const p=await talent('profile')
 $('apply').elements.nombre.value=p.nombre;$('apply').elements.correo.value=p.correo
 $('apply').insertAdjacentHTML('afterbegin','<a href="/vacantes/perfil/">Mi cuenta de postulante</a>')
 }
 const cvForm=$('apply')
 const cvButton=cvForm.querySelector('button')
 const docs=[...cvForm.querySelectorAll('input[type=file]')]
 const review=document.createElement('div')
 review.className='cvsummary';review.hidden=true
 cvButton.before(review)
 function updateFiles(){
 review.hidden=false;review.textContent=docs.map(x=>x.files[0]).filter(Boolean).map(x=>x.name+' · '+Math.ceil(x.size/1024)+' KB').join(' | ')||'Selecciona tu CV en PDF.'
 docs.forEach(x=>x.setCustomValidity(x.files[0]?.size>3145728?'Este PDF supera los 3 MB. Elige otro archivo.':''))
 }
 docs.forEach(x=>x.onchange=updateFiles)
 form('apply',async()=>{
 const data=new FormData($('apply'))
 for(const name of ['cv','extra'])if(data.get(name).size>3145728)throw Error('Cada archivo debe pesar hasta 3 MB.')
 const res=await talent('send',data)
 view.innerHTML='<section><h2>Postulación recibida</h2><p>Guarda tu folio <strong>'+esc(res.folio)+'</strong> para futuras consultas.</p><a href="/vacantes/">Volver a Vacantes</a></section>';scrollTo(0,0)
 })
}
async function inbox(offset=0){
 const rows=await talent('list',{offset})
 const box=$('inbox')
 box.innerHTML='<h3>Postulaciones</h3>'+(rows.length?'':'No hay más postulaciones.')+rows.map((x,i)=>'<div class="item"><b>'+esc(x.nombre)+' · '+esc(x.puesto)+'</b>'+esc(firm(x.empresa))+' · '+esc(x.correo)+' · '+date(x.creada.slice(0,10))+' · '+esc(x.id.slice(0,12).toUpperCase())+'<div class="row"><button data-file="0">Descargar CV</button>'+(x.extra?'<button data-file="1">Documento adicional</button>':'')+'<label>Estado<select>'+['Recibida','En revisión','Entrevista','Finalizada'].map(t=>option(t,t)).join('')+'</select></label><button data-remove>Eliminar expediente</button></div></div>').join('')+'<div class="row">'+(offset?'<button id="av-back">Anterior</button>':'')+(rows.length===50?'<button id="av-next">Siguiente</button>':'')+'</div>'
 if(offset)$('back').onclick=()=>run(()=>inbox(offset-50))
 if(rows.length===50)$('next').onclick=()=>run(()=>inbox(offset+50))
 box.querySelectorAll('.item').forEach((el,i)=>{
 const row=rows[i],{id,estado}=row,sel=el.querySelector('select');sel.value=estado
 if(row.empleado){
 sel.parentNode.hidden=true
 el.querySelector('[data-remove]').hidden=true
 el.insertAdjacentHTML('beforeend','<p>Contratado · '+esc(row.cargo)+' · '+date(row.inicio)+'</p>')
 }
 if(embedded&&s.admin){
 const btn=document.createElement('button'),panel=document.createElement('div')
 btn.textContent=row.empleado?'Expediente y documentos de alta':'Ver expediente y contratar'
 el.append(btn,panel)
 btn.onclick=()=>run(async()=>{
 if(panel.childNodes.length){panel.replaceChildren();return}
 const detail=await talent('detail',{id}),p=detail.profile
 panel.innerHTML=p?'<p>Perfil actual · '+esc(p.nombre)+' · '+esc(p.correo)+'</p><p>Celular: '+esc(p.celular||'Sin registrar')+' · CURP: '+esc(p.curp||'Sin registrar')+'</p><p>Verificamex · '+esc(vmLabels[p.vm_estado]||'Pendiente')+'</p>':'<p>CV enviado sin cuenta. Entrega el código de activación en privado después de contratar.</p>'
 if(row.empleado){
 panel.insertAdjacentHTML('beforeend','<p>'+num(detail.number)+' · '+esc(detail.name)+' · Usuario: '+esc(detail.login)+' · '+esc(row.departamento)+'</p><div class="row"><button data-contract>Preparar contrato · Dirección General</button>'+(detail.active?'<button data-card>Generar credencial</button>':'<a href="/admin/personal/#cuentas">Revisar activación en Personal</a>')+'</div>')
 panel.querySelector('[data-contract]').onclick=()=>window.dispatchEvent(new CustomEvent('avasa-contract',{detail:{...row,empresa:firm(row.empresa),nombre:detail.name,numero:num(detail.number),curp:p?.curp}}))
 const docs=document.createElement('div')
 panel.append(docs);documentList(docs,row.empleado)
 const previous=document.createElement('details')
 previous.innerHTML='<summary>Enviar un contrato ya sellado</summary><form><label>Folio del sello<input required name="folio" placeholder="AVS-CHH-2026-0001" pattern="AVS-CHH-[0-9]{4}-[0-9]{4,8}"></label><label>PDF original registrado en AVASA<input type="file" accept="application/pdf" name="pdf" required></label><button>Enviar a firma</button></form>'
 panel.append(previous)
 previous.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const f=e.currentTarget,data=new FormData(f)
 data.set('persona',row.empleado)
 if(!confirm('¿Compartir el PDF '+data.get('folio')+' con '+detail.name+' · '+num(detail.number)+'? Verifica el destinatario y el archivo antes de continuar.'))return
 run(async()=>{
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-contratos',{method:'POST',headers:{Authorization:'Bearer '+token()},body:data})
 if(!r.ok)throw Error((await r.json()).error||'Revisa el documento y tu sesión.')
 f.reset();previous.open=false;await documentList(docs,row.empleado);note('Contrato enviado a firma.')
 })
 }
 const card=panel.querySelector('[data-card]')
 if(card)card.onclick=()=>run(async()=>{
 selected=row.empleado
 await refresh()
 if(selected!==row.empleado)throw Error('Revisa la activación de la cuenta.')
 const f=$('issue')
 if(f&&!s.staff.find(a=>a.id===selected)?.card){
 f.elements.puesto.value=row.cargo
 f.elements.departamento.value=row.departamento
 f.dispatchEvent(new Event('input',{bubbles:true}))
 }
 $('badge').scrollIntoView()
 })
 return
 }
 panel.insertAdjacentHTML('beforeend','<form><h3>Alta en '+esc(firm(row.empresa))+'</h3><label>Nombre completo<input required minlength="2" maxlength="120" name="nombre" value="'+esc(p?.nombre||row.nombre)+'"></label><label>Usuario de empleado<input name="usuario" required pattern="[a-z0-9._\\-]{5,50}" value="'+esc(detail.login)+'"></label><small>Usa de 5 a 50 letras minúsculas, números, puntos, guiones o guiones bajos. '+(p?'Conservará su contraseña.':'')+'</small><label>Puesto<input name="puesto" required minlength="2" maxlength="80" value="'+esc(row.puesto)+'"></label><label>Departamento<input name="area" required minlength="2" maxlength="70"></label><label>Fecha de ingreso<input type="date" name="fecha" required value="'+s.today+'"></label><button>Contratar y dar de alta</button></form>')
 const form=panel.querySelector('form')
 form.onsubmit=e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(form))
 if(!confirm('¿Contratar a '+data.nombre+' como '+data.puesto+' en '+firm(row.empresa)+'? Se habilitará el acceso de empleado.'))return
 run(async()=>{
 const res=await talent('hire',{id,...data});window.controlAV?.update()
 form.remove()
 const msg='Alta registrada · '+num(res.numero)+' · Usuario: '+res.usuario+(res.codigo?' · Código de activación privado: '+res.codigo:' · Conserva su contraseña.')
 note(msg)
 if(res.codigo)alert(msg)
 await inbox(offset)
 const target=$('inbox').querySelectorAll('.item')[i]
 if(target){target.scrollIntoView();setTimeout(()=>Array.from(target.children).find(c=>c.tagName==='BUTTON')?.click(),0)}
 })
 }
 })
 }
 sel.onchange=()=>run(async()=>{await talent('status',{id,estado:sel.value});note('Estado actualizado.');window.controlAV?.update()})
 el.querySelector('[data-remove]').onclick=()=>run(async()=>{if(confirm('¿Eliminar definitivamente la postulación y sus documentos?')){await talent('remove',{id});await inbox(offset)}})
 el.querySelectorAll('[data-file]').forEach(btn=>btn.onclick=()=>run(async()=>{
 const index=Number(btn.dataset.file),blob=await talent('file',{id,index}),a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=(index?'Anexo-':'CV-')+id.slice(0,12)+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }))
 })
}
function requests(){
 $('requests').innerHTML='<h2>Mis solicitudes</h2><form id="av-service"><label>Trámite<select name="tipo"><option>Vacaciones</option><option>Permiso</option><option>Préstamo</option><option>Constancia de trabajo</option><option>Soporte técnico</option></select></label><div id="av-fields"></div><label>Comentarios<textarea name="comentarios" maxlength="2000" placeholder="Agrega información para el área responsable"></textarea></label><button>Enviar solicitud</button></form><p><a href="/empleados/gestion/#solicitudes">Consultar estado y respuestas →</a></p>'
 const tipo=$('service').elements.tipo
 tipo.onchange=()=>{$('fields').innerHTML=tipo.value==='Préstamo'?'<label>Monto solicitado en pesos mexicanos<input required type="number" name="importe" min="1" step=".01"></label><small>Sujeto a revisión de Recursos Humanos. No incluyas datos bancarios.</small>':['Vacaciones','Permiso'].includes(tipo.value)?'<div class="grid"><label>Desde<input required type="date" name="desde" min="'+s.today+'"></label><label>Hasta<input required type="date" name="hasta" min="'+s.today+'"></label></div>':'<label>Descripción<input name="descripcion" required maxlength="300"></label>'}
 tipo.onchange()
 form('service',async d=>{
 if(d.desde&&d.hasta<d.desde)throw Error('La fecha final debe ser igual o posterior a la inicial.')
 const detalle=(d.desde?'Del '+date(d.desde)+' al '+date(d.hasta):d.importe?'Monto solicitado de $'+d.importe+' MXN':d.descripcion)+'\n'+d.comentarios
 await api('ticket',{area:d.tipo==='Soporte técnico'?'Tecnología':'Recursos Humanos',asunto:d.tipo,detalle},true)
 $('service').reset();tipo.onchange();note('Solicitud enviada. Consulta su avance en el portal.')
 })
 
}
async function contracts(data){
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-contratos',{method:'POST',headers:{Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store'})
 if(!r.ok)throw Error((await r.json()).error||'Vuelve a iniciar sesión para consultar tu contrato.')
 return data.op==='pdf'?r.blob():r.json()
}
const localDate=t=>new Date(t).toLocaleString('es-MX',{timeZone:'America/Ciudad_Juarez',dateStyle:'medium',timeStyle:'short'})
const urls=new Set()
function release(){for(const u of urls)URL.revokeObjectURL(u);urls.clear()}
window.addEventListener('pagehide',release)
function signPad(box,c,reload){
 box.insertAdjacentHTML('beforeend','<form class="inkform"><h3>Firma electrónica interna</h3><p>Dibuja tu firma con el dedo o el mouse. La copia incluirá tu nombre, número de empleado, fecha y firma.</p><canvas width="600" height="180" aria-label="Dibuja tu firma"></canvas><button class="soft" type="button">Borrar trazo</button><label class="accept"><input type="checkbox" required> He leído y acepto el contrato '+esc(c.folio)+' y lo firmo electrónicamente.</label><label>Confirma tu contraseña de AVASA Digital<input type="password" required autocomplete="current-password"></label><button>Firmar contrato</button><p role="status"></p></form>')
 const f=box.querySelector('form'),pad=f.querySelector('canvas'),ctx=pad.getContext('2d'),msg=f.querySelector('[role=status]'),pass=f.querySelector('[type=password]')
 const lines=[]
 let pointer=null,count=0
 const point=e=>{const r=pad.getBoundingClientRect();return [Math.max(0,Math.min(600,Math.round((e.clientX-r.left)*600/r.width))),Math.max(0,Math.min(180,Math.round((e.clientY-r.top)*180/r.height)))]}
 ctx.lineWidth=2;ctx.lineCap='round';ctx.strokeStyle='#092f46'
 pad.onpointerdown=e=>{
 if(pointer!==null||lines.length>=150||count>=2500)return
 pointer=e.pointerId;pad.setPointerCapture(pointer);lines.push([point(e)]);count++
 }
 pad.onpointermove=e=>{
 if(e.pointerId!==pointer||count>=2500)return
 const line=lines.at(-1),p=point(e)
 ctx.beginPath();ctx.moveTo(...line.at(-1));ctx.lineTo(...p);ctx.stroke();line.push(p);count++
 }
 pad.onlostpointercapture=()=>{pointer=null}
 f.querySelector('button').onclick=()=>{lines.length=0;count=0;ctx.clearRect(0,0,600,180);msg.textContent=''}
 f.onsubmit=e=>{
 e.preventDefault()
 const strokes=lines.filter(l=>l.length>1)
 if(strokes.flat().length<5){msg.textContent='Dibuja tu firma antes de continuar.';return}
 if(!confirm('¿Firmar el contrato '+c.folio+'? La firma quedará registrada y no podrás cambiarla.'))return
 run(async()=>{
 const password=pass.value;pass.value=''
 msg.textContent='Comprobando tu firma…'
 try{
 await contracts({op:'sign',id:c.id,huella:c.huella,lines:strokes,accept:true,password})
 msg.textContent='Firma registrada.'
 await reload();note('Firma registrada. Ya puedes descargar tu copia.')
 }catch(err){msg.textContent=err.message}
 })
 }
}
async function documentList(box,persona){
 const reload=()=>documentList(box,persona)
 try{
 const rows=await contracts({op:'list',persona})
 if(!persona&&$('pending')){
 const count=rows.filter(x=>!x.firmado).length
 $('pending').textContent=count?count+' por firmar':rows.length?'Al día':'Sin documentos'
 $('pending').className=count?'attention':''
 rows.sort((a,b)=>Number(!!a.firmado)-Number(!!b.firmado))
 }
 box.replaceChildren()
 if(!rows.length){box.textContent=persona?'Sin contratos enviados.':'Cuando Recursos Humanos comparta tu contrato, aparecerá aquí.';return}
 for(const c of rows){
 const item=document.createElement('article')
 item.className='av-contract'
 item.innerHTML='<span class="av-status '+(c.firmado?'done':'')+'">'+(c.firmado?'Firmado':'Pendiente de firma')+'</span><h3>'+esc(c.folio)+'</h3><p>'+(c.firmado?'Firmado el ':'Enviado el ')+localDate(c.firmado||c.creado)+'</p><div class="row"><button data-read>'+(c.firmado?'Ver copia firmada':persona?'Ver PDF':'Revisar y firmar')+'</button><button class="soft" data-save>Descargar '+(c.firmado?'firmado':'PDF')+'</button>'+(c.firmado?'<button class="soft" data-original>Descargar original</button>':'')+(persona&&!c.firmado?'<button class="soft" data-remove>Retirar solicitud de firma</button>':'')+'</div><div class="av-reader"></div>'
 box.append(item)
 const reader=item.querySelector('.av-reader')
 const get=async copy=>{
 const blob=await contracts({op:'pdf',persona,id:c.id,copy})
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('')
 if(hash!==(copy?c.huella_copia:c.huella))throw Error('No se pudo comprobar el archivo.')
 const url=URL.createObjectURL(blob);urls.add(url);return url
 }
 const save=copy=>run(async()=>{
 const a=document.createElement('a');a.href=await get(copy);a.download=c.folio+(copy?'-firmado':'')+'.pdf';a.click()
 setTimeout(()=>{URL.revokeObjectURL(a.href);urls.delete(a.href)},60000)
 })
 item.querySelector('[data-save]').onclick=()=>save(!!c.firmado)
 if(c.firmado)item.querySelector('[data-original]').onclick=()=>save(false)
 if(persona&&!c.firmado)item.querySelector('[data-remove]').onclick=()=>run(async()=>{
 if(confirm('¿Retirar el contrato pendiente '+c.folio+' de la cuenta del empleado?')){await contracts({op:'withdraw',id:c.id,persona});await reload()}
 })
 const read=item.querySelector('[data-read]'),label=read.textContent
 read.onclick=()=>run(async()=>{
 if(reader.childNodes.length){const u=reader.querySelector('a').href;URL.revokeObjectURL(u);urls.delete(u);reader.replaceChildren();read.textContent=label;return}
 const url=await get(!!c.firmado)
 reader.innerHTML='<p><a target="_blank" rel="noopener">Abrir PDF en otra pestaña ↗</a></p><iframe title="Contrato en PDF"></iframe>'
 reader.querySelector('a').href=url;reader.querySelector('iframe').src=url
 read.textContent='Cerrar documento'
 if(!persona&&!c.firmado)signPad(reader,c,reload)
 if(c.firmado)reader.insertAdjacentHTML('beforeend','<p>El QR corresponde al original. La copia firmada incluye una hoja de constancia.</p>')
 reader.scrollIntoView({block:'nearest'})
 })
 }
 }catch(e){box.textContent=e.message;const retry=document.createElement('button');retry.textContent='Reintentar';retry.onclick=reload;box.append(retry)}
}
async function refresh(){
 release()
 if(!token()&&page==='empleados'&&location.hash==='#activar'){location.replace('/empleados/gestion/#activar');return}
 if(!token())return login()
 if(page==='empleados'&&['#cuenta','#solicitudes','#activar'].includes(location.hash)){location.replace('/empleados/gestion/'+location.hash);return}
 s=await api('state')
 const me=s.staff.find(p=>p.id===s.me.id)
 view.innerHTML=(embedded?'':'<div class="av-id"><span>'+esc(me.nombre)+' · '+esc(me.rol)+' · '+esc(firm(me.empresa))+'</span><a href="/fundacion/becas/">Beca Fundación AVASA</a><button id="av-logout">Cerrar sesión</button></div>')+'<div id="av-content"></div>'
 if(!embedded)$('logout').onclick=()=>run(async()=>{try{await api('logout',{},true)}finally{window.avEndSession();location.replace('/digital/')}})
 const area=$('content')
 if(page==='tecnologia'&&s.it){
 area.innerHTML='<section id="av-ops"></section>';ledger(true)
 }else if(page==='rh'&&s.rh){
 const list=s.staff.filter(p=>p.manage)
 area.innerHTML='<p><a href="/empleados/gestion/#solicitudes">Solicitudes</a> · <a href="/empleados/">Empleados</a>'+(s.admin?' · <a href="/admin/personal/#cuentas">Dar de alta personal</a>':'')+'</p><label>Empleado con cuenta activada<select id="av-person">'+list.map(p=>option(p.id,num(p.numero)+' · '+p.nombre+' · '+firm(p.empresa))).join('')+'</select></label><div id="av-badge"></div>'+(embedded?'':attendance(true))
 {
 area.insertAdjacentHTML('afterbegin','<details><summary>Postulaciones, CV y contratación</summary><div id="av-inbox"></div></details>')
 if(embedded)$('inbox').parentNode.open=true
 $('inbox').parentNode.ontoggle=e=>{if(e.target.open)inbox().catch(err=>note(err.message,true))}
 }
 if(!list.length){$('badge').textContent='No hay cuentas disponibles para emitir credenciales.';return}
 const select=$('person')
 if(list.some(p=>p.id===selected))select.value=selected
 selected=select.value
 select.onchange=()=>{if(busy){select.value=selected;return}selected=select.value;run(()=>badge(list.find(p=>p.id===selected),true))}
 await badge(list.find(p=>p.id===selected),true)
 }else if(page==='empleados'){
 const initials=me.nombre.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()
 const icons={contratos:'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h4',credencial:'M2 5h20v14H2z M6 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M5 16q3-5 6 0 M14 10h5 M14 14h4',tramites:'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M9 15l2 2 4-4',asistencia:'M21 12a9 9 0 1 0-18 0a9 9 0 1 0 18 0 M12 7v5l4 2'}
 const tabs={contratos:'Contratos',credencial:'Credencial',tramites:'Solicitudes',asistencia:'Asistencia'}
 view.querySelector('.av-id span').textContent='Empleados  /  '+(s.today?date(s.today):'Mi jornada')
 const tools=[['/mi-avasa/','Mi AVASA'],['/mi-avasa/agenda/','Mi agenda'],['/firma/','Firma institucional'],['/comunicacion/','Circulares'],['/digital/personal/','Calendario y vacaciones'],['/digital/wallet/','AVASA Wallet'],['/tesoreria/nomina/','Mi nómina y recibos'],['/tesoreria/','Tesorería AVASA'],['/digital/app/','App AVASA Digital'],['/fundacion/becas/privacidad/#nomina','Privacidad de nómina'],['#expediente','Avisos y expediente'],['/empleados/gestion/#solicitudes','Seguimiento de solicitudes'],['/empleados/gestion/#cuenta','Mi cuenta'],['/credencial/','Validar credencial']]
 if(s.rh)tools.push(['/admin/rh/','Recursos Humanos'])
 if(s.dir)tools.push(['/admin/direccion/','Dirección'])
 if(s.it)tools.push(['/admin/tecnologia/','Tecnología'])
 if(s.admin)tools.push(['/admin/personal/#cuentas','Personal y roles'],['/admin/','Admin'])
 area.innerHTML='<div class="av-hero"><div class="av-initials">'+esc(initials)+'</div><div><small>'+num(me.numero)+' · '+esc(firm(me.empresa))+'</small><h1>Hola, '+esc(me.nombre.trim().split(/\s+/)[0])+'</h1><div>'+esc(me.card?.puesto||me.rol)+'</div></div><div class="av-shift"><span>'+(s.open?'Jornada en curso':'Sin turno abierto')+'</span><button id="av-clock">Registrar '+(s.open?'salida':'entrada')+'</button></div></div><div class="av-utilities">'+tools.map(([url,label])=>'<a href="'+url+'">'+label+' ↗</a>').join('')+'</div><nav class="av-shortcuts" aria-label="Mi espacio">'+Object.entries(tabs).map(([id,t])=>'<a href="#'+id+'"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[id]+'"/></svg><span>'+t+'</span><small id="av-'+(id==='contratos'?'pending':'hint-'+id)+'">'+({contratos:'Consultando…',credencial:me.card?(me.vigente?'Vigente':'Vencida'):'Sin emitir',tramites:'Nueva solicitud',asistencia:'Ver registros'}[id])+'</small></a>').join('')+'</nav><section id="contratos"><h2>Mis contratos</h2><div id="av-docs">Consultando documentos…</div></section><section id="credencial"><h2>Mi credencial</h2><div id="av-badge"></div></section><section id="tramites"><div id="av-requests"></div></section><section id="asistencia">'+attendance(false)+(s.clock.some(x=>x.persona===me.id)?'':'<p>Aún no tienes registros de asistencia.</p>')+'</section><div id="expediente" class="avx" data-avdesk="employee"></div>'
 function show(){
 const id=Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'contratos'
 for(const k in tabs){
 document.getElementById(k).hidden=k!==id
 area.querySelector('a[href="#'+k+'"]').setAttribute('aria-current',k===id?'page':'false')
 }
 }
 window.onhashchange=show;show()
 area.querySelectorAll('.av-shortcuts a').forEach(a=>a.onclick=e=>{
 e.preventDefault();history.pushState(null,'',a.hash);show()
 area.querySelector('.av-shortcuts').scrollIntoView({block:'nearest'})
 })
 $('clock').onclick=()=>run(async()=>{
 if(!confirm('¿Registrar tu '+(s.open?'salida':'entrada')+' ahora?'))return
 await api('clock',{id:s.open?.id});await refresh();note('Asistencia registrada.')
 })
 requests()
 documentList($('docs'))
 try{await badge(me,false)}catch(e){$('badge').textContent='No se pudo cargar tu credencial. Actualiza la página para reintentar.'}
 }else if(page==='direccion'&&s.dir){
 area.innerHTML='<section><div class="grid">'+metric('Cuentas activadas',s.staff.length)+metric('Credenciales vigentes',s.staff.filter(p=>p.vigente).length)+metric('Empresas',s.companies.length)+'</div><p><a href="/empleados/gestion/#solicitudes">Revisar solicitudes</a></p><div id="av-ops"></div></section>';ledger(false)
 }else area.textContent='Tu cuenta no tiene acceso a esta sección.'
}
async function verify(){
 const codigo=location.hash.slice(1)
 view.innerHTML='<section><div id="av-result"></div><form id="av-check"><label>Código de credencial<input required name="codigo" value="'+esc(codigo)+'" placeholder="Código incluido en el QR"></label><button>Verificar</button></form></section>'
 form('check',data=>{location.replace('/credencial/#'+encodeURIComponent(data.codigo.trim().split('#').pop()));location.reload()})
 if(!codigo){$('result').textContent='Escanea el QR del gafete o pega el enlace de verificación.';return}
 const v=await api('verify',{codigo})
 $('result').innerHTML='<h2 class="'+(v.estado==='Vigente'?'av-good':'av-bad')+'">'+esc(v.estado)+'</h2>'+(v.numero?'<h3>'+num(v.numero)+' · '+esc(v.iniciales)+'</h3><p>'+esc(v.empresa)+' · '+esc(v.puesto)+'</p><p>Vigencia hasta el '+date(v.vence)+'</p><p>Compara los datos y la fotografía del gafete con la persona que lo presenta.</p>':'<p>Esta consulta no acredita una credencial vigente.</p>')
}

if(page==='cuenta'){window.onhashchange=()=>run(account);run(account)}
else if(page==='postulantes')run(apply)
else if(embedded){window.addEventListener('avasa-badge',()=>run(refresh));if(!document.querySelector('#credenciales').hidden)run(refresh)}
else if(page==='credencial'){window.onhashchange=()=>location.reload();run(verify)}
else run(refresh)
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})()


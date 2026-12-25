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
 view.innerHTML=embedded?'<p>Inicia sesión como administrador para emitir credenciales.</p>':'<section><h2>Acceso de personal</h2><form id="av-login"><label>Usuario<input name="usuario" required autocomplete="username"></label><label>Contraseña<input type="password" name="password" required autocomplete="current-password"></label><button>Entrar</button></form><p><a href="/portal/#activar">Activar mi cuenta</a></p></section>'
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
async function refresh(){
 if(!token())return login()
 s=await api('state')
 const me=s.staff.find(p=>p.id===s.me.id)
 view.innerHTML=(embedded?'':'<div class="av-id"><span>'+esc(me.nombre)+' · '+esc(me.rol)+' · '+esc(firm(me.empresa))+'</span><button id="av-logout">Cerrar sesión</button></div>')+'<div id="av-content"></div>'
 if(!embedded)$('logout').onclick=()=>run(async()=>{try{await api('logout',{},true)}finally{sessionStorage.removeItem(key);location.replace('/digital/')}})
 const area=$('content')
 if(page==='digital'){
 const links=[['empleados/','Mi espacio','Credencial y asistencia'],['portal/#solicitudes','Solicitudes','Permisos, vacaciones y soporte técnico']]
 if(s.rh)links.push(['rh/','Recursos Humanos','Credenciales y asistencia del personal'])
 if(s.dir)links.push(['direccion/','Dirección','Proyectos, presupuestos y movimientos'])
 if(s.admin)links.push(['admin/#credenciales','Administración','Gafetes, publicaciones y documentos'],['portal/#cuentas','Empresas y usuarios','Altas, bajas y roles'])
 links.push(['portal/#cuenta','Mi cuenta','Cambiar contraseña'])
 area.innerHTML='<div class="av-links">'+links.map(([path,title,desc])=>'<a href="/'+path+'"><strong>'+title+'</strong>'+desc+' →</a>').join('')+'</div>'+(s.it?'<section id="av-ops"></section>':'')
 if(s.it)ledger(true)
 }else if(page==='rh'&&s.rh){
 const list=s.staff.filter(p=>p.manage)
 area.innerHTML='<p><a href="/portal/#solicitudes">Solicitudes</a> · <a href="/digital/">AVASA Digital</a>'+(s.admin?' · <a href="/portal/#cuentas">Dar de alta personal</a>':'')+'</p><label>Empleado con cuenta activada<select id="av-person">'+list.map(p=>option(p.id,num(p.numero)+' · '+p.nombre+' · '+firm(p.empresa))).join('')+'</select></label><div id="av-badge"></div>'+(embedded?'':attendance(true))
 if(!list.length){$('badge').textContent='No hay cuentas disponibles para emitir credenciales.';return}
 const select=$('person')
 if(list.some(p=>p.id===selected))select.value=selected
 selected=select.value
 select.onchange=()=>{if(busy){select.value=selected;return}selected=select.value;run(()=>badge(list.find(p=>p.id===selected),true))}
 await badge(list.find(p=>p.id===selected),true)
 }else if(page==='empleados'){
 area.innerHTML='<section><div class="row"><button id="av-clock">Registrar '+(s.open?'salida':'entrada')+'</button><a href="/portal/#solicitudes">Solicitar vacaciones, permisos o soporte</a></div><div id="av-badge"></div>'+attendance(false)+'</section>'
 $('clock').onclick=()=>run(async()=>{await api('clock',{id:s.open?.id});await refresh();note('Asistencia registrada.')})
 await badge(me,false)
 }else if(page==='direccion'&&s.dir){
 area.innerHTML='<section><div class="grid">'+metric('Cuentas activadas',s.staff.length)+metric('Credenciales vigentes',s.staff.filter(p=>p.vigente).length)+metric('Empresas',s.companies.length)+'</div><p><a href="/portal/#solicitudes">Revisar solicitudes</a></p><div id="av-ops"></div></section>';ledger(false)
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
if(embedded){window.addEventListener('avasa-badge',()=>run(refresh));if(!document.querySelector('#credenciales').hidden)run(refresh)}
else if(page==='credencial'){window.onhashchange=()=>location.reload();run(verify)}
else run(refresh)
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})()

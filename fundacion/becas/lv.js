(()=>{
const root=document.getElementById('leona')||document.querySelector('.landing'),admin=!!document.getElementById('rail')
const h=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const session=()=>sessionStorage.getItem('avasa.portal.v1')||(!admin&&sessionStorage.getItem('avasa.candidato.v1'))
const login='/digital/?servicio=becas'
let entidad='',escuela='',generation=0,start=0,estado='Pendiente',folio=''
const date=x=>new Date(x).toLocaleDateString('es-MX',{dateStyle:'medium',timeZone:'America/Ciudad_Juarez'})
const docs={curp:'CURP del estudiante',domicilio:'Comprobante de domicilio',curptutor:'CURP del tutor',ine:'INE vigente del tutor'}
let rows=[]
const portal=location.pathname.startsWith('/digital/becarios')
const photoField='<label>Foto de la credencial<input name="foto" type="file" required accept="image/jpeg,image/png,image/webp"></label><small>Retrato de frente con fondo claro. JPG, PNG o WebP de hasta 5 MB.</small><label><input name="consentimiento" type="checkbox" value="si" required> Confirmo que tengo autorización para usar esta foto en la credencial.</label>'
async function photo(file){
 if(!file?.size||file.size>5242880||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Selecciona una foto JPG, PNG o WebP de hasta 5 MB.')
 const img=await createImageBitmap(file),c=document.createElement('canvas')
 c.width=360;c.height=450
 const g=c.getContext('2d'),s=Math.max(360/img.width,450/img.height)
 g.fillStyle='white';g.fillRect(0,0,360,450);g.drawImage(img,(360-img.width*s)/2,(450-img.height*s)/2,img.width*s,img.height*s);img.close()
 return new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.88))
}
function panel(x){
 if(x.estado==='Rechazada')return ''
 return '<div class="scholar" data-ref="'+h(x.folio)+'">'+(!x.foto_fecha?'<form data-photo="'+h(x.folio)+'"><h3>Completa tu expediente</h3>'+photoField+'<button>Guardar foto</button><output></output></form>':'<button type="button" data-panel>'+ (x.estado==='Aprobada'?'Credencial y pagos':'Ver fotografía')+'</button><div class="panelbody"></div>')+'</div>'
}
async function badge(x,c){
 const img=new Image();img.src='data:image/jpeg;base64,'+x.foto_jpg;await img.decode()
 c.width=1080;c.height=680
 const g=c.getContext('2d')
 function rect(color,...xy){g.fillStyle=color;g.fillRect(...xy)}
 function line(t,a,b,size,color='#07394a',w=980){g.font='bold '+size+'px Arial';g.fillStyle=color;g.fillText(t,a,b,w)}
 rect('#faf8ef',0,0,1080,680);rect('#07394a',0,0,1080,124);rect('#c6a065',0,124,1080,9)
 line('Fundación AVASA',44,81,55,'white');line('BECARIO  /  AVASA DIGITAL',660,74,26,'#f5d49a',380)
 g.drawImage(img,42,177,288,360);line(x.nombre,365,218,42,'#07394a',666)
 line(x.escuela,365,274,30,'#14645f',660);line('BECA LEONA VICARIO',365,342,23)
 line('FOLIO',365,402,21,'#855d29');line(x.folio,365,445,30,'#07394a',407)
 line('Emisión · '+date(x.emitida),365,510,25)
 const q=window.AVDoc.qr(0,'M');q.addData('https://grupoavasa.mx/digital/becarios/?credencial='+x.codigo);q.make()
 const n=q.getModuleCount(),s=Math.floor(263/(n+8)),a=914-Math.floor(n*s/2),b=437-Math.floor(n*s/2)
 rect('white',780,303,268,268)
 for(let y=0;y<n;y++)for(let z=0;z<n;z++)if(q.isDark(y,z))rect('#000',a+z*s,b+y*s,s,s)
 rect(x.vigente?'#075b58':'#823544',0,588,1080,92)
 line(x.vigente?'Escanea el QR para consultar la vigencia':'CREDENCIAL SUSPENDIDA',42,647,30,'white')
 line('grupoavasa.mx',806,647,28,'white')
}
function clabeValida(c){
return /^\d{18}$/.test(c)&&!/^0+$/.test(c)&&[...c].reduce((s,n,i)=>s+Number(n)*[3,7,1][i%3]%10,0)%10===0
}
function bancaria(target,box,x,bank){
 const wrap=document.createElement('div'),folio=x.folio,op=(accion,extra={},files)=>call('banco',{accion,folio,version:bank.version,...extra},files)
 wrap.className='mont'
 wrap.innerHTML='<h3>Tesorería · Transferencia bancaria</h3>'+(admin?'<a href="/admin/tesoreria/">Ir a órdenes y conciliación ↗</a>':'')+'<p>Titular requerido: <b>'+h(x.nombre)+'</b></p><p>'+(bank.estado?'CLABE •••• '+h(bank.ultimos)+' · '+h(bank.estado):'Sin cuenta registrada')+'</p>'
 if(bank.propia&&bank.activo){
 wrap.innerHTML+='<details><summary>'+ (bank.estado?'Cambiar cuenta':'Registrar cuenta')+'</summary><p>Solo una cuenta activa a nombre del estudiante. Si cambias los datos, Tesorería deberá validarlos otra vez.</p><form autocomplete="off"><label>CLABE de 18 dígitos<input name="clave" inputmode="numeric" maxlength="18" pattern="[0-9]{18}" required></label><label>Confirmar CLABE<input name="repetir" inputmode="numeric" maxlength="18" required></label><label>Constancia bancaria en PDF · hasta 5 MB<input type="file" name="archivo" accept="application/pdf" required></label><p>Presenta únicamente banco, nombre del estudiante y CLABE. Oculta saldos y movimientos. Nunca compartas NIP, contraseñas o códigos.</p><label><input type="checkbox" required> Con mi madre, padre o tutor confirmo la titularidad y autorizamos el uso de estos datos para verificar la cuenta y recibir la beca conforme al <a href="/fundacion/becas/privacidad/" target="_blank" rel="noopener">aviso de privacidad</a>.</label><button>Enviar a revisión</button></form></details>'
 }
 if(!bank.activo)wrap.innerHTML+='<p>La captura de cuentas aún no está habilitada. No envíes datos por correo ni mensajería.</p>'
 if(admin&&bank.responsable){
 if(!bank.activo)wrap.innerHTML+='<button type="button" data-op="activar">Habilitar captura del programa</button>'
 if(bank.version&&!bank.propia)wrap.innerHTML+='<p>Coteja la constancia y confirma con el banco la titularidad y el estado de la cuenta antes de validar.</p><button type="button" data-op="consultar">Mostrar CLABE 30 s</button> <button type="button" data-op="constancia">Descargar constancia</button> <button type="button" data-op="validar">Confirmar validación bancaria</button> <button type="button" data-op="rechazar">Rechazar cuenta</button>'
 }
 const msg=document.createElement('output');wrap.append(msg);target.querySelectorAll('h3')[1].after(wrap)
 const form=wrap.querySelector('form')
 if(form)form.onsubmit=async e=>{
 e.preventDefault();e.stopPropagation()
 const c=form.elements.clave.value,b=form.querySelector('button')
 if(c!==form.elements.repetir.value||!clabeValida(c)){msg.textContent='Comprueba los 18 dígitos, el dígito de control y que ambas CLABE coincidan.';return}
 b.disabled=true
 try{await op('registrar',{clabe:c,acepto:true},{constancia:form.elements.archivo.files[0]});form.reset();await details(box)}
 catch(err){msg.textContent=err.message;b.disabled=false}
 }
 for(const b of wrap.querySelectorAll('[data-op]'))b.onclick=async()=>{
 const act=b.dataset.op
 const prompts={activar:'¿Confirmas que la institución aprobó el aviso de privacidad y la captura de datos bancarios para todo el programa?',validar:'¿Cotejaste la constancia y confirmaste con el banco que la CLABE corresponde a una cuenta activa exclusivamente a nombre de '+x.nombre+'?',rechazar:'¿Rechazar esta cuenta y solicitar una corrección?'}
 if(prompts[act]&&!confirm(prompts[act]))return
 b.disabled=true
 try{
 const r=await op(act,{confirmo:true})
 if(act==='consultar'){msg.textContent=r.clabe;setTimeout(()=>msg.textContent='',30000)}
 else if(act==='constancia'){const a=document.createElement('a');a.href=URL.createObjectURL(r);a.download='Constancia-'+folio+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
 else await details(box)
 }catch(err){msg.textContent=err.message}finally{b.disabled=false}
 }
}

async function details(box){
 const folio=box.dataset.ref,target=box.querySelector('.panelbody')
 target.textContent='Consultando…'
 try{
 const {x,pagos}=await call('perfil',{folio})
 if(!target.isConnected)return
 if(!x.codigo){target.innerHTML='<img width="144" alt="Fotografía de la solicitud" src="data:image/jpeg;base64,'+h(x.foto_jpg)+'">';return}
 const bank=await call('banco',{accion:'estado',folio}).catch(()=>({estado:'Consulta no disponible'}))
 const months=p=>new Date(p.mes+'T12:00:00').toLocaleDateString('es-MX',{month:'long',year:'numeric'})
 const total=pagos.filter(p=>p.estado==='Pagado').reduce((t,p)=>t+p.monto,0)
 target.innerHTML='<h3>Credencial · '+(x.vigente?'Vigente':'Suspendida')+'</h3><canvas aria-label="Credencial de becario"></canvas><div class="tools">'+(x.vigente?'<button data-download disabled>Descargar PDF</button>':'')+(admin?'<button data-action="'+(x.vigente?'suspender':'reactivar')+'">'+(x.vigente?'Suspender':'Reactivar')+'</button><button data-action="renovar">Renovar QR</button>':'')+'</div><output></output><h3>Pagos bimestrales</h3><p>Total registrado como pagado · <b>$'+total.toLocaleString('es-MX')+' MXN</b></p>'+(pagos.map((p,i)=>'<div class="mont"><strong>'+h(months(p))+' · $'+Number(p.monto).toLocaleString('es-MX')+' MXN'+(p.monto===3500?' · condiciones anteriores':' · bimestre')+'</strong><br>'+h(p.estado)+' · '+h(p.fecha)+'<br>'+h(p.nota)+(p.estado==='Pagado'?' <button type="button" data-recibo="'+i+'">Descargar comprobante</button>':'')+(admin&&bank.responsable&&p.estado==='Programado'&&!String(p.nota).startsWith('Orden ')?' <button type="button" data-edit="'+i+'">Revisar registro anterior</button>':'')+'</div>').join('')||'<p>Aún no hay pagos registrados.</p>')+(admin&&bank.responsable&&pagos.some(p=>p.estado==='Programado'&&!String(p.nota).startsWith('Orden '))?'<form data-payment><h3>Cancelar registro anterior</h3><label>Primer mes del bimestre<input name="mes" type="month" required></label><label>Estatus<select name="estado"><option>Cancelado</option></select></label><label>Fecha prevista o efectiva<input type="date" name="fecha" required></label><label>Nota visible para el becario<input name="nota" maxlength="180" placeholder="Sin datos bancarios"></label><p>Seis apoyos de $1,000 MXN, cada dos meses. Solo se permiten pagos con cuenta verificada. Este registro no transfiere dinero.</p><button>Cancelar registro anterior</button><output></output></form>':'')
 if(!admin){
 const heading=target.querySelectorAll('h3')[1]
 if(box.dataset.tab==='pagos'){while(target.firstChild!==heading)target.firstChild.remove()}
 if(box.dataset.tab==='tarjeta'){while(heading.nextSibling)heading.nextSibling.remove();heading.remove()}
 }
 for(const btn of target.querySelectorAll('[data-recibo]'))btn.onclick=()=>{
 const p=pagos[Number(btn.dataset.recibo)]
 if(p?.estado!=='Pagado')return
 const a=document.createElement('a')
 const body=['FUNDACIÓN AVASA','Beca Leona Vicario · Comprobante de registro interno','Folio '+folio,'Periodo '+p.mes,'Fecha '+p.fecha,'Monto '+Number(p.monto).toLocaleString('es-MX',{style:'currency',currency:'MXN'}),'Estado '+p.estado,'Este registro no acredita una transferencia bancaria.'].join('\r\n')
 a.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));a.download='Comprobante-'+folio+'-'+p.mes+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }
 const out=target.querySelector('output'),form=target.querySelector('form[data-payment]')
 if(admin||box.dataset.tab==='pagos')bancaria(target,box,x,bank)
 if(!admin&&box.dataset.tab==='pagos')return
 for(const b of target.querySelectorAll('[data-action]'))b.onclick=async()=>{
 if(!confirm('¿Confirmar '+b.textContent+' para '+folio+'?'+(b.dataset.action==='renovar'?' El QR anterior dejará de funcionar.':'')))return
 b.disabled=true;try{await call('gestion',{folio,accion:b.dataset.action});await details(box)}catch(e){out.textContent=e.message;b.disabled=false}}
 for(const b of target.querySelectorAll('[data-edit]'))b.onclick=()=>{const p=pagos[b.dataset.edit];for(const k of ['fecha','estado','nota'])form.elements[k].value=p[k];form.elements.estado.value='Cancelado';form.elements.mes.value=p.mes.slice(0,7);form.elements.fecha.focus()}
 if(form)form.onsubmit=async e=>{
 e.preventDefault();e.stopPropagation()
 const v=Object.fromEntries(new FormData(form)),p=pagos.find(p=>p.mes===v.mes+'-01')
 if(p?.monto===3500&&v.estado!=='Cancelado'){form.querySelector('output').textContent='Registro anterior protegido. Revisa la carta original antes de cualquier cambio.';return}
 if(v.estado!=='Cancelado'&&bank.estado!=='Verificada'){form.querySelector('output').textContent='Primero verifica la cuenta bancaria.';return}
 if(!confirm((p?'Actualizar '+p.estado+' a ':'Registrar ')+v.estado+' · '+v.mes+' · $'+Number(p?.monto||1000).toLocaleString('es-MX')+' MXN para '+folio+'?'))return
 const b=form.querySelector('button');b.disabled=true
 try{await call('gestion',{folio,accion:'pago',cuenta:bank.version,...v,version:p?.actualizado});await details(box)}catch(err){form.querySelector('output').textContent=err.message;b.disabled=false}
 }
 const c=target.querySelector('canvas');await badge(x,c)
 const dl=target.querySelector('[data-download]')
 if(dl){dl.disabled=false;dl.onclick=async()=>{try{
 const doc=await window.AVDoc.PDFDocument.create(),pic=await doc.embedPng(c.toDataURL()),page=doc.addPage([243,153])
 page.drawImage(pic,{x:0,y:0,width:243,height:153})
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'}));a.download=folio+'-credencial.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch{out.textContent='No se pudo descargar la credencial.'}}}
 }catch(e){const out=target.querySelector('output');(out||target).textContent=e.message}
}

async function call(op,fields={},files=null){
 const token=session()
 if(!token)throw Error('Inicia sesión en AVASA Digital.')
 const payload=JSON.stringify({...fields,op})
 const form=new FormData()
 if(files){
 form.append('datos',payload)
 for(const [k,file] of Object.entries(files)){
 if(k==="foto"){form.append(k,await photo(file),"foto.jpg");continue}
 if(!file?.size||file.size>5242880||await file.slice(0,5).text()!=='%PDF-')throw Error('Adjunta un PDF válido de hasta 5 MB para '+(docs[k]||k)+'.')
 form.append(k,file,k+'.pdf')
 }
 }
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-leona',{method:'POST',headers:{Authorization:'Bearer '+token,...(files?{}:{'Content-Type':'application/json'})},body:files?form:payload,cache:'no-store'})
 const data=r.ok&&(op==='archivo'||(op==='banco'&&fields.accion==='constancia'))?await r.blob():await r.json()
 if(token!==session())throw Error('Cambió la sesión. Actualiza la página.')
 if(!r.ok)throw Error(data.error||'No se pudo completar la operación.')
 return data
}
const fileButton=(x,k,label)=>'<button type="button" data-file="'+k+'" data-ref="'+h(x.folio)+'">'+h(label)+(admin?' · Ver':' ↓')+'</button>'
const documents=x=>'<div class="bdocs">'+(admin?'<button type="button" data-bundle="'+h(x.folio)+'">Expediente PDF ↓</button>':'')+fileButton(x,'acuse','Acuse de recibo')+(x.autorizacion?Object.entries(docs).map(([k,t])=>fileButton(x,k,t)).join(' '):'<p>Expediente incompleto</p>')+(x.folio_carta?'<p><b>Carta de aceptación · '+h(x.folio_carta)+'</b></p>'+fileButton(x,'carta','Carta de aceptación')+' <a href="/sellodigital/">Verificar sello</a>':'')+'<output role="status"></output></div>'
const card=x=>'<article><span class="flag '+h(x.estado)+'">'+h(x.estado)+'</span><h3>'+h(x.nombre)+'</h3><small>'+h(x.folio)+' · '+date(x.creada)+'</small><p><b>'+h(x.nivel)+'</b> · '+h(x.escuela)+'</p><p class="reason">'+h(x.motivo)+'</p>'+profile(x)+panel(x)+documents(x)+(x.revision?'<b>Respuesta · '+date(x.revision)+'</b><p class="reason">'+h(x.respuesta)+'</p>':admin?'<form data-id="'+h(x.folio)+'"><label>Respuesta visible para el solicitante<textarea name="respuesta" maxlength="600" placeholder="Escribe un mensaje para el estudiante. Obligatorio al rechazar."></textarea></label><button value="Aprobada" '+(x.autorizacion&&x.foto_fecha?'':'disabled')+'>Aprobar y emitir carta</button> <button class="negative" value="Rechazada">Rechazar</button><output></output></form>':'<p>Tu solicitud está en revisión. Regresa a esta página para consultar la respuesta.</p>')+'</article>'
const estados='Aguascalientes|Baja California|Baja California Sur|Campeche|Chiapas|Chihuahua|Ciudad de México|Coahuila|Colima|Durango|Estado de México|Guanajuato|Guerrero|Hidalgo|Jalisco|Michoacán|Morelos|Nayarit|Nuevo León|Oaxaca|Puebla|Querétaro|Quintana Roo|San Luis Potosí|Sinaloa|Sonora|Tabasco|Tamaulipas|Tlaxcala|Veracruz|Yucatán|Zacatecas'.split('|')
const opts=arr=>'<option value="">Selecciona</option>'+arr.map(a=>'<option>'+h(a)+'</option>').join('')
const by=id=>document.getElementById(id)
const input=(name,label,props='maxlength="100"')=>'<label>'+label+'<input name="'+name+'" required '+props+'></label>'
const select=(name,label,values)=>'<label>'+label+'<select required name="'+name+'">'+opts(values)+'</select></label>'
const curpField=input('curpClave','CURP del estudiante','minlength="18" maxlength="18" autocapitalize="characters" pattern="[a-zA-ZÑñ]{4}[0-9]{6}[hHmM][a-zA-ZÑñ]{5}[a-zA-Z0-9][0-9]"')
const check=(name,value,t)=>'<label class="cons"><input type="checkbox" required name="'+name+'" value="'+value+'"> '+t+'</label>'
const api='https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-leona'
async function publicData(query){const r=await fetch(api+'?'+query,{method:'POST',cache:'no-store'});if(!r.ok)throw Error();return r.json()}
function wizard(){
 const steps=['Datos personales','Escuela pública','Estudio socioeconómico','Expediente digital']
 const sets=[curpField+input('nombres','Nombre(s)')+input('apellidos','Apellidos completos')+input('tutor','Nombre completo de quien te representa')+select('parentesco','Relación contigo',['Madre','Padre','Tutor legal']),
 select('nivel','Nivel educativo',['Secundaria','Preparatoria'])+input('escuela','Nombre de tu escuela','maxlength="150"')+input('cct','CCT de la escuela','maxlength="10" pattern="(0[1-9]|[12][0-9]|3[0-2])[A-Za-z]{3}[0-9]{4}[A-Za-z]" placeholder="Ej. 08DES0123A"')+select('entidad','Estado',estados)+input('municipio','Ciudad o municipio')+check('inscripcion','confirmada','Confirmo que estudio en una escuela pública de México.'),
 input('ingreso','Ingreso mensual aproximado del hogar (MXN)','type="number" min="0" max="999999999" step="0.01"')+input('personas','Personas que dependen del ingreso','type="number" min="1" max="999"')+input('ocupacion','Ocupación principal de quien te representa')+select('vivienda','Vivienda',['Propia','Rentada','Prestada','Otra']),
 select('tipoComprobante','Comprobante de domicilio',['Luz','Agua','Predial'])+input('fecha','Fecha de emisión (últimos tres meses)','type="date"')+Object.entries(docs).map(([k,t])=>input(k,t,'type="file" accept="application/pdf,.pdf"')).join('')+check('autorizado','si','Madre, padre o tutor: he leído el <a href="/fundacion/becas/privacidad/" target="_blank" rel="noopener">aviso de privacidad</a> y autorizo expresamente el uso de nuestros datos y los ingresos del hogar para tramitar la beca.') ]
 root.innerHTML='<h2>Registro de estudiante</h2><p>Haz el trámite junto a quien te representa. Completa los cuatro pasos sin cerrar la página.</p><form id="solicitud" novalidate><progress max="4"></progress>'+sets.map((a,i)=>'<fieldset hidden><legend>Paso '+(i+1)+' de 4 · '+steps[i]+'</legend>'+(i===3?'<p>Solo PDF de hasta 5 MB cada uno, legibles y sin contraseña. Incluye ambos lados de la INE.</p>':'')+'<div class="grid">'+a+'</div></fieldset>').join('')+'<button type="button" id="prev">Atrás</button> <button id="next">Continuar →</button><output role="status"></output></form>'
 const f=by('solicitud'),parts=Array.from(f.querySelectorAll('fieldset'));let i=0
 const go=n=>{i=n;parts.forEach((p,j)=>p.hidden=i!==j);f.querySelector('progress').value=i+1;by('prev').hidden=!i;by('next').textContent=i===3?'Enviar y obtener folio':'Continuar →';f.querySelector('output').textContent=''}
 by('prev').onclick=()=>go(Math.max(0,i-1));go(0)
 f.oninput=e=>{const a=e.target;if(['curpClave','cct'].includes(a.name))a.value=a.value.toUpperCase();if(a.type==='file')a.setCustomValidity(a.files[0]?.size>5242880?'El archivo supera 5 MB.':'')}
 f.onsubmit=e=>{for(const a of parts[i].querySelectorAll('input,select'))if(!a.reportValidity()){e.preventDefault();e.stopPropagation();return}
 if(i<3){e.preventDefault();e.stopPropagation();go(i+1)}}
}
const profile=x=>'<dl class="grid">'+Object.entries({'Nombre completo':x.nombre,CURP:x.lv.curp,Nivel:x.nivel,Escuela:x.escuela,CCT:x.lv.cct,Estado:x.entidad,Municipio:x.lv.municipio,Folio:x.folio,'Fecha de registro':date(x.creada),'Ingreso mensual':'$'+x.lv.ingreso.toLocaleString('es-MX'),Dependientes:x.lv.personas,Ocupación:x.lv.ocupacion,Vivienda:x.lv.vivienda,[x.lv.parentesco]:x.lv.tutor,'Comprobante':x.lv.tipoComprobante+' · '+x.lv.fecha}).map(([k,v])=>'<div><dt>'+h(k)+'</dt><dd>'+h(v)+'</dd></div>').join('')+'</dl>'
const statusLabel=x=>x.estado==='Pendiente'?'En revisión':h(x.estado)
const vista=new URLSearchParams(location.search)
let active=vista.has('consulta')?'consulta':vista.has('registro')?'inicio':vista.get('vista')||'resumen',current=null
function student(d){
 current=d
 const x=d.row
 by('salir').hidden=!session()
 for(const b of by('tabs').querySelectorAll('button')){
 b.setAttribute('aria-current',String(b.dataset.tab===active))
 if(b.dataset.tab===active)by('ruta').textContent=b.textContent.slice(2).trim()
 }
 if(!session()){
 if(by('av-central-frame'))return
 root.innerHTML='<iframe id="av-central-frame" title="Inicio de sesión de AVASA Digital" style="display:block;width:100%;height:790px;border:0" src="/digital/?servicio=becas&amp;vista=portal"></iframe><p><a href="'+login+'" target="_top">Abrir AVASA Digital en pantalla completa ↗</a></p>'
 by('av-central-frame').addEventListener('avasa-ready',()=>{if(session()){current=null;load()}},{once:true})
 return}
 if(window.LVStudent&&['resumen','seguimiento','academico','renovar','familia'].includes(active)){window.LVStudent(root,d,active);return}
 if(active==='consulta'){
 root.innerHTML='<h2>Consulta por CURP</h2><p>Por privacidad solo puedes consultar solicitudes de esta cuenta.</p><form id="consultar">'+curpField+'<button>Consultar</button><output role="status"></output></form>';return}
 if(!x){
 if(active!=='inicio'){root.innerHTML='<h2>Aún no tienes una solicitud</h2><p>Inicia el registro en Mi solicitud.</p><a href="/fundacion/becas/anterior/">Ver mi solicitud anterior</a>';return}
 root.textContent='Comprobando disponibilidad…'
 const n=++generation
 publicData('cupo=1').then(r=>{if(n!==generation||active!=='inicio')return;wizard()}).catch(()=>root.textContent='No se pudo consultar el cupo. Recarga la página.');return
 }
 if(active==='perfil'){root.innerHTML='<h2>Mis datos</h2>'+profile(x);return}
 if(active==='archivos'){root.innerHTML='<h2>Mis documentos</h2>'+documents(x);return}
 if(active==='tarjeta'||active==='pagos'){
 root.innerHTML='<h2>'+(active==='tarjeta'?'Mi credencial':'Mis pagos')+'</h2>'+(x.estado==='Aprobada'?panel(x):'<p>Esta sección se habilita al aprobarse la solicitud.</p>')
 if(x.estado==='Aprobada'){const box=root.querySelector('.scholar');box.dataset.tab=active;details(box)}return}
 root.innerHTML='<div class="notice">'+(x.estado==='Pendiente'?(x.foto_fecha?'Recibimos tu expediente. Tu solicitud está en revisión.':'Recibimos tu solicitud. Agrega la foto para que podamos emitir tu credencial al aprobarla.'):h(x.respuesta))+'</div><h2>Datos del estudiante</h2><span class="flag '+h(x.estado)+'">'+statusLabel(x)+'</span>'+profile(x)+'<div class="bdocs">'+fileButton(x,'acuse','Acuse PDF')+'<output></output></div>'+(!x.foto_fecha&&x.estado==='Pendiente'?panel(x):'')+'<button data-refresh>Actualizar estatus</button>'
}
async function load(note=''){
 const n=++generation
 if(admin&&root.hidden)return
 if(!session()){root.innerHTML=admin?'Inicia sesión como administrador.':'<a class="go" href="'+login+'">Entrar con AVASA Digital →</a>';return}
 root.textContent='Consultando solicitudes…'
 try{
 const d=await call(admin?'lista':'mia',{start,estado,folio,entidad,escuela})
 if(n!==generation)return
 if(!admin)return student(d)
 rows=d.rows
 root.innerHTML='<a href="/admin/tesoreria/">Tesorería y seguimiento de solicitudes ↗</a><h2>Beca Leona Vicario</h2><p><b>$1,000 MXN cada dos meses</b> · Secundaria y preparatoria públicas · 6 bimestres · 500 becas. La inscripción fue declarada por el solicitante. El orden prioriza menor ingreso familiar, más dependientes y registro más antiguo. Verifica escuela, documentos y representación antes de aprobar.</p><p role="status">'+h(note)+'</p><form id="lvBuscar"><label>Estado<select name="estado">'+['Pendiente','Aprobada','Rechazada','Todas'].map(t=>'<option '+(t===estado?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Folio<input name="folio" maxlength="25" value="'+h(folio)+'"></label><label>Entidad<select name="entidad">'+opts(estados)+'</select></label><label>Escuela<input name="escuela" value="'+h(escuela)+'"></label><button>Consultar</button></form><p>Solicitudes encontradas · '+d.count+'</p>'+d.rows.map(card).join('')+(start?'<button data-page="-20">Anterior</button>':'')+(start+20<d.count?'<button data-page="20">Siguiente</button>':'')
 root.querySelector('[name=entidad]').value=entidad
 }catch(e){if(n===generation)root.innerHTML='<p>'+h(e.message)+'</p><button data-refresh>Reintentar</button> '+(!admin?'<a href="'+login+'">Iniciar sesión</a>':'')}
}
root.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.bundle){
 const out=b.parentNode.querySelector('output');b.disabled=true
 try{
 const pdf=await window.AVDoc.PDFDocument.create()
 for(const tipo of ['acuse',...Object.keys(docs)]){
 if(!b.isConnected)return
 out.textContent='Integrando '+(docs[tipo]||'acuse')+'…'
 const file=await call('archivo',{folio:b.dataset.bundle,tipo}),src=await window.AVDoc.PDFDocument.load(await file.arrayBuffer())
 for(const page of await pdf.copyPages(src,src.getPageIndices()))pdf.addPage(page)
 }
 const bytes=await pdf.save()
 if(!b.isConnected)return
 const a=document.createElement('a');a.download=b.dataset.bundle+'-expediente.pdf';a.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);out.textContent='Copia de consulta. Verifica firmas o sellos en cada original.'
 }catch{out.textContent='No fue posible unir los PDF. Abre cada documento por separado.'}finally{b.disabled=false}return}
 if(b.hasAttribute('data-panel'))return details(b.closest('.scholar'))
 if(b.dataset.file){
 const out=b.parentNode.querySelector('output'),tipo=b.dataset.file,ref=b.dataset.ref
 b.disabled=true;out.textContent='Preparando PDF…'
 try{
 const pdf=await call('archivo',{folio:ref,tipo})
 if(!b.isConnected)return
 const a=document.createElement('a');a.href=URL.createObjectURL(pdf);a.download=ref+'-'+tipo+'.pdf'
 if(admin){
 const dialog=document.createElement('dialog')
 dialog.style.cssText='width:min(94vw,920px);padding:14px;border:0;border-radius:12px'
 const close=document.createElement('button');close.textContent='Cerrar';close.onclick=()=>dialog.close()
 const frame=document.createElement('iframe');frame.title=docs[tipo]||'Carta de aceptación';frame.style.cssText='width:100%;height:70vh;display:block;border:0;margin-top:12px';frame.src=a.href
 a.textContent='Descargar PDF';a.style.marginLeft='20px'
 dialog.append(close,a,frame);root.append(dialog);dialog.showModal();out.textContent=''
 const cleanup=()=>{URL.revokeObjectURL(a.href);dialog.remove();observer.disconnect()}
 const observer=new MutationObserver(()=>{if(!dialog.isConnected)cleanup()});observer.observe(root,{childList:true});dialog.onclose=cleanup
 }else{a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);out.textContent='Descarga iniciada. Abre el PDF en tu dispositivo.'}
 }catch(err){out.textContent=err.message}finally{b.disabled=false}return}
 if(b.dataset.page){start+=Number(b.dataset.page);load()}else if(b.hasAttribute('data-refresh'))load()}
root.onsubmit=async e=>{
 e.preventDefault()
 const f=e.target,v=Object.fromEntries(new FormData(f))
 if(f.dataset.photo){
 const btn=f.querySelector('button');btn.disabled=true
 try{await call('foto',{folio:f.dataset.photo,acepto:true},{foto:v.foto});await load('Foto guardada.')}catch(err){f.querySelector('output').textContent=err.message;btn.disabled=false}
 return
 }
 if(f.id==='consultar'){
 const o=f.querySelector('output');o.textContent='Consultando…'
 try{const {row}=await call('estado',{curp:v.curpClave.trim().toUpperCase()});o.textContent=row?row.folio+' · '+statusLabel(row):'Sin coincidencias en tu cuenta.'}catch(err){o.textContent=err.message}return}
 if(f.id==='lvBuscar'){entidad=v.entidad;escuela=v.escuela;estado=v.estado;folio=v.folio.trim().toUpperCase();start=0;return load()}
 const id=f.dataset.id,decision=e.submitter?.value,out=f.querySelector('output')
 if(id&&!['Aprobada','Rechazada'].includes(decision))return
 if(decision==='Rechazada'&&!v.respuesta.trim()){out.textContent='Indica el motivo del rechazo.';return}
 if(!confirm(id?'¿Confirmar la decisión definitiva para '+id+' como '+decision+'?':'¿Confirmas que los datos son correctos y que tu madre, padre o tutor autorizó el registro? Tras el envío ya no podrás editarlo.'))return
 const n=++generation
 const lock=b=>f.querySelectorAll('button').forEach(x=>x.disabled=b)
 lock(true);out.textContent='Guardando…'
 try{
 let d
 if(decision==='Aprobada'){
 const x=rows.find(r=>r.folio===id)
 out.textContent='Generando carta de aceptación y registrando sello…'
 await window.issueAVDocument({asunto:'Carta de aceptación · Beca Leona Vicario',destinatario:x.nombre,cuerpo:'Fundación AVASA confirma la aprobación de tu solicitud '+id+' para la Beca Leona Vicario en escuela pública.\nInstitución educativa: '+x.escuela+'\nEl apoyo aprobado es de $1,000.00 MXN cada dos meses durante 12 meses ($6,000 MXN en total). Tesorería realizará las transferencias solo a una cuenta verificada a tu nombre. Esta carta acredita la aceptación de tu solicitud y no constituye un comprobante de pago.\nConserva este documento y consulta tu cuenta de AVASA Digital para dar seguimiento a tu beca.',emitirBeca:(carta,sello,revision)=>call('resolver',{folio:id,estado:decision,respuesta:v.respuesta.trim()||'Tu beca fue aprobada. Descarga tu carta de aceptación.',sello,revision},{carta})})
 }else if(id)d=await call('resolver',{folio:id,estado:decision,respuesta:v.respuesta})
 else{
 const files={}
 for(const k in docs){files[k]=v[k];delete v[k]}
 d=await call('solicitar',{...v,acepto:true},files)
 }
 if(n!==generation)return
 if(id){start=0;await load(id+' · '+decision)}else{student(d);root.querySelector('[data-file=acuse]')?.click()}
 }catch(err){out.textContent=err.message;lock(false)}
}
if(admin){new MutationObserver(()=>{if(document.getElementById('work').hidden){generation++;root.replaceChildren()}}).observe(document.getElementById('work'),{attributes:true,attributeFilter:['hidden']});new MutationObserver(()=>{if(root.hidden||document.getElementById('work').hidden){generation++;root.replaceChildren()}else load()}).observe(root,{attributes:true,attributeFilter:['hidden']});window.addEventListener('hashchange',()=>{if(location.hash!=='#leona'){generation++;root.replaceChildren()}});if(!root.hidden)load()}
else if(by('plazas')){
 const tick=()=>publicData('cupo=1').then(r=>{
 const libre=500-r.aprobadas;by('plazas').textContent=libre+' de 500 plazas disponibles'
 document.querySelector('progress').value=libre
 if(!libre)by('plazas').textContent='500 becas asignadas. Puedes enviar tu solicitud, sin garantía de apoyo.'
 }).catch(()=>by('plazas').textContent='Cupo no disponible. Vuelve a consultar.')
 tick();setInterval(tick,60000)
}else{
 const params=new URLSearchParams(location.search)
 const ac=params.get('acuse'),code=params.get('credencial')
 if(ac||code){
 by('tabs').hidden=true
 publicData((ac?'acuse=':'credencial=')+encodeURIComponent(ac||code)).then(({row})=>{
 if(!row){root.textContent='No se encontró un registro vigente para este código.';return}
 root.innerHTML='<h2>'+(ac?'Acuse registrado':row.vigente?'Credencial vigente':'Credencial suspendida')+'</h2><strong>'+h(row.folio)+'</strong>'+(ac?'<label>Compara el archivo original en este dispositivo<input id="comparar" type="file" accept=".pdf"></label><output></output>':'<p>Compara el folio y la foto de la credencial presentada.</p>')
 if(ac)by('comparar').onchange=async e=>{const file=e.target.files[0];if(!file)return;const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');root.querySelector('output').textContent=row.acuse_hash===digest?'El PDF coincide con el original.':'El PDF no coincide con el acuse registrado.'}
 }).catch(()=>root.textContent='No fue posible consultar el registro. Intenta de nuevo.')
 }else{
 by('tabs').onclick=e=>{const k=e.target.closest('button')?.dataset.tab;if(!k)return
 if(by('solicitud')&&!confirm('Si cambias de sección perderás los datos sin enviar. ¿Continuar?'))return
 active=k;if(current)student(current);else if(session())load();else student({})}
 by('salir').onclick=async()=>{const token=session(),staff=sessionStorage.getItem('avasa.portal.v1')
 sessionStorage.removeItem('avasa.portal.v1');sessionStorage.removeItem('avasa.candidato.v1');sessionStorage.removeItem('avasa.admin');root.replaceChildren()
 try{await fetch(api.replace('avasa-leona',staff?'portal-avasa':'avasa-talento'),{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({op:staff?'logout':'exit'}),signal:AbortSignal.timeout(5000)})}finally{location.replace('/fundacion/becas/')}}
 if(session())load();else student({})
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
}
})()
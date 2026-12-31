(()=>{
const routes={"becas":"Becas","becas/resultados":"Resultados","becas/calendario":"Calendario de pagos","becas/convocatorias":"Convocatorias","becas/estadisticas":"Estadísticas de becas","becas/buscador":"Buscar escuela","becas/aclaraciones":"Aclaraciones","becas/renovacion":"Renovación","tesoreria":"Tesorería AVASA","padron":"Padrón estadístico","admin/tesoreria":"Tesorería y seguimiento","becas/familias":"Acceso de tutores"},page=document.body.dataset.programa,home='/digital/becarios/',app=document.getElementById('programa'),base='https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-',token=()=>sessionStorage.getItem('avasa.portal.v1')||sessionStorage.getItem('avasa.candidato.v1')
const e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),money=n=>Number(n).toLocaleString('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0}),date=s=>s?new Date(s.length===10?s+'T12:00:00':s).toLocaleDateString('es-MX',{dateStyle:'medium'}):'Por confirmar'
async function api(op,params={},service='programa',file){
 const key=token(),data=JSON.stringify({op,...params}),headers={},body=file?new FormData():data
 if(file){body.append('datos',data);body.append('pdf',file)}else headers['Content-Type']='application/json'
 if(key&&!['publico','verificar','impacto','publicaciones'].includes(op))headers.Authorization='Bearer '+key
 const r=await fetch(base+service,{method:'POST',headers,body,cache:'no-store'})
 if(key!==token())throw Error('Tu sesión cambió. Actualiza la página.')
 if(op==='archivo'&&r.ok)return r.blob()
 const d=await r.json();if(!r.ok)throw Error(d.error||'Revisa tu sesión.');return d
}
const a=(url,label)=>'<a href="'+e(url)+'">'+e(label)+' ↗</a>',grid=s=>'<div class="lvtiles">'+s+'</div>',card=(t,v)=>'<div class="lvcard"><small>'+e(t)+'</small><strong>'+e(v)+'</strong></div>',block=(title,s)=>'<section class="lvbox"><h2>'+e(title)+'</h2>'+s+'</section>',intro=(t,s)=>'<div class="lvintro"><small>FUNDACIÓN AVASA　 /　 LEONA VICARIO</small><h1>'+e(t)+'</h1><p>'+e(s)+'</p></div>'
const links=()=>grid(Object.entries(routes).filter(([k])=>!k.startsWith('admin')&&k!==page).map(([k,v])=>a('/'+k+'/',v)).join(''))
const events=(items,type)=>items.filter(x=>!type||x.tipo===type).map(x=>'<article><small>'+date(x.fecha)+' · '+e(x.tipo)+'</small><h3>'+e(x.titulo)+'</h3><p>'+e(x.detalle)+'</p></article>').join('')||'<p>No hay publicaciones para esta sección.</p>'
const login=()=>a('/digital/?vista=login&volver='+encodeURIComponent(page),'Entrar con Llave Digital')
const download=(file,name)=>{const l=document.createElement('a');l.href=URL.createObjectURL(file);l.download=name;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),30000)}
const cases=items=>items.map(x=>'<details><summary>'+e(x.tipo)+' · '+e(x.estado)+' · '+date(x.creado)+'</summary><p>Folio '+e(x.id)+'</p><p>'+e(x.detalle)+'</p><b>'+e(x.respuesta)+'</b>'+(x.archivo&&x.tipo!=='Representación'?'<button data-doc="'+e(x.id)+'">Descargar PDF</button>':'')+(['Invitación','Representación'].includes(x.tipo)&&['Pendiente','Autorizada'].includes(x.estado)?'<button data-revoke="'+e(x.id)+'">Revocar</button>':'')+'</details>').join('')||'<p>Sin movimientos.</p>'
function request(kind){
 const family=kind==='Representación'
 return '<form class="lvcase">'+(family?'<input name="tipo" type="hidden" value="Representación"><label>Código de invitación del estudiante<input name="codigo" required maxlength="36"></label>':'<label>Trámite<select name="tipo">'+['Aclaración','Inconformidad','Corrección','Boleta','Renovación','Orientación','Invitación'].map(t=>'<option '+(t===kind?'selected':'')+'>'+t+'</option>').join('')+'</select></label>')+'<label>'+(family?'Nombre y parentesco del tutor':'Describe tu solicitud')+'<textarea name="detalle" maxlength="780" required></textarea></label><p>Evita incluir datos bancarios, CURP y contraseñas.</p><div class="adjunto"><label><span></span><input type="file" accept="application/pdf" name="pdf"></label><label><input type="checkbox" name="acepto"> Confirmo que tengo autorización para enviar el documento y he leído el <a href="/fundacion/becas/privacidad/" target="_blank" rel="noopener">aviso de privacidad</a>.</label></div><button>Enviar solicitud</button><output role="status"></output></form>'
}
function bindCases(box,reload){
 const form=box.querySelector('.lvcase')
 if(form){
 const f=form.elements,update=()=>{
 const name={Representación:'Autorización firmada de la persona tutora',Boleta:'Boleta del periodo',Corrección:'Documento corregido',Renovación:'Constancia vigente de inscripción'}[f.tipo.value]
 form.querySelector('.adjunto').hidden=!name;form.querySelector('.adjunto span').textContent=name+' · PDF de hasta 5 MB'
 f.pdf.required=f.acepto.required=!!name
 if(f.tipo.value==='Invitación')f.detalle.placeholder='Indica el parentesco. Comparte el folio solo con tu tutor. Vence en siete días.'
 else f.detalle.placeholder=f.tipo.value==='Boleta'?'Periodo escolar y promedio':'Describe tu solicitud'
 }
 f.tipo.onchange=update;update()
 form.onsubmit=async ev=>{
 ev.preventDefault();ev.stopPropagation()
 const b=form.querySelector('button'),out=form.querySelector('output'),file=f.pdf.required?f.pdf.files[0]:null
 b.disabled=true
 try{
 if(file&&file.size>5242880)throw Error('El PDF supera 5 MB.')
 const r=await api('enviar',{tipo:f.tipo.value,detalle:f.detalle.value,codigo:f.codigo?.value.trim(),acepto:f.acepto.checked},'programa',file)
 const msg=(f.tipo.value==='Invitación'?'Código para tu tutor, válido siete días · ':'Solicitud enviada · ')+r.id
 await reload(msg)
 }catch(err){out.textContent=err.message;b.disabled=false}
 }
 }
 for(const b of box.querySelectorAll('[data-doc],[data-revoke]'))b.onclick=async ev=>{
 ev.stopPropagation()
 try{if(b.dataset.doc)download(await api('archivo',{id:b.dataset.doc}),'Seguimiento.pdf')
 else if(confirm('¿Revocar el acceso o la invitación?')){await api('revocar',{id:b.dataset.revoke});await reload('Acceso revocado.')}}
 catch(err){alert(err.message)}
 }
}
async function student(box,d,mode,msg=''){
 const x=d.row,go=k=>home+'?vista='+k
 box.innerHTML='<div class="lvapp"><p role="status">Consultando tu beca…</p></div>'
 const target=box.firstElementChild;target.onclick=ev=>ev.stopPropagation()
 if(!x){target.innerHTML=intro('Mi beca','Cuando envíes tu registro podrás seguir cada paso desde aquí.')+grid(a(go('inicio'),'Iniciar solicitud')+a('/becas/convocatorias/','Convocatorias')+a('/becas/buscador/','Buscar escuela')+a('/atencion/','Pedir ayuda'));return}
 try{
 const [{items,pagos:orders},profile,bank,agenda]=await Promise.all([api('mios'),x.estado==='Aprobada'||x.foto_fecha?api('perfil',{folio:x.folio},'leona').catch(()=>null):null,x.estado==='Aprobada'?api('banco',{folio:x.folio,accion:'estado'},'leona').catch(()=>null):null,api('publico').catch(()=>({events:[]}))])
 const pagos=profile?.pagos||[],paid=pagos.filter(p=>p.estado==='Pagado').reduce((s,p)=>s+p.monto,0),next=pagos.filter(p=>p.estado==='Programado').sort((a,b)=>a.fecha.localeCompare(b.fecha))[0]
 const remaining=next?Math.ceil((new Date(next.fecha+'T00:00:00')-new Date(new Date().setHours(0,0,0,0)))/86400000):null
 const reload=m=>student(box,d,mode,m),head='<p class="lvmsg" role="status">'+e(msg)+'</p>'
 if(mode==='seguimiento'||mode==='academico'||mode==='renovar'||mode==='familia'){
 const academic=mode==='academico',family=mode==='familia'
 target.innerHTML=head+block(family?'Vincular a mi tutor':academic?'Seguimiento académico':mode==='renovar'?'Solicitar renovación':'Seguimiento y aclaraciones','<p>'+e(x.folio)+' · '+e(x.estado)+'</p><p>'+e(x.respuesta||'Tu expediente está en revisión.')+'</p>'+(family?'<p>Crea una invitación y comparte el código de forma privada. Tu tutor debe iniciar sesión y adjuntar una autorización firmada. Solo tendrá acceso después de la revisión.</p>'+a('/becas/familias/','Acceso del tutor'):'')+request(family?'Invitación':academic?'Boleta':mode==='renovar'?'Renovación':'Aclaración'))+block('Historial y respuestas',cases(items))+(academic?grid(a('https://evolvacademy.mx/llave/','Evolva Academy')+a('/digital/certificados/','Mis certificados')):'')
 bindCases(target,reload);return
 }
 const img=profile?.x?.foto_jpg
 target.innerHTML=head+'<div class="lvintro">'+(img?'<img class="portrait" alt="Fotografía de mi expediente" src="data:image/jpeg;base64,'+e(img)+'">':'')+'<small>BECA LEONA VICARIO　·　'+e(x.folio)+'</small><h1>Hola, '+e(x.nombre.split(' ')[0])+'</h1><p>'+e(x.escuela)+'</p></div>'+
 grid(card('Mi solicitud',x.estado)+card('Próximo pago',next?money(next.monto)+' · '+date(next.fecha):'Sin programación')+card('Total recibido',profile?money(paid):'Sin datos')+card('Cuenta bancaria',bank?.estado||'Sin verificar'))+
 block('Mi expediente','<p>'+e(x.respuesta||'Solicitud recibida el '+date(x.creada))+'</p><p>Registro y fotografía · '+(x.foto_fecha?'2 de 2':'1 de 2')+'</p><progress max="2" value="'+(x.foto_fecha?2:1)+'"></progress>'+(remaining!==null?'<p>'+ (remaining>0?'Faltan '+remaining+' días para la fecha programada.':remaining===0?'Pago programado para hoy.':'Fecha programada vencida. Consulta a Tesorería.')+'</p>':'')+grid(a(go('inicio'),'Mi solicitud')+a(go('tarjeta'),'Mi credencial')+a(go('pagos'),'Cuenta y pagos')+a(go('archivos'),'Documentos y carta')+a(go('academico'),'Boletas y cursos')+a(go('seguimiento'),'Solicitudes y aclaraciones')))+
 grid(a('/digital/wallet/','AVASA Wallet')+a('/fundacion/programas/','Más programas'))+block('Últimos avisos',cases(items.slice(0,4))+a(go('seguimiento'),'Ver historial completo'))+
 block('Calendario',events(agenda.events.slice(0,4)))+
 block('AVA · Preguntas sobre mi beca','<form id="pregunta"><input aria-label="Pregunta" placeholder="¿Cuándo me pagan?" required><button>Consultar</button><output></output></form>')+
 block('Órdenes conciliadas',orders.filter(o=>o.estado==='Conciliada').map(o=>a('/tesoreria/?orden='+o.id,'Comprobante · '+date(o.mes))).join(' ')||'Aún no hay órdenes conciliadas.')
 bindCases(target,reload)
 target.querySelector('#pregunta').onsubmit=ev=>{
 ev.preventDefault();ev.stopPropagation();const q=ev.target.querySelector('input').value.toLowerCase()
 ev.target.querySelector('output').textContent=/cuenta|clabe|banco/.test(q)?(bank?.estado||'Sin verificar')+'. Consulta Cuenta y pagos para actualizarla.':/cuánto|cuanto|total|recib/.test(q)?(profile?money(paid):'Sin datos'):/pago|pagan|deposit/.test(q)?date(next?.fecha):/evolva|curso/.test(q)?'Abre Boletas y cursos y elige Evolva Academy.':/credencial/.test(q)?'Abre Mi credencial para descargarla.':x.respuesta||'Consulta Solicitudes y aclaraciones para recibir ayuda con tu folio.'
 }
 }catch(err){target.innerHTML='<p>'+e(err.message)+'</p>'+a(go('inicio'),'Consultar solicitud')}
}
window.LVStudent=student

if(!app)return
const params=new URLSearchParams(location.search)
const loteUI=block('Conciliación por lote','<p>Descarga la plantilla de órdenes preparadas en esta página. Compara cada pago con el comprobante bancario y completa el importe real en MXN, la fecha efectiva (AAAA-MM-DD) y la referencia. Conserva el identificador. No incluyas cuentas ni CLABE.</p><button type="button" id="plantilla3">Descargar plantilla CSV</button><label>Resultados del banco · hasta 100 registros<input type="file" id="lote3" accept=".csv,text/csv"></label><div id="prev3" aria-live="polite"></div>')
function comparar3(text,pendientes,today){
 const lines=text.trim().split(/\r?\n/),header=lines.shift()
 if(header!=='orden,importe,fecha,referencia'||!lines.length||lines.length>100)throw Error('Usa las cuatro columnas de la plantilla, separadas por comas, y de 1 a 100 resultados.')
 const refs=new Set(),ids=new Set()
 return lines.map((line,i)=>{
 const fields=line.split(',').map(x=>x.trim()),[id,importe,fecha,ref]=fields,o=pendientes.find(x=>x.id===id),referencia=ref?.toUpperCase()
 const err=fields.length!==4?'Columnas incorrectas':!o?'Orden no preparada en esta página':ids.has(id)?'Orden repetida':!/^\d+(\.\d{1,2})?$/.test(importe)||Math.round(+importe*100)!==Math.round(o.total*100)?'Importe diferente':!/^\d{4}-\d\d-\d\d$/.test(fecha)||isNaN(Date.parse(fecha))||new Date(fecha).toISOString().slice(0,10)!==fecha||fecha>today?'Fecha inválida':!(/^[A-Z0-9][A-Z0-9-]{4,59}$/.test(referencia))?'Referencia inválida':refs.has(referencia)?'Referencia repetida':''
 ids.add(id);refs.add(referencia)
 return {o,id,fecha,referencia,err,line:i+2}
 })
}
function lote3(pendientes,nomina,reload){
 const file=app.querySelector('#lote3'),panel=app.querySelector('#prev3')
 if(!file||!panel)return
 app.querySelector('#plantilla3').onclick=()=>{
 if(!pendientes.length)return alert('Sin órdenes preparadas en la página actual.')
 download(new Blob(['orden,importe,fecha,referencia\r\n'+pendientes.map(o=>o.id+','+Number(o.total).toFixed(2)+',,').join('\r\n')],{type:'text/csv'}),'AVASA-ordenes.csv')
 }
 file.onchange=async()=>{
 const attachment=file.files[0];panel.replaceChildren();if(!attachment)return
 try{
 if(attachment.size>65536)throw Error('El CSV debe pesar menos de 64 KB.')
 const parsed=comparar3(await attachment.text(),pendientes,new Date().toLocaleDateString('sv-SE',{timeZone:'America/Ciudad_Juarez'}))
 if(file.files[0]!==attachment)return
 const failed=parsed.some(x=>x.err),total=parsed.reduce((a,x)=>a+Math.round(Number(x.o?.total||0)*100),0)/100
 panel.innerHTML=parsed.map(x=>'<p>Fila '+x.line+' · '+e(x.o?.label)+' · '+e(x.err||Number(x.o.total).toFixed(2)+' MXN · '+x.fecha+' · '+x.referencia)+'</p>').join('')+(failed?'<strong>Corrige el archivo y vuelve a seleccionarlo. Sin cambios.</strong>':'<strong>Total · '+total.toFixed(2)+' MXN</strong><p>La comparación no verifica al titular ni envía dinero. Confirma cada transferencia en el banco.</p><button type="button">Registrar resultados cotejados</button>')
 if(failed)return
 panel.querySelector('button').onclick=async ev=>{
 if(!confirm('¿Confirmas que verificaste los destinatarios y las '+parsed.length+' transferencias por '+total.toFixed(2)+' MXN en el banco? Los registros quedarán cerrados.'))return
 ev.target.disabled=file.disabled=true
 const rejected=[]
 for(const x of parsed){
 try{await api(nomina?'pagar':'conciliar',{id:x.id,fecha:x.fecha,referencia:x.referencia,folio:x.o.folio,confirmado:true},nomina?'nomina':'programa')}
 catch{rejected.push(x.line)}
 }
 await reload('Resultados registrados · '+(parsed.length-rejected.length)+(rejected.length?'. Verifica el estado antes de reintentar las filas '+rejected.join(', '):''));window.scrollTo(0,0)
 }
 }catch(err){panel.textContent=err.message}
 }
}

async function payroll(){
 const privacy=a('/fundacion/becas/privacidad/#nomina','Privacidad de nómina')
 if(!token()){app.innerHTML=intro('Mi nómina','Tesorería AVASA')+block('Acceso de personal',login()+' · '+privacy);return}
 let offset=0,empleado=''
 const fmt=n=>Number(n).toLocaleString('es-MX',{style:'currency',currency:'MXN'})
 async function render(msg=''){
 const {rows,personas,director,count,cuentas=[]}=await api('lista',{offset,empleado},'nomina')
 const name=p=>p?'#'+p.numero+' · '+p.nombre:'Personal'
 const opts=all=>personas.filter(p=>all||p.activo).map(p=>'<option value="'+e(p.id)+'">'+e(name(p))+'</option>').join('')
 app.innerHTML=intro(director?'Nómina de personal':'Mis pagos de nómina','Tesorería AVASA · MXN')+'<output role="status">'+e(msg)+'</output>'+
 block(director?'Revisión de cuentas':'Mi cuenta bancaria',
 (cuentas.filter(x=>!empleado||empleado===x.empleado).map(x=>'<article><b>'+e(name(personas.find(p=>p.id===x.empleado)))+'</b><p>•••• '+e(x.ultimos)+' · '+e(x.estado)+' · '+date(x.revision||x.aceptado)+'</p>'+(director?'<div data-owner="'+e(x.empleado)+'" data-version="'+e(x.version)+'"><button data-bank="archivo">Constancia PDF</button><button data-bank="mostrar">Ver CLABE 30 s</button><output></output>'+(x.estado==='En revisión'?'<button data-bank="verificarCuenta">Confirmar titularidad</button><button data-bank="rechazarCuenta">Rechazar</button>':'')+'</div>':x.estado==='Rechazada'?'Revisa la titularidad y envía una constancia actualizada.':'')+'</article>').join('')||'Sin cuenta registrada.')+
 (director?'<p>Contrasta la constancia y confirma con el banco que la cuenta esté activa y a nombre del empleado. Solo se admite una cuenta verificada para registrar pagos de quienes ya la enviaron.</p>':'<details><summary>Registrar o cambiar mi CLABE</summary><p>Usa una cuenta activa a tu nombre. Oculta saldos y movimientos. Deja visibles banco, titular y CLABE. Cada cambio requiere nueva revisión.</p><form data-act="enviarCuenta" autocomplete="off"><label>CLABE de 18 dígitos<input required name="clabe" pattern="[0-9]{18}" maxlength="18" inputmode="numeric"></label><label>Repite la CLABE<input required name="repite" maxlength="18" inputmode="numeric"></label><label>Constancia bancaria en PDF · máximo 5 MB<input required name="pdf" type="file" accept="application/pdf"></label><label><input required type="checkbox" name="acepto"> Soy titular y autorizo expresamente el tratamiento y cotejo de mis datos bancarios con el banco para gestionar mi nómina según el '+privacy+'.</label><button>Enviar a Dirección General</button></form></details>'))+
 (director?block('Preparar nómina','<p>Registra los importes del cálculo autorizado. La transferencia se hace en el banco. Aquí se registra después de comprobarla.</p><form data-act="crear"><label>Empleado<select required name="empleado"><option value="">Selecciona</option>'+opts(false)+'</select></label><div class="lvtiles"><label>Desde<input required type="date" name="inicio"></label><label>Hasta<input required type="date" name="fin"></label><label>Percepciones<input required type="number" step=".01" min=".01" name="percepciones"></label><label>Deducciones<input required type="number" step=".01" min="0" value="0" name="deducciones"></label></div><output id="neto"></output><button>Preparar registro</button></form>'):'')+
 (director?loteUI:'')+block('Historial · '+count,(director?'<label>Filtrar por empleado<select id="filtro"><option value="">Todos</option>'+opts(true)+'</select></label>':'')+
 (rows.map(r=>'<article><div><small>GRUPO AVASA · NÓMINA · '+e(r.estado)+'</small><h3>'+e(name(personas.find(p=>p.id===r.empleado)))+'</h3><p>'+date(r.inicio)+' — '+date(r.fin)+'</p>'+grid(card('Percepciones',fmt(r.percepciones))+card('Deducciones',fmt(r.deducciones))+card('Neto',fmt(r.neto)))+(r.fecha?'<p>Transferencia registrada el '+date(r.fecha)+' · Referencia '+e(r.referencia)+'</p><p>Comprobante interno · No sustituye el CFDI de nómina.</p>':'')+'</div>'+
 (r.fecha?'<button data-print>Imprimir recibo</button>':director&&r.estado==='Preparada'?'<details><summary>Registrar transferencia o cancelar</summary><form data-act="pagar" data-id="'+e(r.id)+'"><label>Fecha de transferencia<input type="date" name="fecha" required></label><label>Referencia bancaria única, sin CLABE<input name="referencia" required pattern="[A-Za-z0-9\\-]{5,60}"></label><label><input type="checkbox" required name="confirmado"> Comprobé en el banco el destinatario y el importe neto.</label><button>Registrar como pagada</button></form><form data-act="cancelar" data-id="'+e(r.id)+'"><button>Cancelar registro</button></form></details>':'')+'</article>').join('')||'Sin registros.')+
 (offset?'<button data-next="-40">Anterior</button>':'')+(offset+40<count?'<button data-next="40">Siguiente</button>':''))+privacy
 for(const b of app.querySelectorAll('[data-bank]'))b.onclick=async()=>{
 const op=b.dataset.bank,wrap=b.parentElement,out=wrap.querySelector('output')
 if(op==='verificarCuenta'&&!confirm('¿Cotejaste la constancia y confirmaste con el banco la titularidad del empleado y que la cuenta esté activa?'))return
 if(op==='rechazarCuenta'&&!confirm('¿Rechazar esta cuenta?'))return
 b.disabled=true
 try{
 const r=await api(op,{empleado:wrap.dataset.owner,version:wrap.dataset.version,confirmado:op==='verificarCuenta'},'nomina')
 if(op==='archivo')download(r,'Constancia-nomina.pdf')
 else if(op==='mostrar'){out.textContent=r.clave;const clear=()=>out.textContent='';setTimeout(clear,30000);window.addEventListener('pagehide',clear,{once:true});document.addEventListener('visibilitychange',clear,{once:true})}
 else await refresh('Revisión registrada.')
 }catch(err){alert(err.message)}finally{b.disabled=false}
 }
 if(director)lote3(rows.filter(r=>r.estado==='Preparada'&&cuentas.some(x=>x.empleado===r.empleado&&x.estado==='Verificada')).map(r=>({id:r.id,total:r.neto,label:name(personas.find(p=>p.id===r.empleado))+' · '+date(r.fin)})),true,refresh)
 const filtro=app.querySelector('#filtro')
 if(filtro){filtro.value=empleado;filtro.onchange=()=>{empleado=filtro.value;offset=0;refresh()}}
 for(const b of app.querySelectorAll('[data-next]'))b.onclick=()=>{offset+=Number(b.dataset.next);refresh()}
 for(const b of app.querySelectorAll('[data-print]'))b.onclick=()=>{const d=b.previousElementSibling;d.classList.add('imprimir');window.print();d.classList.remove('imprimir')}
 app.oninput=ev=>{const f=ev.target.form?.elements;if(f?.percepciones)app.querySelector('#neto').textContent='Neto · '+fmt(f.percepciones.value-f.deducciones.value)}
 app.onsubmit=async ev=>{
 ev.preventDefault()
 const t=ev.target,v=Object.fromEntries(new FormData(t)),op=t.dataset.act,b=t.querySelector('button')
 if(op==='enviarCuenta'){
 if(v.clabe!==v.repite||!/^\d{18}$/.test(v.clabe)||/^0+$/.test(v.clabe)||[...v.clabe].reduce((s,n,i)=>s+Number(n)*[3,7,1][i%3]%10,0)%10)return alert('Verifica la CLABE y su confirmación.')
 if(v.pdf.size>5242880||v.pdf.type!=='application/pdf')return alert('Adjunta un PDF de hasta 5 MB.')
 b.disabled=true
 try{await api(op,{clabe:v.clabe,acepto:v.acepto==='on'},'nomina',v.pdf);t.reset();await refresh('Cuenta enviada a revisión.');app.scrollIntoView()}catch(err){alert(err.message);b.disabled=false}
 return
 }
 if(!confirm(op==='cancelar'?'¿Cancelar el registro pendiente?':op==='pagar'?'¿Registrar la transferencia ya realizada? El registro quedará cerrado.':'¿Preparar la nómina de este periodo?'))return
 b.disabled=true
 try{await api(op,{...v,id:t.dataset.id,confirmado:v.confirmado==='on',referencia:v.referencia?.trim().toUpperCase()},'nomina');offset=0;empleado='';await refresh('Registro actualizado.');app.scrollIntoView()}
 catch(err){alert(err.message);b.disabled=false}
 }
 }
 async function refresh(m){try{await render(m)}catch(err){app.innerHTML=block('Nómina',e(err.message)+' '+login())}}
 await refresh()
}
async function portal(msg=''){
 try{
 if(page==='tesoreria/nomina')return await payroll()
 const {events:ev,cupo}=await api('publico')
 const pages={
 'becas/resultados':['Consulta privada','Los resultados están disponibles únicamente en la cuenta de la persona solicitante.','consulta'],
 'becas/renovacion':['Renovación anual','Adjunta una constancia vigente de inscripción. La renovación está sujeta a revisión.','renovar'],
 'becas/aclaraciones':['Aclaraciones y correcciones','Envía documentos corregidos o una inconformidad y recibe un folio.','seguimiento']}
 let content='',title=routes[page]
 if(page==='admin/tesoreria'){await admin(ev,msg);return}
 if(page==='becas/familias'){
 const d=token()?await api('familia'):null
 app.innerHTML=intro('Familias y tutores','Consulta el estado de la beca y los pagos con autorización del estudiante.')+'<p role="status">'+e(msg)+'</p>'+block('Solicitar acceso',d?request('Representación'):login())+(d?block('Mis vinculaciones',d.links.map(x=>'<article>'+e(x.folio)+' · '+e(x.estado)+'<p>'+e(x.respuesta)+'</p>'+(x.student?'<b>'+e(x.student.estado)+'</b>'+x.pagos.map(p=>'<p>'+date(p.fecha)+' · '+e(p.estado)+' · '+money(p.monto)+'</p>').join(''):'')+'</article>').join('')||'No tienes vinculaciones.'):'')
 bindCases(app,portal);return
 }
 if(page==='becas')content=grid(card('Becas nacionales','500')+card('Apoyo bimestral','$1,000 MXN')+card('Duración','12 meses'))+block('Acceso rápido',grid(a(home,'Mi beca')+a('/fundacion/becas/','Requisitos y registro')+a('/fundacion/becas/reglas/','Reglas de operación')))+block('Avisos de Fundación AVASA',events(ev,'Aviso'))
 if(pages[page]){const [h,p,k]=pages[page];content=block(h,'<p>'+p+'</p>'+a(home+'?vista='+k,'Continuar con AVASA Digital'))}
 if(page==='becas/calendario')content=block('Fechas publicadas por Tesorería',events(ev,'Pago')+a(home+'?vista=pagos','Mis pagos individuales'))
 if(page==='becas/convocatorias')content=block('Beca Leona Vicario','<p>Se reciben más de 500 solicitudes. El registro no garantiza la asignación.</p>'+a('/fundacion/becas/','Consultar convocatoria y requisitos'))+block('Fechas y avisos',events(ev,'Convocatoria'))
 if(page==='becas/buscador')content=block('Consulta por CCT','<form id="escuela"><label>Clave de Centro de Trabajo<input name="codigo" minlength="10" maxlength="10" required></label><button>Buscar escuela</button><output></output></form>'+a('https://www.siged.sep.gob.mx/SIGED/escuelas.html','Directorio nacional SEP'))
 if(page==='padron'||page==='becas/estadisticas'){
 const data=await api('impacto',{},'atencion')
 content=grid(card('Aprobadas',cupo.aprobadas)+card('Plazas restantes',500-cupo.aprobadas))+block('Solicitudes aprobadas por entidad','<p>Solo se publican grupos de cinco o más estudiantes. No se muestran nombres ni datos bancarios.</p>'+(data.filter(x=>+x.total>=5).map(x=>'<p>'+e(x.entidad)+' · '+e(x.total)+'</p><progress max="500" value="'+Number(x.total)+'"></progress>').join('')||'Todavía no hay grupos publicables.')+'<p>'+a('/transparencia/#becas','Ver mapa')+'</p>')
 }
 if(page==='tesoreria'){
 content=grid(a('/tesoreria/nomina/','Nómina de empleados'))+block('Transferencias bancarias','<p>El apoyo se entrega en seis pagos bimestrales de $1,000 MXN. Tesorería revisa la CLABE y confirma con el banco que la cuenta esté activa y a nombre del estudiante. No compartas tu NIP ni contraseñas.</p>'+a(home+'?vista=pagos','Cuenta y pagos'))+block('Calendario',events(ev,'Pago'))
 const id=params.get('orden')
 if(id&&/^[0-9a-f-]{36}$/.test(id)){
 const {p}=await api('verificar',{id})
 content=block('Comprobante de registro interno',p?.estado==='Conciliada'?'<p>Orden '+e(id)+'</p><h3>Conciliada · $1,000 MXN</h3><p>Inicio del bimestre · '+date(p.mes)+'</p><div id="qr"></div><p>Este registro interno no sustituye al comprobante del banco.</p><button id="print">Imprimir o guardar PDF</button>':'Orden no conciliada o inexistente.')
 }
 }
 app.innerHTML=intro(title,'Beca Leona Vicario · Grupo AVASA')+content+block('Explorar becas',links())
 const cct=document.getElementById('escuela')
 if(cct)cct.onsubmit=async event=>{event.preventDefault();const out=cct.querySelector('output');try{const r=await api('publicaciones',{tipo:'Escuela',codigo:cct.elements.codigo.value.trim().toUpperCase()},'cartelera');out.textContent=r.map(x=>x.titulo+' · '+x.detalle).join(' / ')||'Sin registro en AVASA. Consulta el directorio de la SEP.'}catch(err){out.textContent=err.message}}
 if(document.getElementById('qr')){
 document.getElementById('print').onclick=()=>window.print()
 const q=window.AVDoc.qr(0,'M');q.addData(location.origin+'/tesoreria/?orden='+params.get('orden'));q.make();document.getElementById('qr').innerHTML=q.createSvgTag(4,12)
 }
 }catch(err){app.innerHTML=block('Acceso al portal','<p>'+e(err.message)+'</p>'+login())}
}
let offset=0,folio='',estado=''
async function admin(ev,msg){
 if(!token()){app.innerHTML=block('Dirección General',login());return}
 const d=await api('panel',{offset,folio,estado})
 const opts=arr=>arr.map(x=>'<option>'+e(x)+'</option>').join('')
 const orders=d.pagos.map(o=>'<article><b>'+e(o.folio)+' · '+date(o.mes)+' · '+e(o.estado)+'</b><p>Orden '+e(o.id)+' · '+date(o.fecha)+'</p>'+(o.estado==='Preparada'?'<form data-op="orden"><input type="hidden" name="folio" value="'+e(o.folio)+'"><input type="hidden" name="id" value="'+e(o.id)+'"><label>Fecha efectiva<input type="date" name="fecha" required></label><label>Referencia bancaria o motivo de rechazo<input required name="referencia" minlength="4" maxlength="80"></label><select name="accion"><option value="conciliar">Confirmar pago conciliado</option><option value="rechazar">Registrar rechazo</option></select><button>Registrar resultado</button></form>':e(o.referencia)+(o.estado==='Conciliada'?' '+a('/tesoreria/?orden='+o.id,'Comprobante') :''))+'</article>').join('')
 const rows=d.rows.map(x=>{
 const bank=d.bancos.find(b=>b.folio===x.folio),dup=d.duplicados.some(b=>b.codigo===x.folio),ok=bank?.estado==='Verificada'&&!dup&&x.estado==='Aprobada'
 return '<details><summary>'+e(x.folio)+' · '+e(x.nombre)+' · '+e(x.estado)+'</summary><p>'+e(x.escuela)+' · '+e(x.entidad)+' · '+date(x.creada)+'</p><p>Cuenta · '+(bank?e(bank.estado)+' •••• '+e(bank.ultimos):'Sin registrar')+(dup?' · CLABE duplicada. Requiere revisión.':'')+'</p>'+a('/admin/#leona','Revisar expediente y cuenta en Fundación')+(ok?'<p><label><input type="checkbox" class="batch" value="'+e(x.folio)+'" data-version="'+e(bank.version)+'"> Incluir en orden de $1,000</label></p>':'')+
 '<form data-op="aviso"><input type="hidden" name="folio" value="'+e(x.folio)+'"><select name="tipo">'+opts(['Aviso','Lista de espera','Corrección solicitada','Reconocimiento'])+'</select><textarea placeholder="Mensaje privado para el estudiante" name="detalle" maxlength="800" required></textarea><button>Notificar al estudiante</button></form>'+
 d.items.filter(i=>i.folio===x.folio&&i.tipo!=='Invitación').map(i=>'<article><b>'+e(i.tipo)+' · '+e(i.estado)+'</b><p>'+e(i.detalle)+'</p>'+e(i.respuesta)+(i.archivo?'<button data-doc="'+e(i.id)+'">Consultar PDF</button>':'')+(i.estado==='Pendiente'?'<form data-op="resolver"><input type="hidden" name="id" value="'+e(i.id)+'"><input type="hidden" name="revision" value="'+e(i.revision)+'"><textarea name="detalle" placeholder="Respuesta al folio" maxlength="800" required></textarea>'+(i.tipo==='Representación'?'<label><input type="checkbox" name="autorizar"> Verifiqué identidad, autorización y parentesco. Conceder acceso al tutor.</label>':'')+'<button>Responder</button></form>':'')+'</article>').join('')+'</details>'
 }).join('')
 app.innerHTML=intro('Tesorería AVASA','Dirección General · Control de becas y seguimiento')+grid(a('/tesoreria/nomina/','Administrar nómina')+a('/admin/control/','Presupuesto y reportes'))+'<p role="status" id="mensaje">'+e(msg)+'</p>'+grid(['Órdenes preparadas','Pagos conciliados','Rechazos'].map((k,i)=>card(k,d.totales[i]+' · '+money(d.totales[i]*1000))).join(''))+
 block('Mesa de atención',d.pendientes.map(i=>'<button data-folio="'+e(i.folio)+'">'+e(i.tipo)+' · '+e(i.folio)+'</button>').join(' ')||'Sin casos pendientes.')+
 block('Expedientes · '+d.count,'<form data-op="buscar"><label>Folio<input name="folio" value="'+e(folio)+'"></label><label>Estado<select name="estado"><option value="">Todos</option>'+opts(['Pendiente','Aprobada','Rechazada'])+'</select></label><button>Buscar</button></form>'+rows+(offset?'<button data-step="-40">Anterior</button>':'')+(offset+40<d.count?'<button data-step="40">Siguiente</button>':''))+
 block('Preparar órdenes','<p>Selecciona cuentas verificadas en los expedientes de esta página. Cada orden registra un pago programado. La transferencia se realiza en el banco.</p><form data-op="lote"><label>Primer mes del bimestre<input type="month" name="mes" required></label><label>Fecha prevista<input type="date" name="fecha" required></label><button>Preparar selección</button></form>')+
 loteUI+block('Conciliación · expedientes visibles',orders||'Sin órdenes para estos folios.')+
 block('Calendario y publicaciones','<form data-op="agenda"><select name="tipo">'+opts(['Pago','Convocatoria','Aviso'])+'</select><input placeholder="Título público" name="titulo" required maxlength="100"><input type="date" name="fecha" required><textarea placeholder="Texto público sin datos personales" name="detalle" maxlength="800" required></textarea><button>Publicar</button></form>'+ev.map(x=>'<p>'+date(x.fecha)+' · '+e(x.titulo)+' <button data-remove="'+e(x.id)+'">Retirar</button></p>').join(''))
 lote3(d.pagos.filter(o=>o.estado==='Preparada').map(o=>({id:o.id,total:1000,folio:o.folio,label:o.folio+' · '+date(o.mes)})),false,portal)
 bindCases(app,portal)
 app.querySelector('[name=estado]').value=estado
 for(const b of app.querySelectorAll('[data-step],[data-folio],[data-remove]'))b.onclick=async()=>{
 try{if(b.dataset.remove){if(!confirm('¿Retirar del calendario público?'))return;await api('quitar',{id:b.dataset.remove})}
 else if(b.dataset.step)offset+=Number(b.dataset.step)
 else{folio=b.dataset.folio;estado='';offset=0}
 await portal();window.scrollTo(0,0)
 }catch(err){alert(err.message)}
 }
 app.onsubmit=async event=>{
 event.preventDefault();const form=event.target,k=form.dataset.op,v=Object.fromEntries(new FormData(form)),btn=form.querySelector('button')
 btn.disabled=true;let message='Cambio guardado.'
 try{
 if(k==='buscar'){folio=v.folio.trim().toUpperCase();estado=v.estado;offset=0;message=''}
 else if(k==='lote'){
 const list=Array.from(app.querySelectorAll('.batch:checked'))
 if(!list.length)throw Error('Elige al menos una cuenta verificada.')
 if(!confirm('¿Programar '+list.length+' órdenes por '+money(list.length*1000)+' en total? No se enviará dinero.'))return
 const failed=[]
 for(const el of list){try{await api('preparar',{folio:el.value,cuenta:el.dataset.version,mes:v.mes+'-01',fecha:v.fecha})}catch{failed.push(el.value)}}
 message='Programadas · '+(list.length-failed.length)+(failed.length?'. Revisa los folios '+failed.join(', '):'')
 }else{
 if(!confirm(k==='orden'?'¿Confirmas el resultado después de cotejarlo con el banco?':'¿Confirmas el registro?'))return
 await api(k==='orden'?v.accion:k,{...v,autorizar:v.autorizar==='on'})
 }
 await portal(message);window.scrollTo(0,0)
 }catch(err){alert(err.message)}finally{btn.disabled=false}
 }
}
portal()
window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()})
})()

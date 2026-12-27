(()=>{
const {api,esc,money,print}=AVX
const opts=(a)=>a.map(([id,name])=>'<option value="'+esc(id)+'">'+esc(name)+'</option>').join('')
const select=(name,title,list)=>'<label>'+title+'<select required name="'+name+'"><option value="">Elige una opción</option>'+opts(list)+'</select></label>'
const groups={Personal:['Recibo','Constancia','Evaluación','Vacaciones','Documento','Aviso personal','Responsable'],Selección:['Entrevista','Oferta','Aviso de selección'],Equipo:['Calendario','Curso','Comunicado'],Finanzas:['Ingreso','Egreso','Presupuesto'],Operación:['Proveedor','Inventario','Obra','Seguimiento'],Publicación:['Avance público']}
const types=Object.values(groups).flat()
const blocks=(name,body,open=false)=>'<details '+(open?'open':'')+'><summary>'+esc(name)+'</summary>'+body+'</details>'
const stats=(key,num)=>'<div class="avbox"><small>'+esc(key)+'</small><b class="avnum">'+esc(num)+'</b></div>'
const dt=t=>new Date(t).toLocaleString('es-MX')
function cv(box){
 box.innerHTML=blocks('Crear mi CV en PDF',`<p>Este borrador se prepara en tu dispositivo. Guarda el PDF y adjúntalo al postularte.</p><form>${['Nombre completo','Correo o teléfono','Puesto deseado','Perfil profesional','Experiencia y logros','Estudios','Habilidades e idiomas'].map((n,i)=>'<label>'+n+'<textarea name="'+n+'" maxlength="1200" '+(i<3?'required':'')+'></textarea></label>').join('')}<button>Preparar CV</button></form>`)
 box.querySelector('form').onsubmit=e=>{e.preventDefault();const fields=[...new FormData(e.target)];print(fields.shift()[1],fields.filter(x=>x[1]).map(([k,v])=>'<h3>'+esc(k)+'</h3><pre>'+esc(v)+'</pre>').join(''))}
}
document.querySelectorAll('[data-cv]').forEach(cv)
let active
function mount(root){
 if(active===root)return
 active=root
 const role=root.dataset.avdesk,admin=role==='admin',candidate=role==='candidate'
 const key=candidate?'avasa.candidato.v1':'avasa.portal.v1'
 const token=sessionStorage.getItem(key)
 const call=d=>{if(!token||sessionStorage.getItem(key)!==token)throw Error('Inicia sesión nuevamente.');return api({...d,admin},key)}
 root.innerHTML='<div class="avrow"><small class="avtag">'+(admin?'Control del grupo':candidate?'Selección':'Mi expediente')+'</small><button type="button" data-refresh>Actualizar</button></div><div role="status"></div><div data-summary></div><div data-form></div><div data-records></div><div data-extra></div>'
 const $=q=>root.querySelector(q),msg=$('[role=status]'),records=$('[data-records]'),form=$('[data-form]'),extra=$('[data-extra]')
 let scope=[],queued=false,area='',source=null;let rows=[],data,page=0,loading=false,filter='',q='',selected=''
 const name=id=>data.staff?.find(p=>p.auth_id===id)?.nombre||data.candidates?.find(p=>p.candidato===id)?.nombre||''
 const firm=id=>data.companies?.find(c=>c.id===id)?.nombre||''
 const label=r=>[r.tipo,r.datos.titulo||r.datos.modelo,r.datos.nombre,r.datos.correo,r.datos.detalle,r.datos.fecha,firm(r.empresa),name(r.destino),r.id].join(' ')
 function render(){
 const list=rows.filter(r=>(!filter||filter===r.tipo)&&label(r).toLowerCase().includes(q.toLowerCase())&&(!selected||r.empresa===selected))
 const area=$('[data-list]')
 area.innerHTML=list.map(r=>{
 const d=r.datos
 return '<div class="avline"><small>'+esc(r.tipo)+' · '+esc(dt(r.creado))+(admin?' · '+esc(r.id.slice(0,8))+' · '+esc(name(r.autor)||(r.datos.automatico?'Automático':'Web')):'')+'</small><strong>'+esc([d.titulo||d.modelo,name(r.destino),firm(r.empresa)].filter(Boolean).join(' · '))+'</strong>'+
 (d.fecha?'<p>'+esc(d.fecha)+'</p>':'')+(d.nombre?'<p>'+esc(d.nombre)+' · '+esc(d.correo)+'</p>':'')+
 (d.detalle?'<pre>'+esc(d.detalle)+'</pre>':'')+
 (groups.Finanzas.includes(r.tipo)?money(d.valor):r.tipo==='Vacaciones'?esc(d.valor)+' días de saldo informado':r.tipo==='Inventario'?esc(d.valor)+' unidades':'')+
 (d.adjunto?'<button data-pdf="'+r.id+'">Descargar PDF</button>':'')+
 (r.tipo==='Curso'&&!admin?'<button data-course="'+r.id+'">Registrar curso completado</button>':'')+
 (admin?'<button data-print="'+r.id+'">Ficha PDF</button>':'')+'</div>'
 }).join('')||'<p>Sin registros en esta selección.</p>'
 if(admin){
 const sum=t=>list.filter(r=>r.tipo===t).reduce((a,r)=>a+r.datos.valor,0)
 $('[data-totals]').textContent='En esta selección · '+groups.Finanzas.map(t=>t+' '+money(sum(t))).join(' · ')+' · Flujo neto '+money(sum('Ingreso')-sum('Egreso'))
 }
 }
 function summary(){
 const amounts=admin?[['Personal activo',data.staff.length],['Postulaciones recientes',data.candidates.length],['Interesados',rows.filter(x=>x.tipo==='Interés').length],['Solicitudes de constancia',rows.filter(x=>x.tipo==='Solicitud de constancia').length]]:candidate?[['Entrevistas',rows.filter(r=>r.tipo==='Entrevista').length],['Ofertas',rows.filter(r=>r.tipo==='Oferta').length]]:[['Saldo de vacaciones',rows.find(r=>r.tipo==='Vacaciones')?.datos.valor??'Por confirmar'],['Recibos',rows.filter(x=>x.tipo==='Recibo').length]]
 $('[data-summary]').innerHTML='<div class="avgrid">'+amounts.map(x=>stats(...x)).join('')+'</div><small>'+esc('Actualizado '+new Date().toLocaleTimeString('es-MX')+' · '+rows.length+' registros cargados'+(admin?' · Hasta 500 postulaciones recientes':''))+'</small>'
 }
 window.avFlow=(section,list,action)=>{
 if(!data)return
 if(area!==section){
 area=section;scope=list;q=filter=selected=''
 $('[data-search]').value=$('[data-org]').value=''
 $('[data-list]').replaceChildren()
 extra.hidden=area!=='personal'&&area!=='actividad'
 form.querySelectorAll('details').forEach(d=>d.open=false)
 refresh()
 }
 if(!action.type)return
 const f=form.querySelector('form'),u=f.elements,kind=action.type,r=action.item
 action.type=null
 if(u.detalle?.value&&!confirm('¿Sustituir el borrador actual?')){form.querySelector('details').open=true;return}
 f.reset();u.tipo.value=kind;u.tipo.onchange();source=r?.id||null
 form.querySelector('details').open=true
 if(r&&kind==='Constancia'){
 u.persona.value=r.persona
 u.titulo.value='Constancia laboral'
 u.detalle.value='A quien corresponda en '+r.datos.titulo+':\n\nSe hace constar que '+r.nombre+' figura en el registro de personal activo de '+firm(data.staff.find(x=>x.id===r.persona)?.empresa)+'.\n\nSe expide a solicitud de la persona interesada.'
 f.querySelector('output').textContent='Solicitud original: '+r.datos.detalle+' · Verifica los datos antes de emitir.'
 }else if(r){
 u.titulo.value=r.id.slice(0,8)+' · '+r.datos.modelo
 const c=data.companies.find(x=>x.nombre==='Grupo AVASA');if(c)u.empresa.value=c.id
 u.detalle.placeholder='Indica cómo atendiste la solicitud y el siguiente paso.'
 }
 f.scrollIntoView({block:'nearest'})
 }
 async function automaticPDF(d){
 const {PDFDocument,StandardFonts,rgb}=window.AVDoc
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),heading=await doc.embedFont(StandardFonts.TimesRomanBold)
 const target=data.staff.find(x=>x.id===d.persona)?.nombre||data.candidates.find(x=>x.id===d.persona)?.nombre
 if(!target)throw Error('Revisa a quién se dirige el documento.')
 const logo=await doc.embedJpg(await fetch('/admin/marca.jpg').then(r=>r.arrayBuffer()))
 let p,y
 function page(){
 p=doc.addPage([612,792]);p.drawImage(logo,{x:48,y:659,width:516,height:114})
 p.drawText('grupoavasa.mx    |    656 385 4341    /    Documento digital sin firma    /    '+doc.getPageCount(),{x:52,y:42,size:9,font});y=635
 }
 function line(t,size=12,face=font){
 for(const para of t.replace(/\r/g,'').split('\n')){
 let part=''
 const draw=()=>{if(y<80)page();p.drawText(part,{x:52,y,size,font:face,color:rgb(.04,.22,.29)});y-=size*1.55;part=''}
 for(const word of para.split(' ')){
 if(face.widthOfTextAtSize(part+word,size)>500&&part)draw()
 for(const ch of word){if(face.widthOfTextAtSize(part+ch,size)>500)draw();part+=ch}
 part+=' '
 }
 draw()
 }
 }
 page();line(d.tipo+'    /    '+d.fecha,11);line(d.titulo,24,heading);line(target,14);y-=18;line(d.detalle)
 return new Blob([await doc.save()],{type:'application/pdf'})
 }
 function compose(){
 if(candidate){cv(extra);return}
 if(admin){
 form.innerHTML=blocks('Registrar o enviar',`<form>${select('tipo','Tipo de registro',types.map(t=>[t,t]))}<div data-dynamic></div><button disabled>Guardar registro</button><output></output></form>`)
 const tpl=document.createElement('div')
 tpl.innerHTML=blocks('Generar formato de Dirección General',select('format','Formato',AVForms.map(([n],i)=>[i,n]))+'<form></form>')
 form.append(tpl)
 const pick=tpl.querySelector('select'),draft=tpl.querySelector('form')
 pick.onchange=()=>{
 if(!pick.value){draft.replaceChildren();return}
 const [name,guide,fields]=AVForms[+pick.value]
 draft.innerHTML='<p>'+esc(guide)+'</p>'+fields.split('|').map(k=>'<label>'+esc(k)+'<textarea required maxlength="600" name="'+esc(k)+'"></textarea></label>').join('')+'<button>Vista previa y PDF</button>'
 draft.onsubmit=e=>{e.preventDefault();print(name,'<p>Dirección General · Borrador sin emitir</p>'+Array.from(new FormData(draft),([k,v])=>'<strong>'+esc(k)+'</strong><pre>'+esc(v)+'</pre>').join('')+'<p>Revisión y firma _________________________</p>')}
 }
 const f=form.querySelector('form'),type=f.elements.tipo
 type.onchange=()=>{source=null;f.querySelector('output').textContent=''
 const t=type.value,personal=groups.Personal.includes(t),talent=groups.Selección.includes(t),pub=t==='Avance público'
 const dest=personal?select('persona','Empleado',data.staff.filter(x=>x.auth_id).map(p=>[p.id,p.nombre+' · '+p.numero+' · '+firm(p.empresa)])):talent?select('persona','Postulación con cuenta',data.candidates.filter(x=>x.candidato).map(p=>[p.id,p.nombre+' · '+p.puesto+' · '+p.id.slice(0,8)])):groups.Finanzas.includes(t)||groups.Operación.includes(t)?select('empresa','Empresa',data.companies.map(c=>[c.id,c.nombre])):''
 const value=groups.Finanzas.includes(t)?'Monto en MXN':t==='Inventario'?'Unidades':t==='Vacaciones'?'Saldo actualizado en días':''
 f.querySelector('[data-dynamic]').innerHTML=!t?'':dest+(pub?select('titulo','Proyecto',[['AURORA','AURORA'],['Ámbar','Torre Ámbar 14']]):'<label>'+(t==='Responsable'?'Nombre de quien supervisa':t==='Seguimiento'?'Folio de interés o referencia':'Título o concepto')+'<input name="titulo" maxlength="160" required></label>')+
 '<label>Fecha de referencia<input type="date" name="fecha" '+(['Calendario','Entrevista'].includes(t)?'required':'')+'></label>'+
 (value?'<label>'+value+'<input type="number" min="0" max="1000000000000" step="0.01" required name="valor"></label>':'')+
 '<label>Detalle'+(t==='Entrevista'?' con hora local y modalidad':'')+'<textarea name="detalle" maxlength="1800" required></textarea></label>'+
 (pub?'<label>Fotografía autorizada sin datos personales<input type="file" name="foto" accept="image/jpeg,image/png,image/webp"></label>':'')+(personal||talent?'<label>PDF individual · máximo 3 MB<input name="pdf" type="file" accept="application/pdf" '+(t==='Recibo'?'required':'')+'></label>':'')+
 '<small>'+(pub?'Se publicará en el sitio. No incluyas datos personales.':dest?personal||talent?'Visible para el destinatario y Administración. Verifica el destinatario antes de guardar.':'Registro interno de Administración. Usa una nueva entrada para documentar cambios.':'Visible para todo el personal.')+'</small>'
 f.querySelector('button').disabled=!t
 if(t){
 f.elements.fecha.value=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Ciudad_Juarez'})
 if(['Entrevista','Calendario','Vacaciones'].includes(t))f.elements.fecha.value=''
 if(['Entrevista','Constancia','Oferta'].includes(t)){
 f.querySelector('[data-dynamic]').insertAdjacentHTML('beforeend','<p class="small">Sin adjunto se generará un PDF con el contenido revisado, sin firma ni sello.</p>')
 f.elements.titulo.value=t
 }
 }
 }
 }else{
 form.innerHTML=blocks('Solicitar constancia laboral','<form><input type="hidden" name="tipo" value="Solicitud de constancia"><label>Destinatario<input name="titulo" maxlength="160" required></label><label>Finalidad y datos que necesitas<textarea name="detalle" maxlength="1200" required></textarea></label><button>Enviar solicitud</button><output></output></form>')+
 blocks('Canal de denuncias','<p>Escribe directamente al buzón de denuncias. Se abrirá tu correo y podrás revisar el mensaje antes de enviarlo. El destinatario verá tu dirección. La denuncia no se registra en este panel.</p><a href="mailto:denuncias@grupoavasa.mx">denuncias@grupoavasa.mx</a>')
 }
 const f=form.querySelector('form')
 f.onsubmit=async e=>{
 e.preventDefault()
 const b=f.querySelector('button'),out=f.querySelector('output'),payload=Object.fromEntries(new FormData(f)),originalFile=payload.pdf;delete payload.pdf;let file=originalFile;if(source)payload.origen=source
 const target=f.elements.persona?.selectedOptions[0]?.textContent||f.elements.empresa?.selectedOptions[0]?.textContent|| (payload.tipo==='Avance público'?'Sitio público':'Todo el personal')
 if(admin&&!confirm(payload.tipo+' · '+target+'\n'+payload.titulo+'\n¿Confirmas el envío o registro?'))return
 b.disabled=true;out.textContent='Guardando…'
 try{
 if(payload.foto?.size){
 if(payload.foto.size>8000000)throw Error('Usa una foto de hasta 8 MB.')
 const img=await createImageBitmap(payload.foto),c=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(img.width,img.height))
 c.width=img.width*scale;c.height=img.height*scale;c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
 payload.foto=c.toDataURL('image/jpeg',.78).split(',')[1]
 }else delete payload.foto
 if(!file?.size&&['Constancia','Entrevista','Oferta'].includes(payload.tipo))file=await automaticPDF(payload)
 if(file?.size){if(file.size>3145728||await file.slice(0,5).text()!=='%PDF-')throw Error('Selecciona un PDF válido de hasta 3 MB.')
 const bytes=new Uint8Array(await file.arrayBuffer());let str=''
 for(let i=0;i<bytes.length;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,i+8192))
 payload.archivo=btoa(str)}
 const r=await call({op:'save',...payload});window.controlAV?.update();f.reset();if(admin)f.elements.tipo.onchange();out.textContent='Registro guardado · '+r.id.slice(0,8);await refresh()
 }catch(err){out.textContent=err.message}finally{b.disabled=admin&&!f.elements.tipo.value}
 }
 }
 function directory(){
 if(candidate)return
 extra.innerHTML=blocks('Directorio y organigrama por empresa',data.companies.map(c=>'<h3>'+esc(c.nombre)+'</h3>'+data.staff.filter(x=>x.empresa===c.id).map(p=>'<div class="avline">'+esc(p.nombre)+' · '+esc(p.rol)+(admin&&rows.some(r=>r.tipo==='Responsable'&&r.datos.ref===p.id)?' · Reporta a '+esc(rows.find(r=>r.tipo==='Responsable'&&r.datos.ref===p.id).datos.titulo):'')+'</div>').join('')).join(''))
 }
 async function refresh(more=false,silent=false){
 if(loading){if(!silent)queued=true;return}if(!root.isConnected||root!==active)return
 loading=true
 try{
 const next=more?page+1:0
 const result=await call({op:'read',page:next,types:scope});if(queued)return
 if(root!==active||!root.isConnected||sessionStorage.getItem(key)!==token)return
 if(admin&&!result.admin)throw Error('Se requiere una cuenta de Administración.')
 const first=!data;data=result;page=next;rows=more?[...new Map([...rows,...data.rows].map(r=>[r.id,r])).values()]:data.rows
 if(first){
 compose()
 records.innerHTML='<h3>'+(admin?'Actividad y registros':candidate?'Entrevistas, ofertas y avisos':'Avisos, calendario y documentos')+'</h3><div class="avgrid"><label>Buscar<input type="search" data-search></label><label>Categoría<select data-filter></select></label>'+(admin?'<label>Empresa<select data-org><option value="">Todas</option>'+opts(data.companies.map(c=>[c.id,c.nombre]))+'</select></label>':'')+'</div><small data-totals></small><div data-list></div><button data-more>Cargar anteriores</button>'
 $('[data-search]').oninput=e=>{q=e.target.value;render()}
 $('[data-filter]').onchange=e=>{filter=e.target.value;render()}
 if(admin)$('[data-org]').onchange=e=>{selected=e.target.value;render()}
 $('[data-more]').onclick=()=>refresh(true)
 }
 $('[data-filter]').innerHTML='<option value="">Todas</option>'+opts([...new Set([...rows.map(x=>x.tipo),filter])].filter(Boolean).map(t=>[t,t]))
 $('[data-filter]').value=filter;$('[data-more]').hidden=data.rows.length<100
 if(!admin)summary()
 window.avCompanies=data.companies;window.controlAV?.balances()
 directory();render()
 if(first&&admin)window.controlAV?.ready()
 msg.textContent=rows.length?'Última actividad · '+rows[0].tipo+' · '+dt(rows[0].creado):'Sin novedades.'
 }catch(err){msg.textContent=err.message}finally{loading=false;if(queued){queued=false;refresh()}}
 }
 root.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return
 const {pdf,course,print:id}=b.dataset
 if(!pdf&&!course&&!id)return
 b.disabled=true
 try{
 if(pdf){
 const r=await call({op:'pdf',id:pdf}),blob=new Blob([Uint8Array.from(atob(r.archivo),x=>x.charCodeAt(0))],{type:'application/pdf'}),a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download='AVASA-'+pdf.slice(0,8)+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }else if(course){
 if(confirm('¿Ya terminaste el curso?')){await call({op:'save',tipo:'Curso completado',titulo:rows.find(x=>x.id===course).datos.titulo,detalle:course});await refresh()}
 }else{const r=rows.find(x=>x.id===id);print(r.tipo,'<p>Registro interno · '+esc(r.id)+'</p><pre>'+esc(label(r))+'</pre><p>'+esc(dt(r.creado))+' · '+esc(name(r.autor))+'</p><p>'+esc(r.datos.valor||'')+'</p>')}
 }catch(err){msg.textContent=err.message}finally{b.disabled=false}
 })
 $('[data-refresh]').onclick=()=>refresh()
 refresh()
 const timer=setInterval(()=>{if(!root.isConnected||active!==root||sessionStorage.getItem(key)!==token){root.replaceChildren();clearInterval(timer);return}if(!document.hidden&&root.getClientRects().length&&page===0&&!root.contains(document.activeElement))refresh(false,true)},60000)
}
function check(){
 const root=document.querySelector('[data-avdesk]')
 if(root&&root!==active)mount(root)
}
new MutationObserver(check).observe(document.body,{subtree:true,childList:true});check()
})()


(()=>{
const names={"firma":"Firma institucional","citas":"Citas","directorio":"Directorio","auditoria":"Auditoría","compras":"Compras","patrimonio":"Patrimonio","presupuesto":"Presupuesto","expedientes":"Expedientes","comunicacion":"Comunicación interna","encuestas":"Encuestas","emergencias":"Emergencias","organigrama":"Organigrama","mi-avasa":"Mi AVASA","admin/servicios":"Centro de servicios"},page=document.body.dataset.page,admin='admin/servicios',home='mi-avasa',pub=['directorio','organigrama','emergencias'],priv=['compras','patrimonio','presupuesto','auditoria'],token=()=>sessionStorage.getItem('avasa.portal.v1')||sessionStorage.getItem('avasa.candidato.v1'),session=token(),login='/digital/?vista=login&volver='+encodeURIComponent(page),base='https://qslrledujufeeltimwec.supabase.co',app=document.querySelector('main'),e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),date=s=>new Date(s).toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'}),link=(p,n)=>'<a class="tile" href="'+e(p.startsWith('/')?p:'/'+p+'/')+'">'+e(n||names[p])+' <span>↗</span></a>',grid=s=>'<section>'+s+'</section>',links=a=>grid(a.map(p=>Array.isArray(p)?link(...p):link(p)).join(''))
async function api(tipo,op='lista',data={},files=false){
if(token()!==session)throw Error('La sesión cambió. Recarga la página.')
const h={'Content-Type':'application/json'}
if(session)h.Authorization='Bearer '+session
if(!files)h.apikey='sb_publishable_uUTnClUbPVYk63IUDdhSdw_CntAtszW'
const res=await fetch(base+(files?'/functions/v1/avasa-expediente':'/rest/v1/rpc/av4_centro'),{method:'POST',headers:h,cache:'no-store',body:JSON.stringify(files?{op,...data}:{b:{...data,tipo,op}})})
if(!res.ok)throw Error([401,403].includes(res.status)?'Revisa tu sesión y los permisos de tu cuenta.':'No se pudo completar la operación. Revisa los datos y si ya existe el registro.')
if(token()!==session)throw Error('La sesión cambió.')
return res.json()}
const hero=(a,b)=>'<div class="hero"><small>GRUPO AVASA　 /　 AVASA DIGITAL</small><h1>'+e(a)+'</h1>'+e(b)+'</div>'
function form(t,d){
let money=priv.includes(t),field=(label,name,type='text',attr='')=>'<label>'+label+'<input required name="'+name+'" type="'+type+'" '+attr+'></label>'
return '<details class="box"><summary>＋ Agregar en '+names[t]+'</summary><form>'+field(t==='presupuesto'?'Año':t==='compras'?'Orden y proveedor':t==='patrimonio'?'Clave y nombre del bien':t==='encuestas'?'Pregunta':'Título','titulo','text','maxlength="140"')+field(t==='directorio'?'Empresa o departamento':'Área responsable','area','text','maxlength="140"')+'<label>'+ (t==='firma'?'Texto íntegro que se va a firmar':'Descripción')+'<textarea required name="detalle" maxlength="2000"></textarea></label>'+
(money?field('Importe en pesos','importe','number','min=".01" step=".01"'):t==='firma'?field('Número de empleado','numero','number'):'<label>Destinatarios<select name="grupo">'+['General','Personal','Becarios',...(pub.includes(t)?['Público']:[])].map(x=>'<option value="'+x+'">'+(x==='General'?'Todas las cuentas':x==='Público'?'Público en internet':x)+'</option>').join('')+'</select></label>')+
(t==='citas'?field('Fecha y hora local','fecha','datetime-local'):'')+(t==='organigrama'?'<label>Reporta a (mismo público)<select name="superior"><option value="">Nivel principal</option>'+d.items.filter(x=>x.estado==='activo').map(x=>'<option value="'+x.id+'">'+e(x.titulo+' · '+x.grupo)+'</option>').join('')+'</select></label>':'')+'<button>Guardar y activar</button></form></details>'}
function card(t,x,d){
if(t==='auditoria')return '<article>'+e(date(x.creado)+' · '+x.evento)+'<p>Cuenta '+e(x.actor)+'<br>Registro '+e(x.referencia)+'</p></article>'
const btn=(v,label=v,op='accion')=>'<button data-id="'+x.id+'" data-op="'+op+'" data-v="'+v+'">'+label+'</button>',active=x.estado==='activo'
let a=''
if(active&&x.mia)a='<b>'+e(x.mia.valor+' · '+date(x.mia.creado))+'</b>'
if(active&&t==='citas')a+=Date.parse(x.fecha)<=Date.now()?' Horario vencido':x.mia?btn('Cancelar'):x.ocupada?'Sin lugares':btn('Reservada','Reservar')
if(active&&!x.mia&&t==='encuestas')a=['Sí','No','Sin opinión'].map(v=>btn(v)).join('')
if(active&&x.firmable&&t==='firma'&&!x.mia)a=btn('Firmado','Leer y firmar')
if(d.director&&active)a+='<hr>'+(t==='compras'?btn('aprobado','Aprobar','estado')+btn('rechazado','Rechazar','estado'):'')+btn('retirado','Retirar','estado')
return '<article><small>'+e([x.area,x.grupo,x.estado,date(x.creado)].filter(Boolean).join(' · '))+'</small><h3>'+e(x.titulo)+'</h3><p>'+e(x.detalle)+'</p>'+(x.fecha?'<p>'+date(x.fecha)+'</p>':'')+(x.importe?'<h3>'+Number(x.importe).toLocaleString('es-MX',{style:'currency',currency:'MXN'})+'</h3>':'')+(x.resultados?'<p>'+e(JSON.stringify(x.resultados))+'</p>':'')+a+'</article>'}
async function render(){
if(!session&&!pub.includes(page)&&page!==home){
 const publicInfo={firma:['Consulta los documentos que tienes pendientes de firma.','Consultar mis documentos'],citas:['Reserva un horario disponible o consulta tus próximas citas.','Gestionar mis citas'],encuestas:['Participa en las encuestas disponibles para tu perfil.','Responder encuestas'],expedientes:['Consulta, sube y descarga tus documentos personales.','Abrir mi expediente'],comunicacion:['Consulta las circulares dirigidas a tu perfil.','Abrir mi buzón']}
 if(!Object.hasOwn(publicInfo,page))return location.replace(login)
 const [text,button]=publicInfo[page]
 app.innerHTML=hero(names[page],text)+links([[login,button],['/atencion/','Centro de atención'],['/servicios/','Ver otros servicios']])
 return
}
let t=page===admin?home:page,d=await api(t,session?'lista':'publico'),a=d.director,role=a?'Dirección General':[d.staff?'Empleado':'',d.beca?'Becario':''].filter(Boolean).join(' · ')||'Cuenta personal'
let html=hero(page===home&&session?'Hola, '+d.name:names[page],session?role:'Servicios de Grupo AVASA')
if(page===admin&&!a)throw Error('Solo Dirección General puede administrar estos servicios.')
if(page===home||page===admin){
if(!session)html+=links([[login,'Iniciar sesión con Llave Digital'],...pub,['/digital/','Crear cuenta']])
else if(page===admin)html+='<h2>Administración</h2>'+links([...Object.keys(names).filter(x=>x!==admin&&x!==home),['/admin/plataformas/','Todas las plataformas'],['/admin/control/','Control general']])+'<h2>Mensajes del inicio personalizado</h2>'
else {
html+='<h2>Mis accesos</h2>'+links([...(a?[admin,['/admin/plataformas/','Administración']]:[]),...(d.staff?[['/digital/personal/','Mi jornada'],['/tesoreria/nomina/','Nómina']]:[]),...(d.beca?[['/digital/becarios/','Mi beca']]:[]),...(!d.staff&&!d.beca?[['/vacantes/perfil/','Postulaciones'],['/digital/becarios/','Solicitar beca']]:[]),['/digital/wallet/','AVASA Wallet'],['/digital/avisos/','Notificaciones'],'expedientes',['/digital/inicio/','Mi cuenta y cierre de sesión']])+'<h2>Servicios</h2>'+links(['citas','comunicacion','encuestas',...pub,...(d.staff?['firma']:[]),['/digital/seguridad/','Seguridad']])
const [alerts,slots]=await Promise.all([api('emergencias'),api('citas')])
html+=grid([...alerts.items.filter(x=>x.estado==='activo'),...slots.items.filter(x=>x.mia&&x.estado==='activo'&&Date.parse(x.fecha)>Date.now())].map(x=>card('',x,{director:false})).join(''))
d.items=d.items.filter(x=>x.estado==='activo'&&(['General',d.staff?'Personal':'',d.beca?'Becarios':''].includes(x.grupo)))
}}
if(t==='expedientes')html+=links([['/digital/?vista=expediente','Mis documentos · subir y descargar'],['/digital/wallet/','Ver en Wallet'],...(a?[['/admin/#expedientes','Revisar expedientes']]:[])])
else {
if(t==='firma')html+='<p>La firma registra la aceptación del texto con tu cuenta y la fecha. Es de uso interno.</p>'+links([['/empleados/#contratos','Contratos de trabajo']])
if(t==='auditoria')html+='<p>Últimas 500 operaciones de los nuevos servicios.</p>'
if(a&&t!=='auditoria'&&page!==home)html+=form(t,d)
if(t==='organigrama'){
 const tree=id=>d.items.filter(x=>x.superior===id||(!id&&!d.items.some(y=>y.id===x.superior))).map(x=>'<details open><summary>'+e(x.titulo)+'</summary>'+card(t,x,d)+tree(x.id)+'</details>').join('')
 html+=tree(null)
}else if(d.items.length)html+='<input id="search" type="search" placeholder="Buscar en esta sección" aria-label="Buscar">'+grid(d.items.map(x=>card(t,x,d)).join(''))
if(!d.items.length&&t!==home)html+='<p>No hay registros disponibles por ahora.</p>'
}
app.innerHTML=html+(page!==home?links([home,...(a&&page!==admin?[admin]:[])]):'')
app.oninput=ev=>{if(ev.target.id==='search')app.querySelectorAll('article').forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(ev.target.value.toLowerCase()))}
app.onsubmit=ev=>{ev.preventDefault();let data=Object.fromEntries(new FormData(ev.target));if(data.fecha)data.fecha=new Date(data.fecha).toISOString();if(confirm('¿Activar el registro para los destinatarios elegidos?'))save(t,'crear',data)}
app.onclick=ev=>{const {id,op,v}=ev.target.dataset;if(!id)return
if(confirm(v==='Firmado'?'Declaro que leí el texto completo y acepto firmarlo con mi cuenta.':'¿Confirmas esta acción? '+v))save(t,op,{id,valor:v,acepto:v==='Firmado'})}}
let busy=false
async function save(t,op,data){if(busy)return;busy=true;try{await api(t,op,data);await render()}catch(err){alert(err.message)}finally{busy=false}}
render().catch(err=>app.innerHTML=hero(names[page],err.message)+links([[login,'Llave Digital'],['/atencion/','Solicitar ayuda'],home]))
})()
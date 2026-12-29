(()=>{
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),file=q.get('vista')==='expediente',dict={"Llave Digital y Expediente Digital | AVASA Digital":"Digital Key and Digital Records | AVASA Digital","Saltar al acceso":"Skip to sign in","GRUPO":"GRUPO","avasa":"avasa","Beca Leona Vicario":"Leona Vicario Scholarship","Vacantes":"Job openings","Ayuda":"Help","AVASA Digital":"AVASA Digital","Llave Digital":"Digital Key","Expediente Digital":"Digital Records","Portales":"Portals","Servicios y AVA":"Services and AVA","Mis trámites":"My requests","Empleados":"Employees","Administración":"Administration","Español":"Español","English":"English","A":"A","Iniciar sesión":"Sign in","AVASA":"AVASA","Digital":"Digital","Tu Llave Digital abre tu Expediente Digital":"Your Digital Key opens your Digital Records","Una sola cuenta para acceder a tus servicios, documentos y trámites de Grupo AVASA.":"One account for your Grupo AVASA services, documents and requests.","Usa tu cuenta de AVASA Digital para iniciar sesión en los portales del grupo.":"Use your AVASA Digital account to sign in to the group’s portals.","Iniciar sesión →":"Sign in →","Consulta los documentos, solicitudes y avisos disponibles para tu perfil.":"View the documents, requests and notices available for your profile.","Abrir mi expediente →":"Open my records →","Crea tu cuenta paso a paso":"Create your account step by step","Si ya tienes una cuenta de AVASA Digital, puedes usarla directamente.":"If you already have an AVASA Digital account, you can use it now.","Elige cómo empezar":"Choose how to get started","Completa tus datos":"Enter your details","Verifica tu información":"Check your information","Configura tu acceso":"Set up access","Entra a tu expediente":"Open your records","Elige el servicio que quieres consultar.":"Choose the service you want to use.","Cerrar sesión":"Sign out","Te damos la bienvenida a":"Welcome to","Tu acceso a los servicios de Grupo AVASA.":"Your access to Grupo AVASA services.","¿Qué es AVASA Digital?":"What is AVASA Digital?","Es la cuenta con la que puedes postularte, consultar tus documentos y acceder a los servicios que corresponden a tu perfil. Al ser contratado, conservas tu usuario.":"Use this account to apply for jobs, view your documents and access services for your profile. If you join the company, you keep your username.","Estás por iniciar sesión en":"You are signing in to","Usuario, número de celular o correo":"Username, mobile number or email","¿Olvidaste tu usuario?":"Forgot your username?","Prueba con el correo o celular de tu perfil de Vacantes. Si recibiste una invitación, utiliza el usuario asignado.":"Try the email or mobile number on your job profile. If you received an invitation, use your assigned username.","Contraseña":"Password","¿Olvidaste tu contraseña?":"Forgot your password?","Solicita ayuda al":"For help, call",". Nunca compartas tu contraseña ni tus códigos de activación.":". Never share your password or activation codes.","¿Aún no tienes una cuenta?":"Don’t have an account yet?","Crear cuenta":"Create account","Portal de becarios":"Scholarship portal","Activar cuenta con invitación":"Activate an account with an invitation","Explorar Admin en modo de prueba":"Explore the admin demo","Ciudad Juárez, Chihuahua":"Ciudad Juárez, Chihuahua","México":"Mexico","Grupo AVASA en cifras":"Grupo AVASA in numbers","Sala de prensa":"Press room","Enlaces":"Links","Admin":"Admin","Mi postulación":"My application","Documentos públicos":"Public documents","Validar credencial":"Validate ID","Verificar sello digital":"Verify digital seal","¿Qué es Grupo AVASA?":"About Grupo AVASA","En Ciudad Juárez estudiamos cómo recuperar viviendas y desarrollar nuevas casas y departamentos.":"In Ciudad Juárez, we explore housing rehabilitation and the development of new homes and apartments.","Conoce el grupo →":"About the group →","Divisiones":"Divisions","Proyectos de vivienda":"Housing projects","Privacidad biométrica":"Biometric privacy","Contacto":"Contact","Atención y consultas":"Help and inquiries","Canal de denuncias ↗":"Report a concern ↗","Síguenos":"Follow us","© Grupo AVASA · Ciudad Juárez, Chihuahua":"© Grupo AVASA · Ciudad Juárez, Chihuahua","Volver arriba ↑":"Back to top ↑","Idioma":"Language","Mostrar contraseña":"Show password","Ocultar contraseña":"Hide password","Buscar en Grupo AVASA":"Search Grupo AVASA","Servicios de AVASA Digital":"AVASA Digital services","Aumentar tamaño de texto":"Increase text size","Acceso a Grupo AVASA":"Grupo AVASA sign-in","Anterior":"Previous","Siguiente":"Next","Verificando tu acceso…":"Checking your access…","Inicia sesión para continuar.":"Sign in to continue.","Revisa tus datos.":"Check your details.","No hay conexión. Vuelve a intentarlo.":"No connection. Please try again.","Cuenta activada. Ya puedes iniciar sesión.":"Account activated. You can now sign in.","Tu cuenta no tiene permiso para entrar a este portal.":"Your account does not have access to this portal.","Avisos y expediente laboral":"Employee notices and records","Mi perfil y documentos":"My profile and documents","Beca Fundación AVASA":"AVASA Foundation Scholarship","Llamar al +52 656 385 4341":"Call +52 656 385 4341"}
const home=!q.has('portal')&&!q.has('servicio')&&!q.has('activada')&&!q.has('vista')&&['','#top'].includes(location.hash)
const es=()=>document.documentElement.lang!=='en'
dict['Cursos de Evolva Academy']='Evolva Academy courses';dict['Constancias de Evolva']='Evolva certificates';dict['Expedientes digitales']='Digital records management';const translate=t=>es()?t:dict[t]||t
const steps=[...document.querySelectorAll('#steps button')]
const guide=[
['Selecciona Crear cuenta. Si recibiste una invitación de trabajo, usa el enlace de activación.','Select Create account. If you received a work invitation, use the activation link.'],
['Completa los campos que solicita tu perfil. Usa un correo al que tengas acceso.','Complete the fields for your profile. Use an email address you can access.'],
['Revisa tus datos y sigue las instrucciones de verificación que aparecen en pantalla.','Check your information and follow the verification instructions on screen.'],
['Elige una contraseña única y guarda tus datos de acceso en un lugar seguro.','Choose a unique password and keep your sign-in details safe.'],
['Inicia sesión con tu Llave Digital para consultar los servicios de tu perfil.','Sign in with your Digital Key to view the services available for your profile.']]
let index=0
function show(i){
 index=(i+steps.length)%steps.length
 steps.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===index)))
 $('number').textContent=(es()?'PASO ':'STEP ')+(index+1)+' / 5'
 $('guideTitle').textContent=steps[index].textContent
 $('tip').textContent=guide[index][es()?0:1]
 $('guideLink').href=index===4?'?vista=expediente':'?vista=registro'
 $('guideLink').textContent=translate(index===4?'Abrir mi expediente →':'Crear cuenta')
}
steps.forEach((b,i)=>b.onclick=()=>show(i))
$('backStep').onclick=()=>show(index-1);$('nextStep').onclick=()=>show(index+1)
const initial=new Map(),labels=new Map()
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
while(walker.nextNode()){
 const n=walker.currentNode
 if(dict[n.data.trim()]&&!n.parentElement.closest('#destination,#message,#choices'))initial.set(n,n.data)
}
document.querySelectorAll('[aria-label]').forEach(el=>labels.set(el,el.getAttribute('aria-label')))
let dest=file?'Expediente Digital':'AVASA Digital',status='',choice=null
function render(){
 const lang=$('langD').value
 document.documentElement.lang=lang==='en'?'en':'es-MX'
 document.title=translate('Llave Digital y Expediente Digital | AVASA Digital')
 for(const [n,t] of initial)n.data=t.replace(t.trim(),translate(t.trim()))
 for(const [el,t] of labels)el.setAttribute('aria-label',translate(t))
 $('show').setAttribute('aria-label',translate($('pass').type==='password'?'Mostrar contraseña':'Ocultar contraseña'))
 $('destination').textContent=translate(dest)
 $('message').textContent=!es()&&status&&!dict[status]?'Could not sign in. Check your details or contact AVASA support.':translate(status)
 if(choice)choice.a.textContent=(es()?'Ir a ':'Go to ')+translate(choice.label)+' →'
 document.querySelectorAll('#recordLinks a').forEach(a=>a.textContent=translate(a.dataset.name)+' ↗')
 show(index)
}
$('langD').onchange=()=>{render();try{localStorage.setItem('avlang',$('langD').value)}catch{}}
try{$('langD').value=(q.get('lang')||localStorage.getItem('avlang'))==='en'?'en':'es'}catch{}
$('landing').hidden=!home;$('access').hidden=home
if(home)document.querySelector('.skip').href='?vista=login'
if(!home&&q.get('vista')!=='registro')document.querySelector('.mini').href='#user'
window.avKey={
 file,home,translate,
 destination(v){dest=v;$('destination').textContent=translate(v)},
 message(v){status=v;$('message').textContent=!es()&&v&&!dict[v]?'Could not sign in. Check your details or contact AVASA support.':translate(v)},
 option(a,label){choice={a,label};render()},
 records(d){
 $('access').hidden=$('landing').hidden=true;$('records').hidden=false
 document.querySelector('.skip').href='#recordLinks'
 document.querySelector('.mini').hidden=true
 window.avVault($('myFiles'),false)
 const links=[['Cursos de Evolva Academy','/cursos/'],['Campus Evolva','https://evolvacademy.mx/campus/'],['Constancias de Evolva','https://evolvacademy.mx/certificado/']]
 if(d.empleados)links.push(['Avisos y expediente laboral','/empleados/#expediente'])
 if(d.vacantes)links.push(['Mi perfil y documentos','/vacantes/perfil/'])
 links.push(['Portal de becarios','/digital/becarios/'],['Mis trámites','/tramites/'])
 if(d.admin)links.push(['Administración','/admin/'])
 if(d.admin)links.push(['Expedientes digitales','/admin/#expedientes']);for(const [name,url] of links){const a=document.createElement('a');a.href=url;if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}a.dataset.name=name;$('recordLinks').append(a)}
 $('recordExit').onclick=()=>$('exit').click()
 render()
 }}
render()
})()
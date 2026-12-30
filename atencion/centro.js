(()=>{
const $=s=>document.querySelector(s),en=document.documentElement.lang==='en',t=(a,b)=>en?b:a
const main=$('main'),form=$('#request'),school=$('#cct').closest('section'),box=document.createElement('section')
box.className='panel';box.id='solicitud'
box.innerHTML='<div class="eyebrow">AVASA DIGITAL</div><h2>'+t('Nueva solicitud','New request')+'</h2>'
if(form){
 box.append(form)
 const link=document.createElement('a');link.href='/tramites/';link.textContent=t('Ver mis trámites →','My requests →');box.append(link)
 const field=form.elements.detalle,counter=document.createElement('small');field.after(counter)
 counter.style.cssText='display:block;text-align:right;margin:-12px 0 16px'
 const count=()=>counter.textContent=field.value.length+' / 500'
 field.oninput=count;form.addEventListener('reset',()=>queueMicrotask(count));count()
}else{
 box.insertAdjacentHTML('beforeend','<p>'+t('Entra con tu cuenta para describir tu caso y recibir un folio. Podrás consultar la respuesta en Mis trámites.','Sign in to describe your case and receive a reference number. Follow up in My requests.')+'</p><a class="action" href="/digital/?servicio=atencion">'+t('Entrar con AVASA Digital →','Sign in with AVASA Digital →')+'</a><p style="margin-top:22px"><a href="/vacantes/perfil/#registro">'+t('Crear cuenta','Create account')+'</a></p>')
}
const topics=[
 [t('Becas','Scholarships'),t('Registro, pagos y renovaciones','Applications, payments and renewals'),'/digital/becarios/','M2 9l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v8'],
 [t('Empleados','Employees'),t('Nómina, vacaciones y permisos','Payroll, vacations and leave'),'/empleados/','M4 6h16v14H4z M9 6V3h6v3 M4 11q8 5 16 0 M12 12v3'],
 [t('Proveedores','Suppliers'),t('Registro y licitaciones','Registration and tenders'),'/proveedores/','M3 21h18 M5 21V5l9-2v18 M14 8h5v13 M9 9h1 M9 13h1 M9 17h1'],
 [t('Documentos','Documents'),t('Credenciales y sellos digitales','IDs and digital seals'),'/verificar/','M6 3h8l5 5v13H6z M14 3v6h5 M9 15l2 2 5-5']
]
const faq=[
 [t('¿Cómo consulto mi folio?','How do I track a ticket?'),t('Abre Mis trámites con la misma cuenta que usaste para enviar la solicitud. Busca el folio completo para ver el estado y la respuesta.','Open My requests with the same account you used to submit your ticket. Enter the full reference number to see its status and reply.'),'/tramites/',t('Mis trámites','My requests')],
 [t('¿Dónde reviso los pagos de mi beca?','Where can I check my scholarship payments?'),t('Entra al portal de becarios y elige Pagos bimestrales. La sección se habilita al aprobarse tu solicitud.','Open Bimonthly payments in the scholarship portal after your application is approved.'),'/digital/becarios/',t('Portal de becarios','Scholarship portal')],
 [t('¿Cómo solicito una aclaración o renovación?','How can I request a review or renewal?'),t('Inicia sesión y en Nueva solicitud elige Aclaración de beca o Renovación de beca. Evita incluir datos bancarios o contraseñas.','Sign in and choose Aclaración de beca or Renovación de beca. Leave out bank details and passwords.'),'#solicitud',t('Nueva solicitud','New request')],
 [t('¿Cómo encuentro la CCT de mi escuela?','How do I find my school code?'),t('Si tienes la clave de diez caracteres, consúltala en el directorio de AVASA. Para buscar por nombre usa el directorio de la SEP.','Use the ten-character code below or search by name in the national directory.'),'#escuela',t('Buscar escuela','Find a school')],
 [t('¿Qué hago si olvidé mi contraseña?','What if I forgot my password?'),t('Solicita ayuda por teléfono. Nunca compartas contraseñas ni códigos de activación.','Call for assistance. Never share passwords or activation codes.'),'tel:+526563854341','656 385 4341'],
 [t('¿Dónde puedo postularme a una vacante?','How can I apply for a job?'),t('Consulta los puestos disponibles y completa tu perfil en Vacantes.','Browse current roles and complete your profile on Careers.'),'/vacantes/',t('Ver vacantes','Careers')]
]
const icon=path=>'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'
main.innerHTML='<div class="hero"><div class="wrap"><span class="eyebrow">'+t('CENTRO DE ATENCIÓN','HELP CENTER')+'</span><h1>'+t('¿Cómo podemos ayudarte?','How can we help?')+'</h1><form class="find" role="search">'+icon('M19 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0 M16 16l6 6')+'<input type="search" aria-label="'+t('Buscar ayuda','Search help')+'" placeholder="'+t('Busca becas, folios, vacantes…','Search scholarships, tickets, jobs…')+'"><button aria-label="'+t('Buscar','Search')+'">→</button></form><div class="actions"><a href="#solicitud">'+t('Crear solicitud','New request')+' ↘</a><a href="/tramites/">'+t('Consultar folio','Track a ticket')+' ↗</a></div></div></div><div class="wrap"><div class="topics">'+topics.map(([title,desc,url,path])=>'<a class="topic" href="'+url+'">'+icon(path)+'<i aria-hidden="true">↗</i><b>'+title+'</b><span>'+desc+'</span></a>').join('')+'</div><div class="results panel" aria-live="polite" hidden></div><div class="columns"><section><span class="eyebrow">'+t('AYUDA RÁPIDA','QUICK HELP')+'</span><h2>'+t('Preguntas frecuentes','Frequently asked questions')+'</h2>'+faq.map(([q,a,url,label],i)=>'<details id="q'+i+'"><summary>'+q+'</summary><p>'+a+'</p><p><a href="'+url+'">'+label+' →</a></p></details>').join('')+'</section></div></div>'
$('.columns').append(box)
school.className='panel school';school.id='escuela';$('main>.wrap').append(school)
$('#track').textContent=t('Mis trámites','My requests')
if(form){$('.login').href='/tramites/';$('.login').textContent=t('Mi cuenta ↗','My account ↗')}
const input=$('.find input'),results=$('.results')
const norm=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const index=[...topics,...faq.map(([q,a],i)=>[q,a,'#q'+i]),[t('Licitaciones','Tenders'),'proveedores','/licitaciones/'],[t('Proyectos inmobiliarios','Housing projects'),'viviendas casas','/avasaconstructora/desarrollos/'],['AVASA Digital','cuenta acceso login','/digital/?servicio=atencion'],[t('Crear solicitud','New request'),'soporte atención','#solicitud']]
function search(){
 const q=norm(input.value.trim());results.hidden=!q;results.replaceChildren();if(!q)return
 const words=q.split(/\s+/).filter(w=>w.length>2)
 const matches=index.filter(([a,b])=>(words.length?words:[q]).every(w=>norm(a+' '+b).includes(w)))
 if(!matches.length)results.textContent=t('No encontramos coincidencias. Puedes abrir una solicitud o preguntar a AVA.','No matches. Open a ticket or ask AVA.')
 for(const [name,,href] of matches){const link=document.createElement('a');link.href=href;link.textContent=name+' →';if(href.startsWith('#q'))link.onclick=()=>$(href).open=true;results.append(link)}
}
input.oninput=search
$('.find').onsubmit=ev=>{ev.preventDefault();search();if(!results.hidden)results.scrollIntoView({block:'nearest'})}
if(location.hash==='#solicitud'||location.hash==='#escuela')$(location.hash).scrollIntoView()
})()
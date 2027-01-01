(()=>{
if(window.pieAv||top!==self)return
const path=location.pathname.replace(/index\.html$/,''),q=s=>document.querySelector(s)
const sections=[
 ['Grupo AVASA','Group',[['Nosotros','About us','nosotros'],['Empresas','Companies','divisiones'],['Sala de prensa','Press','prensa'],['Fundación AVASA','AVASA Foundation','fundacion']]],
 ['Servicios','Services',[['Proveedores','Suppliers','proveedores'],['Licitaciones','Tenders','licitaciones'],['Centro de atención','Help desk','atencion'],['Mi AVASA','Mi AVASA','mi-avasa']]],
 ['Información','Information',[['Transparencia','Transparency','transparencia'],['Privacidad biométrica','Biometric privacy','privacidad-biometrica'],['Privacidad de becas','Scholarship privacy','fundacion/becas/privacidad'],['Denuncias','Report a concern','denuncias']]]
]
const prefix='/pie-institucional/',defaults=[['Ciudad Juárez, Chihuahua','Ciudad Juárez, Chihuahua','/'],['656 385 4341','656 385 4341','/contacto/'],['Grupo AVASA. Todos los derechos reservados.','Grupo AVASA. All rights reserved.','/']]
for(const [a,b,list] of sections)for(const [es,en,p] of list)defaults.push([es,en,'/'+p+'/'])
defaults.push(['Somos un grupo de Ciudad Juárez dedicado al desarrollo de vivienda y a programas educativos.','We are a Ciudad Juárez group focused on housing development and education programs.','/'])
const fields=pages=>defaults.map(([title,text,url],i)=>pages[prefix+i+'/']||{title,text,url,cta:''})
const host=document.createElement('av-pie'),root=host.attachShadow({mode:'open'})
const node=(tag,txt,parent,href)=>{const el=document.createElement(tag);if(txt)el.textContent=txt;if(href)el.href=href;parent.append(el);return el}
let config={},net={},ready=false
function render(){
 const en=document.documentElement.lang.startsWith('en'),t=(a,b)=>en?b:a,items=fields(config),label=x=>en&&x.text?x.text:x.title
 const foot=document.createElement('footer'),grid=node('div','',foot),brand=node('section','',grid),logo=node('a','GRUPO ',brand,'/')
 node('b','avasa',logo);node('p',label(items[0]),brand)
 const links=node('section','',grid),about=node('section','',grid),contact=node('section','',grid)
 function add(i,parent){
 const x=items[i]
 if(x.title&&/^\/(?:[a-z0-9-]+\/)*$/.test(x.url))return node('a',label(x),parent,x.url)
 }
 node('h2',t('Enlaces','Links'),links)
 for(const i of [4,5,6,7,8,11])add(i,links)
 node('h2',t('¿Qué es Grupo AVASA?','What is Grupo AVASA?'),about)
 const description=node('p',label(items[15])+' ',about)
 add(3,description)
 for(const i of [10,12,13])add(i,about)
 add(14,contact)?.classList.add('report')
 const heading=node('h2',t('Síguenos en','Follow us'),contact)
 const icons={facebook:'M14 22V13H17L18 9H14V7Q14 5 16 5H18V2H14Q10 2 10 7V9H7V13H10V22Z',x:'M3 3H8L21 21H16ZM3 21L10.5 12.5M13.5 10.5L21 3',instagram:'M8 3H16Q21 3 21 8V16Q21 21 16 21H8Q3 21 3 16V8Q3 3 8 3ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12M17 7H17.5',youtube:'M5 5H19Q22 5 22 9V15Q22 19 19 19H5Q2 19 2 15V9Q2 5 5 5ZM10 9L15 12L10 15Z'}
 const social=node('div','',contact)
 for(const [k,n,domain] of [['facebook','Facebook','facebook.com'],['instagram','Instagram','instagram.com'],['linkedin','LinkedIn','linkedin.com'],['youtube','YouTube','youtube.com'],['x','X','x.com'],['tiktok','TikTok','tiktok.com'],['whatsapp','WhatsApp','wa.me']]){
 try{const u=new URL(net[k]);if(u.protocol!=='https:'||u.username||u.password||![domain,...({facebook:['fb.com'],x:['twitter.com'],youtube:['youtu.be'],whatsapp:['whatsapp.com']}[k]||[])].some(d=>u.hostname===d||u.hostname.endsWith('.'+d)))continue
 const link=node('a',n+' ↗',social,u.href);link.target='_blank';link.rel='noopener noreferrer'
 if(icons[k]){
 link.textContent='';link.title=n;link.setAttribute('aria-label',n)
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),shape=document.createElementNS(svg.namespaceURI,'path')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');shape.setAttribute('d',icons[k])
 if(k==='facebook'||k==='youtube')shape.setAttribute('style','fill:currentColor;fill-rule:evenodd;stroke:none')
 svg.append(shape);link.append(svg)
 }}catch{}
 }
 heading.hidden=!social.childElementCount
 const phone=items[1].title,num=phone.replace(/\D/g,'')
 if(num){const call=node('a','☎︎  '+phone,contact,'tel:+'+(num.length===10?'52':'')+num);call.className='call'}
 add(9,contact)
 node('a',t('Escríbenos','Contact us'),contact,'/contacto/')
 if(path==='/digital/app/'){node('a','Privacidad de nómina',about,'/fundacion/becas/privacidad/#nomina');node('a','Todas las plataformas',links,'/digital/aplicaciones/')}
 const base=node('div','',foot);node('span','© '+Math.max(2027,new Date().getFullYear())+' '+label(items[2]),base)
 node('button',t('Volver arriba ↑','Back to top ↑'),base).onclick=()=>window.scrollTo(0,0)
 root.querySelector('footer')?.remove();root.append(foot)
}
function showMessage(){
 const msg=q('#institucional-av'),entry=config[path]
 if(!msg)return
 msg.replaceChildren();msg.hidden=!entry
 if(!entry)return
 if(entry.title)node('strong',entry.title,msg)
 if(entry.text)node('p',entry.text,msg)
 if(entry.cta&&/^\/(?:[a-z0-9-]+\/)*$/.test(entry.url))node('a',entry.cta,msg,entry.url)
}
function update(pages){config=pages||{};render();showMessage()}
function edit(box,draft,catalog){
 box.replaceChildren()
 node('p','Edita cada enlace en español e inglés. Deja el nombre en español vacío para ocultarlo.',box)
 const special=['Ubicación','Teléfono','Derechos reservados'];special[15]='Descripción del grupo'
 fields(draft.pages).forEach((x,i)=>{
 const row=node('details','',box);node('summary',special[i]||defaults[i][0],row)
 const set=()=>{draft.pages[prefix+i+'/']=x}
 for(const key of i===1?['title']:['title','text']){
 const field=node('input','',node('label',key==='text'?'English':special[i]||'Español',row))
 field.maxLength=100;field.value=x[key];field.oninput=()=>{x[key]=field.value.trim();set()}
 }
 if(i>2&&i<15){const select=node('select','',node('label','Destino',row))
 for(const [u,n] of Object.entries(catalog))select.add(new Option(n+' · '+u,u))
 if(![...select.options].some(o=>o.value===x.url))select.add(new Option(x.url,x.url))
 select.value=x.url;select.onchange=()=>{x.url=select.value;set()}}
 })
 node('a','Administrar redes sociales ↗',box,'/admin/#redes')
 node('button','Restablecer pie',box).onclick=()=>{defaults.forEach((_,i)=>delete draft.pages[prefix+i+'/']);edit(box,draft,catalog)}
}
window.pieAv={edit,update};window.dispatchEvent(new Event('pie-disponible'))
function init(){
 const excluded=/^\/(fundacion|becas)(\/|$)|^\/digital\/becarios\/|^\/vacantes\/perfil\//.test(path)
 const theme=()=>{
 if(excluded)return
 if(!q('#av-global-style')){const sheet=node('link','',document.head);sheet.id='av-global-style';sheet.rel='stylesheet';sheet.href='/av/institucional.css'}
 document.body.classList.add('institucional')
 const page=path.split('/')[1]
 document.body.dataset.linea=['universidad','talento','tutores','cursos','comunidad','beneficios','convenios'].includes(page)?'estudios':['empleados','servicios','atencion','seguridad','alianzas','clientes','directorio','organigrama','contacto','vacantes','tramites','asistencia','digital','mi-avasa','firma','citas','expedientes','comunicacion','encuestas'].includes(page)?'equipo':'grupo'
 if(path==='/empleados/')document.body.classList.add('personal-av')
 if(!q('#institucional-av')&&['/empleados/','/empleados/gestion/','/proveedores/','/mi-avasa/','/digital/app/'].includes(path)){
 const msg=node('section','',document.body);msg.id='institucional-av';msg.hidden=true
 const top=q('main');if(top)top.before(msg);showMessage()
 }
 }

 const gate=q(path==='/admin/'?'#work':path==='/empleados/gestion/'?'#inside':path.startsWith('/onexmobile/mionex/')?'#cuenta':path.startsWith('/admin/onex/')?'#panel':path==='/digital/'?'#access':'#no-pie-gate')
 const css=node('link','',root);css.rel='stylesheet';css.href='/av/pie.css?v=cuatro'
 const originals=[...document.querySelectorAll('body > footer, #av-footer, main > footer')].map(el=>[el,el.style.display])
 function sync(){
 const show=!gate||(path==='/digital/'?gate.hidden:!gate.hidden)
 for(const [el,display] of originals){if(show)el.style.setProperty('display','none','important');else el.style.display=display}
 if(!show){host.remove();document.body.classList.remove('institucional');q('#institucional-av')?.remove();return}
 theme()
 if(!host.isConnected)document.body.append(host)
 if(ready)return
 ready=true;render()
 if(path.startsWith('/mi-avasa/')){
 host.className='desk'
 const place=()=>{const rail=!!q('.body6')&&!document.body.classList.contains('collapsed');if(rail!==host.classList.contains('rail'))host.classList.toggle('rail',rail)}
 place();new MutationObserver(place).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})
 }
 if(path.startsWith('/onexmobile/'))host.className='mobile'
 const api='https://qslrledujufeeltimwec.supabase.co/functions/v1/'
 if(!window.avSiteReading)fetch(api+'avasa-sitio',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"op":"read"}',cache:'no-store'}).then(r=>r.json()).then(r=>update(r.contenido.pages)).catch(()=>{})
 const social=q('.av-net')
 if(social){const copy=()=>{for(const a of social.querySelectorAll('a'))net[a.textContent.toLowerCase()]=a.href;render()};copy();new MutationObserver(copy).observe(social,{childList:true,subtree:true})}
 else fetch(api+'avasa-web',{cache:'no-store'}).then(r=>r.json()).then(d=>{net=d.social||{};render()}).catch(()=>{})
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 }
 if(gate)new MutationObserver(sync).observe(gate,{attributes:true,attributeFilter:['hidden']})
 sync()
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()
})()

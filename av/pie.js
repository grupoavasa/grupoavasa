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
const fields=pages=>defaults.map(([title,text,url],i)=>pages[prefix+i+'/']||{title,text,url,cta:''})
const host=document.createElement('av-pie'),root=host.attachShadow({mode:'open'})
const node=(tag,txt,parent,href)=>{const el=document.createElement(tag);if(txt)el.textContent=txt;if(href)el.href=href;parent.append(el);return el}
let config={},net={},ready=false
function render(){
 const en=document.documentElement.lang.startsWith('en'),t=(a,b)=>en?b:a,items=fields(config),label=x=>en&&x.text?x.text:x.title
 const foot=document.createElement('footer'),grid=node('div','',foot),brand=node('section','',grid),logo=node('a','GRUPO ',brand,'/')
 node('b','avasa',logo);node('p',label(items[0]),brand)
 let i=3
 for(const [es,eng,list] of sections){
 const col=node('section','',grid);node('h2',t(es,eng),col)
 for(const entry of list){const x=items[i++];if(x.title&&/^\/(?:[a-z0-9-]+\/)*$/.test(x.url))node('a',label(x),col,x.url)}
 }
 const contact=node('section','',grid);node('h2',t('Contacto','Contact'),contact)
 const phone=items[1].title,num=phone.replace(/\D/g,'')
 if(num)node('a',phone,contact,'tel:+'+(num.length===10?'52':'')+num)
 if(path==='/digital/app/'){node('a','Privacidad de nómina',contact,'/fundacion/becas/privacidad/#nomina');node('a','Todas las plataformas',contact,'/digital/aplicaciones/')}
 node('a',t('Escríbenos','Contact us'),contact,'/contacto/')
 const social=node('div','',contact)
 for(const [k,n,domain] of [['facebook','Facebook','facebook.com'],['instagram','Instagram','instagram.com'],['linkedin','LinkedIn','linkedin.com'],['youtube','YouTube','youtube.com'],['x','X','x.com'],['tiktok','TikTok','tiktok.com'],['whatsapp','WhatsApp','wa.me']]){
 try{const u=new URL(net[k]);if(u.protocol!=='https:'||u.username||u.password||![domain,...({facebook:['fb.com'],x:['twitter.com'],youtube:['youtu.be'],whatsapp:['whatsapp.com']}[k]||[])].some(d=>u.hostname===d||u.hostname.endsWith('.'+d)))continue
 const link=node('a',n+' ↗',social,u.href);link.target='_blank';link.rel='noopener noreferrer'}catch{}
 }
 const base=node('div','',foot);node('span','© '+Math.max(2027,new Date().getFullYear())+' '+label(items[2]),base)
 node('button',t('Volver arriba ↑','Back to top ↑'),base).onclick=()=>window.scrollTo(0,0)
 root.querySelector('footer')?.remove();root.append(foot)
}
function update(pages){config=pages||{};render()}
function edit(box,draft,catalog){
 box.replaceChildren()
 node('p','Edita cada enlace en español e inglés. Deja el nombre en español vacío para ocultarlo.',box)
 const special=['Ubicación','Teléfono','Derechos reservados']
 fields(draft.pages).forEach((x,i)=>{
 const row=node('details','',box);node('summary',special[i]||defaults[i][0],row)
 const set=()=>{draft.pages[prefix+i+'/']=x}
 for(const key of i===1?['title']:['title','text']){
 const field=node('input','',node('label',key==='text'?'English':special[i]||'Español',row))
 field.maxLength=100;field.value=x[key];field.oninput=()=>{x[key]=field.value.trim();set()}
 }
 if(i>2){const select=node('select','',node('label','Destino',row))
 for(const [u,n] of Object.entries(catalog))select.add(new Option(n+' · '+u,u))
 if(![...select.options].some(o=>o.value===x.url))select.add(new Option(x.url,x.url))
 select.value=x.url;select.onchange=()=>{x.url=select.value;set()}}
 })
 node('a','Administrar redes sociales ↗',box,'/admin/#redes')
 node('button','Restablecer pie',box).onclick=()=>{defaults.forEach((_,i)=>delete draft.pages[prefix+i+'/']);edit(box,draft,catalog)}
}
window.pieAv={edit,update};window.dispatchEvent(new Event('pie-disponible'))
function init(){
 const gate=q(path==='/admin/'?'#work':path==='/empleados/gestion/'?'#inside':path.startsWith('/onexmobile/mionex/')?'#cuenta':path.startsWith('/admin/onex/')?'#panel':path==='/digital/'?'#access':'#no-pie-gate')
 const css=node('link','',root);css.rel='stylesheet';css.href='/av/pie.css'
 const originals=[...document.querySelectorAll('body > footer, #av-footer, main > footer')].map(el=>[el,el.style.display])
 function sync(){
 const show=!gate||(path==='/digital/'?gate.hidden:!gate.hidden)
 for(const [el,display] of originals){if(show)el.style.setProperty('display','none','important');else el.style.display=display}
 if(!show){host.remove();return}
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

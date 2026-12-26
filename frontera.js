(()=>{
const header=document.querySelector('.gn')
if(!header)return
for(const title of document.querySelectorAll('.gn summary,.gfgrid strong')){
 if(title.textContent==='Talento'){
 const box=title.tagName==='SUMMARY'?title.nextElementSibling:title.parentElement
 box.innerHTML=(box===title.parentElement?'<strong>Portales</strong>':'')+'<a href="/empleados/">Empleados</a><a href="/admin/">Admin</a><a href="/vacantes/">Vacantes</a>'
 title.textContent='Portales'
 }else if(title.textContent==='Servicios')title.parentElement.querySelectorAll('a[href="/digital/"],a[href="/portal/"],a[href="/empleados/"]').forEach(a=>a.remove())
}
const entry=header.querySelector('.gnlogin')
if(entry){entry.href=location.pathname.startsWith('/vacantes/')?'/digital/?portal=vacantes':'/digital/';entry.textContent='AVASA Digital ↗'}
header.addEventListener('click',e=>{if(e.target.closest('a'))close()})
const menu=header.querySelector('.gnmob'),items=header.querySelectorAll('details')
function close(){items.forEach(x=>x.open=false);menu.setAttribute('aria-expanded','false')}
menu.onclick=()=>{if(menu.getAttribute('aria-expanded')==='true')close();else menu.setAttribute('aria-expanded','true')}
items.forEach(x=>x.ontoggle=()=>{if(x.open)items.forEach(y=>{if(y!==x)y.open=false})})
document.addEventListener('click',e=>{if(!header.contains(e.target))close()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const focus=header.querySelector('details[open] summary');close();(menu.offsetWidth?menu:focus)?.focus()}})
header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))close()})
const buttons=document.querySelectorAll('[data-division]')
buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach((x,k)=>x.setAttribute('aria-pressed',String(i===k)));document.querySelectorAll('.divisioncopy').forEach((x,k)=>x.hidden=i!==k)})
if(location.hash==='#constructora')buttons[1]?.click()
})();

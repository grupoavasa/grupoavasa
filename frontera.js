(()=>{
const header=document.querySelector('.gn')
if(!header)return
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
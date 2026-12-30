(()=>{
const by=id=>document.getElementById(id)
const make=(el,tag,text,href)=>{const t=document.createElement(tag);t.textContent=text;if(href)t.href='/onexmobile/'+href;el.append(t);return t}
const sim=by('sim11')
if(sim){
sim.onchange=()=>{
const out=by('simAnswer11'),i=sim.selectedIndex
out.replaceChildren()
make(out,'small','TU OPCIÓN')
make(out,'h2',['Revisa el modelo','eSIM','SIM física'][i])
make(out,'p',['Confirma con el fabricante si tu modelo admite eSIM antes de elegirla.','El perfil digital permite usar la línea sin insertar una tarjeta.','Necesitas una ranura para tarjeta SIM. El envío de referencia es de $130 y en la prueba cuesta $0.'][i])
make(out,'a','Elegir línea →','linea-nueva/')}
sim.onchange()}
const compare=by('compare11'),estimate=by('estimate11')
if(!compare&&!estimate)return
let plans=[],status='Consultando catálogo…'
function offer(out,p){
make(out,'h2',p.nombre)
make(out,'p',p.gb+' GB · '+p.dias+' días')
make(out,'p','$'+p.precio+' MXN de referencia'+(p.gb>0?' · $'+(p.precio/p.gb).toFixed(2)+' por GB':''))
make(out,'a','Probar por $0 →','mionex/recargas/?plan='+encodeURIComponent(p.id))}
function calc(){
let total=0
by('ranges11').querySelectorAll('input').forEach((x,i)=>{x.previousElementSibling.value=x.value+' min';total+=x.value*[600,60,150][i]/2000})
estimate.replaceChildren()
make(estimate,'small','CONSUMO MENSUAL ESTIMADO')
make(estimate,'strong',(Math.ceil(total*10)/10)+' GB')
const best=plans.find(x=>x.gb>=total&&x.dias>=30)
if(best)offer(estimate,best)
else {make(estimate,'p',status||'Ningún paquete individual cubre esta estimación durante 30 días.');make(estimate,'a','Ver paquetes →','paquetes/')}}
if(estimate){by('ranges11').oninput=calc;calc()}
fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/onex-catalogo',{cache:'no-store'}).then(r=>r.json()).then(d=>{
plans=d.items.sort((a,b)=>a.precio-b.precio)
if(!plans.length)throw Error()
status=''
if(estimate)return calc()
compare.replaceChildren()
for(let i=0;i<Math.min(plans.length,2);i++){
const card=make(compare,'article',''),sel=make(card,'select',''),out=make(card,'div','')
sel.setAttribute('aria-label','Paquete '+(i+1))
plans.forEach((p,j)=>sel.add(new Option(p.nombre+' · '+p.gb+' GB',j)))
sel.selectedIndex=i
sel.onchange=()=>{out.replaceChildren();offer(out,plans[sel.selectedIndex])}
sel.onchange()
}
}).catch(()=>{status='Catálogo no disponible. Intenta de nuevo más tarde.';if(compare)compare.textContent=status;else calc()})
})()
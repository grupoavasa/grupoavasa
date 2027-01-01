
(()=>{const el=id=>document.getElementById('aj'+id),form=el('Form');
async function run(p){
el('Status').textContent='Consultando…'
try{
const token=sessionStorage.getItem('avasa.portal.v1')
if(!token)throw Error('Inicia sesión como administrador.')
const r=await fetch('https://qslrledujufeeltimwec.supabase.co/rest/v1/rpc/aj_panel',{method:'POST',headers:{apikey:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFzbHJsZWR1anVmZWVsdGltd2VjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxNjg3NzAsImV4cCI6MjExMzc0NDc3MH0.5b44wqfKeTmJa1srBTsppEpjWjfmdtOyj-Xyezbfi1Q',Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({p})})
if(!r.ok)throw Error('No se confirmó la operación. Verifica sesión, fecha e historial.')
const rows=await r.json();el('List').replaceChildren()
for(const a of rows){let div=document.createElement('p');div.textContent=[a.cancelado?'Cancelado':a.activa?'Activo':Date.parse(a.inicio)>Date.now()?'Programado':'Finalizado',new Date(a.inicio).toLocaleString(),a.tipo,a.zona,a.mensaje].join(' · ')
if(!a.cancelado&&(a.activa||Date.parse(a.inicio)>Date.now())){let b=document.createElement('button');b.textContent='Cancelar';b.onclick=()=>confirm('¿Cancelar este aviso?')&&run({op:'cancelar',id:a.id});div.append(b)}
el('List').append(div)}
if(p.op==='crear')form.reset()
el('Status').textContent='Historial actualizado · '+rows.length+' avisos'
}catch(e){el('Status').textContent=e.message}}
el('Close').onclick=()=>el('Dialog').close();el('Open').onclick=()=>{el('Dialog').showModal();run({op:'lista'})}
el('Refresh').onclick=()=>run({op:'lista'})
form.tipo.onchange=()=>{form.fecha.value='';form.fecha.disabled=form.tipo.value!=='Simulacro'}
form.onsubmit=async e=>{e.preventDefault();let p=Object.fromEntries(new FormData(form));if(p.fecha&&Date.parse(p.fecha)<=Date.now())return alert('Elige una hora futura.');p.fecha=p.fecha?new Date(p.fecha).toISOString():null
if(confirm([p.tipo,'Nivel '+p.nivel,p.zona,p.mensaje,p.fecha?new Date(p.fecha).toLocaleString():'Ahora'].join('\n'))&&prompt('Escribe EMITIR para confirmar la difusión pública')==='EMITIR'){let b=form.querySelector('button');b.disabled=true;await run({...p,op:'crear',confirmar:'EMITIR'});b.disabled=false}}
})()
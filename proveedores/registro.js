(()=>{async function rpc(fn,b,token){const headers={'Content-Type':'application/json',apikey:'sb_publishable_uUTnClUbPVYk63IUDdhSdw_CntAtszW'};if(token)headers.Authorization='Bearer '+token
const r=await fetch('https://qslrledujufeeltimwec.supabase.co/rest/v1/rpc/'+fn,{method:'POST',headers,body:JSON.stringify({b}),cache:'no-store'});const j=await r.json();if(!r.ok)throw Error(j.code);return j}
const $=s=>document.querySelector(s),form=$('form'),out=$('output'),btn=$('.submit')
let en=false
const labels=['#services','#bids','#lang','#tag','#title','#intro','#cap','#heading',...Array.from(form.querySelectorAll('label span')),'.submit','#print','#help'].map(x=>typeof x==='string'?$(x):x)
const es=labels.map(x=>x.textContent),eng=['Services','Tenders','ES','Procurement','Suppliers','Tell us what your company offers. If your proposal matches a project, we will contact you by email.','Illustration','Introduce your company','Legal business name','Industry','City','Contact email','Products or services','I authorize Grupo AVASA to use this information to evaluate my proposal and contact me.','Submit proposal →','Print reference','Support']
$('#lang').onclick=()=>{en=!en;document.documentElement.lang=en?'en':'es-MX';labels.forEach((x,i)=>x.textContent=(en?eng:es)[i]);form.elements.giro.placeholder=en?'E.g. Flooring':'Ej. Acabados';$('textarea').placeholder=en?'Describe your offer and service area. Omit banking details.':'Describe tu oferta y zona de cobertura. Omite datos bancarios.'}
$('#mode').onclick=()=>document.body.classList.toggle('night')
$('#print').onclick=()=>window.print()
form.onsubmit=async ev=>{ev.preventDefault();if(btn.disabled)return;btn.disabled=true;out.textContent=en?'Sending…':'Enviando…'
try{const id=await rpc('av_proveedor_alta',Object.fromEntries(new FormData(form)));if(!id)throw Error();form.reset();form.hidden=true;$('#heading').textContent=en?'Proposal received':'Propuesta recibida';out.textContent=(en?'Keep this reference for follow-up. ':'Guarda tu folio para dar seguimiento. ')+id;$('aside').hidden=false;$('#lang').hidden=true}
catch(err){out.textContent=err.message==='P0001'?(en?'Wait ten minutes between submissions.':'Espera diez minutos entre envíos con el mismo correo.'):(en?'Check your details and connection, then retry.':'Revisa los datos y tu conexión e inténtalo de nuevo.');btn.disabled=false}}
})()
;(()=>{if(top!==self||document.querySelector('script[src="/av/pie.js"]'))return;const s=document.createElement('script');s.src='/av/pie.js';document.head.append(s)})();

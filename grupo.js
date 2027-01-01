'use strict';
(()=>{
const labels={facebook:'Facebook',instagram:'Instagram',linkedin:'LinkedIn',youtube:'YouTube',x:'X',tiktok:'TikTok',whatsapp:'WhatsApp'};
const hosts={facebook:['facebook.com','fb.com'],instagram:['instagram.com'],linkedin:['linkedin.com'],youtube:['youtube.com','youtu.be'],x:['x.com','twitter.com'],tiktok:['tiktok.com'],whatsapp:['wa.me','whatsapp.com']};
function valid(s,domains){
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&(!domains||domains.some(d=>u.hostname===d||u.hostname.endsWith('.'+d)))}catch{return false}
}
window.avNetworks={labels,hosts,valid};
const el=(t,s,c)=>{const a=document.createElement(t);a.textContent=s;if(c)a.className=c;return a};
function link(t,url){const a=el('a',t);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
const box=document.getElementById('publicFeed'),social=document.querySelector('.av-net');
if(!social&&!box)return;
async function init(){
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-web',{cache:'no-store'});if(!r.ok)throw Error();const data=await r.json();
 if(social){for(const [id,label] of Object.entries(labels)){const url=data.social?.[id];if(valid(url,hosts[id])){social.querySelector('div').append(link(label,url));social.hidden=false}}}
 if(document.getElementById('latestPress')){
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Ciudad_Juarez'}).format(new Date())
 const jobs=(data.jobs||[]).filter(x=>!x.until||x.until>=today)
 const press=[...(data.press||[])].sort((a,b)=>b.date.localeCompare(a.date))
 document.getElementById('latestPress').textContent=press[0]?.title||'Aún no hay comunicados'
 document.getElementById('latestJobs').textContent=jobs.length?jobs.length+(jobs.length===1?' vacante abierta':' vacantes abiertas')+' →':'Sin vacantes abiertas · Enviar CV →'
 if(!jobs.length)document.getElementById('latestJobs').parentElement.href='/vacantes/postular/'
 }
 if(!box)return;
 const jobs=box.dataset.kind==='jobs',items=(data[box.dataset.kind]||[]).filter(x=>!jobs||!x.until||x.until>=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Ciudad_Juarez'}).format(new Date())).sort((a,b)=>b.date.localeCompare(a.date));
 const search=document.querySelector('#search'),filter=document.querySelector('#company');
 if(!items.length){document.querySelector('.av-filter').hidden=true;box.replaceChildren();const empty=el('div','','av-empty');empty.append(el('h2',jobs?'No hay vacantes abiertas por ahora':'Aún no hay comunicados publicados'),el('p',jobs?'Las próximas vacantes incluirán la empresa, el lugar de trabajo y los pasos para postularte.':'Aquí podrás consultar los anuncios y las actualizaciones de las empresas del grupo.'));const a=el('a','Conoce las divisiones de Grupo AVASA');a.href='/divisiones/';empty.append(a);box.append(empty);return}
 for(const name of new Set(items.map(x=>x.company)))filter.add(new Option(name,name));
 const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 function render(){
  box.replaceChildren();const q=normal(search.value.trim());
  for(const x of items){
   if(filter.value&&filter.value!==x.company||!normal([x.title,x.body,x.company,x.place,x.department].join(' ')).includes(q))continue;
   const card=el('article','','av-post');card.id=x.id;const time=el('time',new Date(x.date+'T12:00').toLocaleDateString('es-MX',{dateStyle:'long'}));time.dateTime=x.date;
   card.append(time,el('h2',x.title),el('div',[x.company,x.department,x.place].filter(Boolean).join(' · '),'av-byline'),el('p',x.body));
   if(jobs&&x.until)card.append(el('p','Postulaciones hasta el '+new Date(x.until+'T12:00').toLocaleDateString('es-MX',{dateStyle:'long'})));
   if(valid(x.url)){const a=link(jobs?'Postularme':'Más información',x.url);a.className='action';card.append(a)}
   box.append(card)
  }
  if(!box.children.length)box.append(el('p','No encontramos resultados. Cambia la búsqueda o la empresa.'))
 }
 search.oninput=filter.onchange=render;render()
}
init().catch(()=>{if(box)box.textContent='No se pudo cargar el listado. Actualiza la página para volver a intentarlo.'})
})();

;if(location.pathname.startsWith('/alexisoto/')){const s=document.createElement('script');s.src='/av/sitio.js?v=3';document.head.append(s)}

;(()=>{if(top!==self||document.querySelector('script[src="/av/pie.js"]'))return;const s=document.createElement('script');s.src='/av/pie.js';document.head.append(s)})();

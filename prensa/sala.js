(()=>{
const $=id=>document.getElementById(id),base='https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-',el=(tag,t)=>{const x=document.createElement(tag);x.textContent=t;return x}
let all=[],current,pos=0,size=18
const href=x=>'#'+encodeURIComponent(x.id),date=x=>new Date(x.date+'T12:00:00').toLocaleDateString('es-MX',{dateStyle:'long'}),norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function tick(n){if(!all.length)return;pos=(n+all.length)%all.length;$('latest').href=href(all[pos]);$('latest').textContent=all[pos].title}
$('prev').onclick=()=>tick(pos-1);$('next').onclick=()=>tick(pos+1)
function archive(){
 const a=$('archive');a.replaceChildren()
 for(const x of all){
 if($('company').value&&x.company!==$('company').value||!norm([x.title,x.company,x.body].join(' ')).includes(norm($('search').value)))continue
 const l=el('a',x.title);l.href=href(x);l.append(el('small',date(x)));a.append(l)
 }
 if(!a.children.length)a.textContent='No se encontraron publicaciones.'
}
function render(){
 const box=$('story'),x=all.find(t=>href(t)===location.hash)||all[0];current=x
 if(!x){box.textContent='Todavía no hay comunicados publicados.';return}
 document.title=x.title+' | Grupo AVASA'
 const body=String(x.body||'').trim().split(/\n\s*\n/),meta=el('p',(x.company||'Grupo AVASA')+'  |  '+date(x)+'  |  Comunicado')
 meta.className='meta';box.replaceChildren(el('h1',x.title))
 if(body.length>1&&body[0].length<450){const lead=el('p',body.shift());lead.className='lead';box.append(lead)}
 box.append(meta)
 const link=String(x.url||'')
 if(/^https:\/\//i.test(link)&&/\.(jpg|jpeg|png|webp)(\?|$)/i.test(link)){
 const fig=el('figure',''),img=el('img','');img.alt=x.title;img.referrerPolicy='no-referrer';img.onerror=()=>fig.remove();img.src=link;fig.append(img,el('figcaption',x.title));box.append(fig)
 }
 const copy=el('div',body.join('\n\n'));copy.className='copy';box.append(copy)
 if(/^https:\/\//i.test(link)){const l=el('a','Consultar recurso original ↗');l.href=link;l.rel='noopener noreferrer';l.target='_blank';box.append(l)}
 const u=location.origin+location.pathname+href(x)
 $('actions').hidden=false;$('actions').style.display='flex'
 $('x').href='https://twitter.com/intent/tweet?url='+encodeURIComponent(u)+'&text='+encodeURIComponent(x.title)
 $('fb').href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(u)
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(u);$('notice').textContent='Enlace copiado.'}catch{$('notice').textContent=u}}
 $('vote').textContent=$('notice').textContent=''
}
$('search').oninput=$('company').onchange=archive
for(const id of ['plus','minus'])$(id).onclick=()=>{size=Math.min(26,Math.max(15,size+(id==='plus'?2:-2)));document.documentElement.style.setProperty('--size',size+'px')}
$('print').onclick=()=>window.print()
for(const b of document.querySelectorAll('[data-vote]'))b.onclick=async()=>{
 if(!current)return
 const key=sessionStorage.getItem('avasa.portal.v1')||sessionStorage.getItem('avasa.candidato.v1')
 if(!key){const a=el('a','Inicia sesión en AVASA para responder');a.href='/digital/?vista=login';$('vote').replaceChildren(a);return}
 try{const r=await fetch(base+'hub',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({op:'request',kind:'encuesta',title:current.title,detail:b.dataset.vote+' · '+current.id})});if(!r.ok)throw Error();$('vote').textContent='Gracias por tu opinión.'}catch{$('vote').textContent='No se pudo registrar. Revisa tu sesión.'}
}
onhashchange=()=>{if(location.hash!=='#archivo'){render();window.scrollTo(0,0)}}
fetch(base+'web',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{
 all=(d.press||[]).sort((a,b)=>b.date.localeCompare(a.date))
 for(const c of new Set(all.map(x=>x.company)))$('company').add(new Option(c,c))
 tick(0);archive();render()
}).catch(()=>{$('story').textContent='No fue posible cargar los comunicados. Actualiza la página.'})
})()
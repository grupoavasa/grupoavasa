(()=>{
const $=id=>document.getElementById(id),base='https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-',el=(tag,t)=>{const x=document.createElement(tag);x.textContent=t;return x}
let all=[],current,pos=0,size=18
const href=x=>'/prensa/comunicado/?id='+encodeURIComponent(x.id),date=x=>new Date(x.date+'T12:00:00').toLocaleDateString('es-MX',{dateStyle:'long'}),norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function archive(){
 const a=$('archive');a.replaceChildren()
 for(const x of all){
 if($('company').value&&x.company!==$('company').value||!norm([x.title,x.company,x.body].join(' ')).includes(norm($('search').value)))continue
 const l=el('a',''),block=el('div',''),body=String(x.body||'').trim().split(/\n/)[0]
 l.href=href(x)
 block.append(el('h2',x.title),el('p',body.length>190?body.slice(0,187)+'…':body),el('b','Leer comunicado →'))
 l.append(el('small',date(x)+'\n'+(x.company||'Grupo AVASA')),block);a.append(l)
 }
 if(!a.children.length)a.textContent='No se encontraron publicaciones.'
}
$('search').oninput=$('company').onchange=archive
function legacy(){if(/^#[\w-]+$/.test(location.hash)&&!['#inicio','#archivo'].includes(location.hash))location.replace(href({id:location.hash.slice(1)}))}
legacy();window.addEventListener('hashchange',legacy)
fetch(base+'web',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{
 all=(d.press||[]).sort((a,b)=>b.date.localeCompare(a.date))
 for(const c of new Set(all.map(x=>x.company)))$('company').add(new Option(c,c))
 archive()
}).catch(()=>{$('archive').textContent='No fue posible cargar los comunicados. Actualiza la página.'})
})()
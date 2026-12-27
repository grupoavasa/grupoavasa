(()=>{
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const api=async(data,key)=>{
 const headers={'Content-Type':'application/json'}
 if(key){const t=sessionStorage.getItem(key);if(!t)throw Error('Inicia sesión.');headers.Authorization='Bearer '+t}
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-gestion',{method:'POST',headers,body:JSON.stringify(data),cache:'no-store'})
 const j=await r.json()
 if(!r.ok)throw Error(j.error||'Revisa tu sesión.')
 return j
}
const money=n=>n.toLocaleString('es-MX',{style:'currency',currency:'MXN'})
const print=(title,html)=>{
 const doc=document.createElement('dialog')
 doc.className='avx'
 doc.innerHTML='<button>Imprimir o guardar PDF</button><button>Cerrar</button><div class="avprint"><table class="dgpage" role="presentation"><thead><tr><td><img src="/admin/marca.jpg" alt="Grupo AVASA · Dirección General" width="1250" height="276"></td></tr></thead><tbody><tr><td><small>GRUPO AVASA · '+new Date().toLocaleDateString('es-MX')+'</small><h2>'+esc(title)+'</h2>'+html+'</td></tr></tbody><tfoot><tr><td>grupoavasa.mx &nbsp; | &nbsp; 656 385 4341</td></tr></tfoot></table></div>'
 document.body.append(doc);doc.showModal()
 doc.querySelector('button').onclick=async()=>{try{await doc.querySelector('img').decode()}catch{alert('No se pudo cargar el membrete de Dirección General. Intenta de nuevo.');return}if(!doc.open)return;const paper=doc.querySelector('.avprint').cloneNode(true);paper.className='avpaper';doc.close();document.body.append(paper);document.body.classList.add('avprinting');try{window.print()}finally{document.body.classList.remove('avprinting');paper.remove()}}
 doc.querySelectorAll('button')[1].onclick=()=>doc.close();doc.onclose=()=>doc.remove()
}
window.AVX={esc,api,money,print}
if('serviceWorker' in navigator)navigator.serviceWorker.register('/av-sw.js').catch(()=>{})
window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();const button=document.createElement('button');button.className='avinstall';button.textContent='Instalar AVASA Digital'
 button.onclick=async()=>{await e.prompt();button.remove()}
 document.body.append(button)
})
})()

(()=>{
const get=k=>document.getElementById('ga-'+k),form=get('filter'),u=form.elements,box=get('options'),key='avasa.favoritos.v1'
const model=['Alba','Solana','Cénit','Duna','Sierra','Cumbre'].map((name,i)=>{
 const casa=i<3,m2=[110,140,175,58,84,112][i],beds=[2,3,4,1,2,3][i],price=m2*(casa?23000:55000)
 return {name,m2,beds,price,type:casa?'Casa':'Departamento',group:casa?'AURORA Residencial':'Torre Ámbar 14',url:(casa?'/aurora-residencial/':'/torre-ambar-14/')+'?modelo='+encodeURIComponent(name)+'#comparar'}
})
let saved=new Set(),only=false
try{const list=JSON.parse(localStorage.getItem(key)||'[]');saved=new Set(model.filter(x=>list.includes(x.name)).map(x=>x.name))}catch{}
const select=()=>model.filter(x=>(!only||saved.has(x.name))&&(!u.tipo.value||x.type===u.tipo.value)&&x.beds>=Number(u.rec.value)&&(!u.tope.value||x.price<=Number(u.tope.value))).sort((a,b)=>(u.orden.value==='espacio'?b.m2-a.m2:u.orden.value==='recamaras'?b.beds-a.beds:0)||a.price-b.price)
const price=n=>'$'+n.toLocaleString('es-MX')
const specs=x=>x.beds+' recámara'+(x.beds===1?'':'s')+' · '+x.m2+' m² '+(x.type==='Casa'?'construidos':'interiores')
function render(){
 const rows=select()
 get('count').textContent=rows.length+(rows.length===1?' modelo':' modelos')+(only?' en favoritos':'')
 get('saved').textContent=only?'Ver todos los modelos':'♡ Favoritos ('+saved.size+')'
 get('saved').setAttribute('aria-pressed',String(only))
 get('print').disabled=!rows.length
 box.innerHTML=rows.map(x=>'<article><div class="ga-line"><small>'+x.group+'</small><button type="button" data-save="'+x.name+'" aria-label="Favorito '+x.name+'" aria-pressed="'+saved.has(x.name)+'">'+(saved.has(x.name)?'♥':'♡')+'</button></div><h3>'+x.name+'</h3><div>'+specs(x)+'</div><b>'+price(x.price)+' MXN</b><a href="'+x.url+'">Simular y ver distribución →</a></article>').join('')||'<p>'+(only&&!saved.size?'Usa el corazón junto al nombre del proyecto para guardar un modelo.':'Ningún modelo coincide. Prueba con menos filtros.')+'</p>'
}
box.onclick=e=>{
 const n=e.target.dataset.save;if(!n)return
 if(saved.has(n))saved.delete(n);else saved.add(n)
 try{localStorage.setItem(key,JSON.stringify([...saved]));get('notice').textContent=n+(saved.has(n)?' guardado en este dispositivo.':' eliminado de favoritos.')}catch{get('notice').textContent='Tus cambios solo se conservarán mientras esta página esté abierta.'}
 render();(box.querySelector('[data-save="'+n+'"]')||get('saved')).focus({preventScroll:true})
}
get('saved').onclick=()=>{only=!only;if(!only)form.reset();render()}
form.onsubmit=e=>e.preventDefault();form.oninput=render
form.onreset=()=>{only=false;get('notice').textContent='';queueMicrotask(render)}
get('print').onclick=()=>AVX.print('Mi selección de vivienda',select().map(x=>'<h3>'+x.group+' · '+x.name+'</h3><p>'+specs(x)+' · '+price(x.price)+' MXN</p>').join('')+'<p>Anteproyectos con precios ilustrativos. Sin preventas ni apartados. No incluye escrituración, financiamiento ni mantenimiento.</p><p>grupoavasa.mx · 656 385 4341</p>')
render()
})()
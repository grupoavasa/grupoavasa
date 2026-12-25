(async()=>{
const boxes=document.querySelectorAll('[data-area]');
try{
const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-web',{cache:'no-store'});if(!r.ok)throw Error();let data=await r.json();
for(let box of boxes){
const list=data.pdfs.filter(x=>x.area===box.dataset.area&&(!box.hasAttribute('data-extra')||x.date)&&(/^\/(publicaciones|avasaconstructora\/pdf)\/[\w/-]+\.pdf$/.test(x.url)||/^https:\/\/qslrledujufeeltimwec\.supabase\.co\/storage\/v1\/object\/public\/avasa-publicaciones\/(grupo|desarrollos)\/[a-f0-9]{64}\.pdf$/.test(x.url))).reverse();
box.replaceChildren();if(!list.length){if(box.hasAttribute('data-extra'))box.closest('section').hidden=true;else box.textContent='Aún no hay publicaciones en esta sección.';continue}
box.closest('section').hidden=false;
for(let x of list){let row=document.createElement('div'),p=document.createElement('p');row.className='item';p.textContent=x.title+(x.date?' · '+x.date:'');row.append(p);for(let t of ['Ver PDF','Descargar PDF']){let a=document.createElement('a');a.textContent=t;a.href=x.url;if(t.startsWith('Descargar')){a.download='';if(a.origin!==location.origin)a.search='?download=1'};row.append(a,document.createTextNode('   '))}box.append(row,document.createElement('hr'))}
}
}catch{for(let b of boxes){b.closest('section').hidden=false;b.textContent='No fue posible consultar las publicaciones. Actualiza la página.'}}
})();

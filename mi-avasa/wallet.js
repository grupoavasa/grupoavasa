(()=>{const page=document.body.dataset.page,admin='admin/servicios',home='mi-avasa',pub=['directorio','organigrama','emergencias'],priv=['compras','patrimonio','presupuesto','auditoria'],token=()=>sessionStorage.getItem('avasa.portal.v1')||sessionStorage.getItem('avasa.candidato.v1'),session=token(),login='/digital/?vista=login&volver='+encodeURIComponent(page),base='https://qslrledujufeeltimwec.supabase.co',app=document.querySelector('main'),e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),date=s=>new Date(s).toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'}),link=(p,n)=>'<a class="tile" href="'+e(p.startsWith('/')?p:'/'+p+'/')+'">'+e(n||names[p])+' <span>↗</span></a>',grid=s=>'<section>'+s+'</section>',links=a=>grid(a.map(p=>Array.isArray(p)?link(...p):link(p)).join(''))
async function api(tipo,op='lista',data={},files=false){
if(token()!==session)throw Error('La sesión cambió. Recarga la página.')
const h={'Content-Type':'application/json'}
if(session)h.Authorization='Bearer '+session
if(!files||files==='mi')h.apikey='sb_publishable_uUTnClUbPVYk63IUDdhSdw_CntAtszW'
const res=await fetch(base+(files==='mi'?'/rest/v1/rpc/av6_mi':files?'/functions/v1/'+files:'/rest/v1/rpc/av4_centro'),{method:'POST',headers:h,cache:'no-store',body:JSON.stringify(files&&files!=='mi'?{op,...data}:{b:{...data,tipo,op}})})
if(!res.ok)throw Error([401,403].includes(res.status)?'Revisa tu sesión y los permisos de tu cuenta.':'No se pudo completar la operación. Revisa los datos y si ya existe el registro.')
if(token()!==session)throw Error('La sesión cambió.')
return res.json()}

const mi=(op,data={})=>api('',op,data,'mi')
let serial=0
window.avPass=async()=>{
const zone=document.querySelector('#passes');if(!zone)return
const view=zone.querySelector('output'),button=zone.querySelector('[data-lock]'),all=zone.querySelectorAll('.pass3')
let locked=true
const state=b=>{locked=b;button.textContent=b?'Desbloquear pases QR':'Bloquear pases QR';zone.querySelectorAll('[data-code]').forEach(x=>x.disabled=b);view.textContent=b?'Pases temporales bloqueados.':''}
try{state((await mi('leer')).bloqueado)}catch{state(true);view.textContent='No se pudo consultar Wallet.'}
zone.onclick=async ev=>{
const el=ev.target
try{
if(el===button){if(!confirm('¿Cambiar el bloqueo de todos tus pases QR temporales? Las credenciales originales conservan su vigencia.'))return;serial++;state((await mi('bloqueo',{valor:!locked})).bloqueado)}
if(el.hasAttribute('data-hide'))zone.classList.toggle('masked')
if(el.dataset.move)zone.querySelector('.deck').scrollBy({left:+el.dataset.move*(all[0].offsetWidth+18),behavior:'smooth'})
if(el.dataset.code&&!locked){
const n=++serial,r=await mi('emitir',{clase:el.dataset.code})
if(n!==serial)return
if(!r.pase||r.bloqueado)return state(true)
const q=AVDoc.qr(0,'M');q.addData('https://grupoavasa.mx/mi-avasa/pase/#'+r.pase);q.make()
view.innerHTML=q.createImgTag(4,4,'Verificar pase')+'<p>Válido hasta '+e(date(r.vence))+' · '+new Date(r.vence).toLocaleTimeString()+'</p>'
setTimeout(()=>{if(n===serial)view.textContent='Pase vencido. Genera otro para continuar.'},Math.max(0,Math.min(60000,Date.parse(r.vence)-Date.now())))}
}catch{view.textContent='No fue posible actualizar el pase.'}}
}
if(page==='pase')mi('ver',{pase:location.hash.slice(1)}).then(x=>{app.textContent=x.valido?'Pase vigente · '+x.tipo+' · '+new Date(x.vence).toLocaleTimeString():'Pase vencido o no válido';if(x.valido)setTimeout(()=>app.textContent='Vuelve a verificar el pase.',Math.min(60000,Math.max(0,Date.parse(x.vence)-Date.now()))) }).catch(()=>app.textContent='No se pudo verificar el pase.')
})()
;(()=>{if(top!==self||document.querySelector('script[src="/av/pie.js"]'))return;const s=document.createElement('script');s.src='/av/pie.js';document.head.append(s)})();

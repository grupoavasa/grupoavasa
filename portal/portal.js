'use strict';
(()=>{
if(self!==top)return;
const $=id=>document.getElementById(id),el=(tag,t='')=>{const x=document.createElement(tag);x.textContent=t;return x};
const roles=['Empleado','Recursos Humanos','Tecnología','Comunicación','Dirección'];
const sessionName='avasa.portal.v1';let session=sessionStorage.getItem(sessionName)||'',state,busy=false;
const show=(t,style='')=>{$('msg').textContent=t;$('msg').className=t?'notice '+style:''};
function leave(){sessionStorage.removeItem('avasa.candidato.v1');sessionStorage.removeItem('avasa.admin');sessionStorage.removeItem(sessionName);session='';state=null;$('inside').hidden=true;$('out').hidden=true;$('access').hidden=false;for(const id of ['people','tickets','inviteInfo','companies','identity'])$(id).replaceChildren();for(const f of document.forms)f.reset();$('find').value='';$('inviteInfo').hidden=true}
async function call(op,body={}){
 const headers={'Content-Type':'application/json'};if(session)headers.Authorization='Bearer '+session;
 const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/portal-avasa',{method:'POST',headers,credentials:'omit',redirect:'error',cache:'no-store',body:JSON.stringify({...body,op}),signal:AbortSignal.timeout(25000)});
 const res=await r.json();if(!r.ok){if(r.status===401&&session){leave();throw Error('La sesión terminó. Inicia sesión de nuevo.')}throw Error(res.error||'No tienes permiso para realizar esta acción.')}return res
}
function run(fn){return async e=>{e.preventDefault();if(busy)return;busy=true;const button=e.submitter||e.currentTarget;button.disabled=true;show('Procesando…');try{await fn();if($('msg').textContent==='Procesando…')show('')}catch(err){show(err instanceof TypeError?'No se pudo conectar con el portal. Intenta de nuevo.':err.message,'error')}finally{busy=false;button.disabled=false}}}
const formData=f=>Object.fromEntries(new FormData(f));
const company=id=>state.empresas.find(x=>x.id===id)?.nombre||'';
const owner=()=>state?.me.rol==='Administrador';
function tabs(){
 const ids=['solicitudes','cuenta',...(owner()?['cuentas','empresas']:[])],active=ids.includes(location.hash.slice(1))?location.hash.slice(1):owner()&&location.pathname.startsWith('/admin/')?'cuentas':'solicitudes';
 for(const a of document.querySelectorAll('.tabs a')){const id=a.hash.slice(1);a.hidden=!ids.includes(id);$(id).hidden=id!==active;if(id===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
}
window.onhashchange=tabs;
function choices(sel,items,val){
 sel.replaceChildren();for(const x of items)sel.add(typeof x==='string'?new Option(x,x):new Option(x.nombre,x.id));if(val)sel.value=val
}
function field(f,label,key,items,val){let l=el('label',label),s=el('select');s.name=key;choices(s,items,val);l.append(s);f.append(l)}
function code(t){$('inviteInfo').hidden=false;$('inviteInfo').textContent='Entrega este código al empleado por un canal privado. Vence en siete días y se usa una sola vez. '+t;$('inviteInfo').scrollIntoView({block:'center'})}
function people(){
 const box=$('people');box.replaceChildren();if(!owner())return;
 for(const u of state.personal){
  if(!(u.nombre+' '+u.usuario).toLowerCase().includes($('find').value.trim().toLowerCase()))continue;
  let d=el('details');d.className='item';d.append(el('summary',u.nombre+' · '+u.rol+' · '+(!u.activo?'Suspendido':u.registrado?'Activo':'Por activar')),el('p',u.usuario+' · '+company(u.empresa)));box.append(d);
  if(u.rol==='Administrador')continue;
  let f=el('form');field(f,'Empresa','empresa',state.empresas,u.empresa);field(f,'Rol','rol',roles,u.rol);field(f,'Acceso','acceso',['Activo','Suspendido'],u.activo?'Activo':'Suspendido');f.append(el('button','Guardar cambios'));d.append(f);
  f.onsubmit=run(async()=>{const a=formData(f);await call('update',{...a,id:u.id,activo:a.acceso==='Activo'});await refresh();show('Permisos actualizados.')});
  if(!u.registrado&&u.activo){const b=el('button','Renovar código de activación');b.className='light';b.onclick=run(async()=>{if(confirm('¿Invalidar el código anterior y generar uno nuevo?'))code((await call('renew',{id:u.id})).codigo)});d.append(b)}
 }
}
async function refresh(){
 state=await call('dashboard');$('access').hidden=true;$('inside').hidden=false;$('out').hidden=false;
 $('identity').textContent=[state.me.nombre,company(state.me.empresa),state.me.rol].join(' · ');tabs();
 $('companies').replaceChildren();if(owner()){
 choices($('invite').elements.empresa,state.empresas);choices($('invite').elements.rol,roles);
 for(const c of state.empresas){const p=el('p',c.nombre+' · '+state.personal.filter(u=>u.empresa===c.id&&u.activo&&u.registrado).length+' cuentas activas');p.className='item';$('companies').append(p)}
 people()
 }
 const tickets=$('tickets');tickets.replaceChildren();if(!state.solicitudes.length)tickets.append(el('p','Aún no hay solicitudes para mostrar.'));
 for(const t of state.solicitudes){
 const d=el('details');d.className='item';d.append(el('summary',t.asunto+' · '+t.estado),el('p',[t.av_personal?.nombre,company(t.empresa),t.area,new Date(t.creada).toLocaleDateString('es-MX')].join(' · ')),el('p',t.detalle));if(t.respuesta)d.append(el('p','Respuesta: '+t.respuesta));tickets.append(d);
 if(t.gestionar){let f=el('form');field(f,'Estado','estado',['Abierta','En proceso','Resuelta'],t.estado);const l=el('label','Respuesta'),a=el('textarea');a.name='respuesta';a.maxLength=3000;a.required=true;a.value=t.respuesta;l.append(a);f.append(l,el('button','Guardar respuesta'));d.append(f);f.onsubmit=run(async()=>{await call('answer',{...formData(f),id:t.id});await refresh();show('Respuesta guardada.')})}
 }
}
$('find').oninput=people;
$('out').onclick=run(async()=>{try{await call('logout')}finally{leave();location.replace('/empleados/')}});
$('refresh').onclick=run(refresh);
for(const op of ['activate','login','ticket','invite','company','password']){
 const f=$(op);f.onsubmit=run(async()=>{
 const v=formData(f);if(v.repeat!==undefined&&(v.password!==v.repeat||new TextEncoder().encode(v.password).length>72))throw Error('Las contraseñas deben coincidir y ocupar como máximo 72 bytes.');delete v.repeat;
 const res=await call(op,v);f.reset();
 if(op==='activate'){location.replace('/digital/?portal=empleados&activada=1');return}
 if(op==='login'){session=res.token;await refresh();sessionStorage.setItem(sessionName,session);if(location.hash==='#activar')location.replace('/empleados/');return}
 if(op==='password'){leave();show('Contraseña actualizada. Inicia sesión nuevamente.');return}
 if(op==='invite')code(res.codigo);
 await refresh();show(op==='ticket'?'Solicitud enviada.':op==='invite'?'Usuario creado. Comparte su código de forma privada.':'Empresa agregada.')
 })
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
if(!session&&location.hash!=='#activar')location.replace(location.pathname.startsWith('/admin/')?'/admin/':'/empleados/'+location.hash);else if(session){$('access').hidden=true;refresh().catch(e=>{leave();show(e.message,'error')})}
if(location.hash==='#activar'){$('new').open=true;$('new').scrollIntoView({block:'nearest'})}
})();


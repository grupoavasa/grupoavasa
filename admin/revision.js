(()=>{
const routes={"servicios":"Servicios y AVA","digital":"AVASA Digital","atencion":"Centro de atención","tramites":"Mis trámites","seguridad":"Seguridad digital","transparencia":"Transparencia y becarios","inversionistas":"Inversionistas","proveedores":"Proveedores","licitaciones":"Licitaciones","biblioteca":"Biblioteca","fundacion/becas":"Becas","digital/becarios":"Portal de becarios","vacantes":"Vacantes","empleados":"Empleados","universidad":"Universidad Corporativa","verificar":"Verificar documentos","asistencia":"Asistencia QR","admin":"Administración","operaciones":"Centro de operaciones"},get=id=>document.getElementById(id)
const button=get('avCheck'),box=get('avChecks'),summary=get('avSummary')
const jobs=Object.entries(routes).map(([slug,name])=>[name,'/'+slug+'/',async()=>{
const r=await fetch('/'+slug+'/',{cache:'no-store',signal:AbortSignal.timeout(15000)})
if(!r.ok||!r.headers.get('content-type')?.includes('text/html')||!/<title[^>]*>[^<]*avasa/i.test(await r.text()))throw Error()
}])
const add=(name,service,data,valid,privateOnly=false)=>jobs.push([name,null,async()=>{
const token=sessionStorage.getItem('avasa.portal.v1')
if(privateOnly&&!token)return 'Requiere sesión'
const r=await fetch('https://qslrledujufeeltimwec.supabase.co/functions/v1/avasa-'+service,{method:'POST',headers:{'Content-Type':'application/json',...(privateOnly?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(15000)})
if(!r.ok||!valid(await r.json()))throw Error()
}])
add('Publicaciones','cartelera',{op:'publicaciones'},Array.isArray)
add('Impacto de Fundación','atencion',{op:'impacto'},Array.isArray)
add('Bandeja de administración','atencion',{op:'lista',equipo:true},d=>d.admin&&Array.isArray(d.items),true)
add('Reportes y vigencias','informes',{op:'panel'},d=>Array.isArray(d.reportes),true)
add('Panel general','gestion',{op:'panel'},d=>Array.isArray(d.cola),true)
const rows=jobs.map(([name,url])=>{const p=document.createElement('p'),a=document.createElement(url?'a':'strong'),o=document.createElement('span');if(url)a.href=url;a.textContent=name;p.append(a,o);box.append(p);return o})
button.onclick=async()=>{
button.disabled=true;let cursor=0,ok=0,skip=0,done=0
rows.forEach(o=>o.textContent=' · En espera')
async function run(){while(cursor<jobs.length){
const i=cursor++
try{const result=await jobs[i][2]();if(result)skip++;else ok++;rows[i].textContent=' · '+(result||'Correcto')}catch{rows[i].textContent=' · Revisar'}
summary.textContent=(++done)+' de '+jobs.length+' comprobaciones'
}}
await Promise.all(Array.from({length:4},run))
summary.textContent=ok+' correctas · '+skip+' sin sesión · '+(jobs.length-ok-skip)+' por revisar'
button.disabled=false
}
})()
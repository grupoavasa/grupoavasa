(()=>{
 const employee='avasa.portal.v1',candidate='avasa.candidato.v1'
 const path=location.pathname.replace(/index\.html$/,'')
 const isAdmin=path==='/admin/',isWorker=path==='/empleados/'
 const demo=isAdmin&&new URLSearchParams(location.search).get('demo')==='1'
 if(isWorker&&location.hash==='#activar'){location.replace('/empleados/gestion/#activar')}else if(!demo&&(isAdmin||isWorker)&&(!sessionStorage.getItem(employee)||isAdmin&&!sessionStorage.getItem('avasa.admin'))){
 location.replace('/digital/?portal='+(isAdmin?'admin':'empleados')+location.hash)
 }
 if(path==='/vacantes/perfil/'&&sessionStorage.getItem(employee)&&!sessionStorage.getItem(candidate))location.replace('/digital/?portal=vacantes')
 const clear=()=>[employee,candidate,'avasa.admin'].forEach(k=>sessionStorage.removeItem(k))
 window.avEndSession=clear
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})()

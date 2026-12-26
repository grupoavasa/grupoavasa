(()=>{
const key=location.pathname.split('/')[1],hash=location.hash
const paths={digital:hash==='#registro'||hash==='#identidad'?'/vacantes/perfil/':hash==='#postulantes'?'/vacantes/':'/empleados/',portal:['#cuentas','#empresas'].includes(hash)?'/admin/personal/':hash?'/empleados/gestion/':'/empleados/',cuenta:'/vacantes/perfil/',postulantes:'/vacantes/postular/','bolsa-de-trabajo':'/vacantes/',rh:'/admin/rh/',direccion:'/admin/direccion/'}
if(Object.hasOwn(paths,key))location.replace(paths[key]+location.search+hash)
})()
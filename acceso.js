(()=>{
const roles=[
 ['Vacantes','/vacantes/','Tu próxima oportunidad','Consulta tus postulaciones, completa tu perfil o envía un nuevo CV.'],
 ['Empleados','/empleados/','Tu jornada en AVASA','Registra tu asistencia, consulta tu credencial y firma tus contratos.'],
 ['Admin','/admin/','Gestión de Grupo AVASA','Administra los expedientes, documentos y publicaciones del grupo.']
]
function styleAccess(){
 const form=document.querySelector('#av-account,#av-login,#auth,form#login')
 if(!form||form.dataset.design)return
 const container=form.closest('section')
 if(!container)return
 form.dataset.design='yes'
 const index=form.id==='auth'||location.pathname.startsWith('/admin/')?2:form.id==='av-account'?0:1
 const label=roles[index]
 const menu=document.createElement('div')
 menu.className='rolebar'
 roles.forEach(([name,href],i)=>{
 const a=document.createElement('a');a.textContent=name;a.href=href
 if(i===index)a.setAttribute('aria-current','page')
 menu.append(a)
 })
 let inner=container.querySelector('.av-enter')
 if(!inner){
 inner=document.createElement('div')
 inner.className='av-enter'
 while(container.firstChild)inner.append(container.firstChild)
 container.append(inner)
 }
 const banner=document.createElement('div')
 banner.className='gate-photo'
 banner.innerHTML='<small>AVASA DIGITAL</small><div><h2>'+label[2]+'</h2><p>'+label[3]+'</p></div><span>Ciudad Juárez, Chihuahua</span>'
 container.querySelector('.av-intro')?.remove()
 container.prepend(banner)
 inner.prepend(menu)
 container.classList.add('gate')
 const pass=form.querySelector('input[type=password]')
 if(pass){
 const btn=document.createElement('button')
 btn.className='see';btn.type='button';btn.textContent='Mostrar contraseña';btn.setAttribute('aria-pressed','false')
 btn.onclick=()=>{const reveal=pass.type==='password';pass.type=reveal?'text':'password';btn.textContent=reveal?'Ocultar contraseña':'Mostrar contraseña';btn.setAttribute('aria-pressed',String(reveal))}
 const end=pass.closest('label')||pass
 end.after(btn)
 }
}
styleAccess()
const view=document.getElementById('av-view')
if(view)new MutationObserver(styleAccess).observe(view,{childList:true})
})();
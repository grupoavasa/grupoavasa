(()=>{
const $=id=>document.getElementById('av'+id),slides=[['AURORA Residencial','Casas de dos plantas con patio y club privado.','/aurora-residencial/','acceso.webp'],['Torre Ámbar 14','Departamentos cerca de Las Misiones con terraza, gimnasio y alberca.','/torre-ambar-14/','torre.webp']]
const buttons=document.querySelectorAll('[data-slide]')
buttons.forEach((b,i)=>b.onclick=()=>{
 const [n,t,url,pic]=slides[i];$('title').textContent=n;$('pic').src=url+pic;$('pic').alt='Vista conceptual de '+n;$('desc').textContent=t;$('go').href=url
 buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
})
const sites=[['Beca Leona Vicario','/fundacion/becas/','fundacion apoyo escolar registro requisitos convocatoria'],['Portal de becarios','/digital/becarios/','pagos mensuales estatus curp acuse beca'],['Buscador de vivienda','#viviendas','casas departamentos recámaras precio favoritos alba solana cénit duna sierra cumbre'],['Ayuda y descargas','#ayuda','preguntas frecuentes documentos pdf entrevista folio ayuda'],['Atención de Grupo AVASA','/contacto/','teléfono llamar 656 385 4341'],...slides.map(([n,d,u])=>[n,u,d+' planos crédito cotizar recorrido']),['Empleados','/empleados/','contrato firma credencial vacaciones nómina recibos asistencia cursos denuncias préstamos calendario constancia'],['Admin','/admin/','personal empresas proveedores obra presupuestos administración'],['Vacantes','/vacantes/','trabajo empleo CV registro postulaciones entrevistas'],['Grupo AVASA en cifras','/#cifras','estadísticas modelos'],['Informe 2026','/av/Informe-AVASA-2026.pdf','anual dirección general'],['Privacidad biométrica','/privacidad-biometrica/','CURP'],...Array.from(document.querySelectorAll('.gn a, #av-footer a'),a=>[a.textContent,a.getAttribute('href'),'']).filter(x=>x[0]&&x[1]?.startsWith('/'))]
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
$('find').oninput=e=>{
 const q=norm(e.target.value.trim()),out=$('hits');out.replaceChildren();if(!q)return
 const seen=new Set()
 for(const [n,url,t] of sites)if(!seen.has(url)&&q.split(/\s+/).every(k=>norm(n+' '+t).includes(k))){
 seen.add(url);const a=document.createElement('a');a.className='avlink';a.href=url;a.textContent=n+' →';out.append(a)
 }
 if(!seen.size)out.textContent='Sin coincidencias. Prueba con otra palabra.'
}
})()

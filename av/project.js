(()=>{
const {esc,api,money}=AVX,box=document.querySelector('#avproject'),house=location.pathname.startsWith('/aurora-')
const names=['Alba','Solana','Cénit','Duna','Sierra','Cumbre'],sizes=[110,140,175,58,84,112],beds=[2,3,4,1,2,3],price=i=>sizes[i]*(i<3?23000:55000)
const opts=names.map((n,i)=>'<option value="'+i+'">'+n+' · '+(i<3?'AURORA':'Ámbar 14')+'</option>').join('')
box.innerHTML=`<small class="avtag">Estudio de interiores</small><h2>Entra a la vivienda</h2><canvas width="900" height="455" tabindex="0" aria-label="Interior panorámico. Usa las flechas para girar."></canvas>
<button data-turn="-1">← Girar</button><button data-turn="1">Girar →</button><small>Arrastra para explorar el interior conceptual de ${house?'AURORA':'Torre Ámbar 14'}. Es una vista generada, sin medidas reales.</small>
<h2>Compara dos viviendas</h2><div class="avgrid">${[0,1].map(i=>'<div class="avbox"><label>Modelo '+(i+1)+'<select data-model>'+opts+'</select></label><div data-spec></div></div>').join('')}</div>
<div class="avgrid"><div class="avbox"><h3>Distribución del primer modelo</h3><div id="floors"></div><div class="plan"></div><output id="room"></output><small>Selecciona un espacio. Esquema de relaciones entre áreas, sin escala ni valor constructivo.</small></div>
<form class="avbox" id="sim"><h3>Calcula tu mensualidad</h3><label>Precio estimado en MXN<input name="cost" type="number" min="1" max="1000000000" required></label><label>Enganche (%)<input name="down" type="number" value="20" min="0" max="100" step="any" required></label><label>Tasa anual fija (%)<input name="rate" type="number" required min="0" max="100" step="any" placeholder="Indica la tasa de tu banco"></label><label>Plazo en años<input name="years" type="number" min="1" max="40" value="20" required></label><output></output><small>Simulación de capital e intereses con pagos mensuales iguales. Excluye seguros, comisiones, impuestos y otros cargos. No es una oferta de crédito.</small></form></div>
<div class="avgrid"><form class="avbox" id="interest"><h3>Solicita información</h3><p id="target"></p><label>Nombre<input required name="nombre" autocomplete="name" minlength="2" maxlength="100"></label><label>Correo<input required type="email" name="correo" maxlength="180"></label><label>Fecha preferida para una llamada (opcional)<input type="date" name="fecha" min="${new Date().toISOString().slice(0,10)}"></label><input name="web" hidden><label><input required type="checkbox" name="ok"> Autorizo a Grupo AVASA a guardar estos datos y contactarme sobre el modelo elegido. Para solicitar su eliminación puedo escribir a privacidad@grupoavasa.mx.</label><button>Solicitar contacto</button><output></output><small>La fecha requiere confirmación del equipo. No se reserva una vivienda ni se reciben pagos.</small></form>
<div class="avbox"><h3>Ubicación y avances</h3><p>${house?'Ciudad Juárez, Chihuahua':'Entorno de Las Misiones, Ciudad Juárez'}. Predio por definir.</p><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${house?'Ciudad+Juarez+Chihuahua':'Centro+Comercial+Las+Misiones+Ciudad+Juarez'}">Explorar la zona en el mapa ↗</a><p>Etapa de anteproyecto. Los renders no documentan avances de construcción.</p><div id="updates"></div></div></div>`
const $=s=>box.querySelector(s),models=box.querySelectorAll('[data-model]'),sim=$('#sim'),u=sim.elements
function calc(){
 const P=+u.cost.value,d=P*u.down.value/100,b=P-d,r=u.rate.value/1200,n=u.years.value*12
 $('form#sim output').textContent=sim.checkValidity()?'Enganche '+money(d)+' · Crédito '+money(b)+' · Mensualidad '+money(r?b*r/(1-Math.pow(1+r,-n)):b/n):'Completa los valores para estimar el pago.'
}
sim.oninput=calc;sim.onsubmit=e=>e.preventDefault()
function floor(i,up){
 const rooms=i<3?(up?['Distribuidor','Recámara principal','Baño',...Array.from({length:beds[i]-1-(i===2?1:0)},(_,k)=>'Recámara '+(k+2))]:['Sala y comedor','Cocina','Patio','Baño','Cochera',...(i===2?['Recámara 4']:[])]):['Sala y comedor','Cocina','Terraza','Baño',...Array.from({length:beds[i]},(_,k)=>'Recámara '+(k+1))]
 $('.plan').replaceChildren();$('#room').textContent=''
 rooms.forEach(name=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>$('#room').textContent=({Cocina:'Conexión directa con el comedor.',Patio:'Acceso desde la zona de convivencia.',Cochera:'Espacio previsto para dos autos.',Terraza:'Extensión de la sala al exterior.',Baño:'Zona de servicios.',Distribuidor:'Conecta la escalera y las recámaras.'}[name]||(/Recámara/.test(name)?'Zona de descanso.':'Área común para recibir visitas.'));$('.plan').append(b)})
}
const first=house?0:3,choice=names.indexOf(new URLSearchParams(location.search).get('modelo')),start=choice>=first&&choice<first+3?choice:first
models.forEach((m,k)=>{m.value=String(k?first+(start-first+1)%3:start);m.onchange=()=>{
 const i=+m.value;m.parentNode.nextElementSibling.innerHTML='<strong class="avnum">'+money(price(i))+'</strong>'+sizes[i]+' m² '+(i<3?'construidos':'interiores')+' · '+beds[i]+' rec. · '+(i<3?'2 plantas':'1 planta')
 if(k)return
 u.cost.value=price(i);calc();$('#target').textContent='Modelo '+names[i]+' · '+(i<3?'AURORA':'Torre Ámbar 14')
 $('#floors').innerHTML=i<3?'<button>Planta baja</button><button>Planta alta</button>':''
 $('#floors').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>floor(i,j));floor(i,0)
};m.onchange()})
$('#interest').onsubmit=async e=>{
 e.preventDefault();const f=e.target,b=f.querySelector('button'),out=f.querySelector('output');b.disabled=true
 try{const r=await api({...Object.fromEntries(new FormData(f)),op:'interest',modelo:names[+models[0].value],consent:f.elements.ok.checked});out.textContent='Solicitud recibida · '+r.id.slice(0,8);f.reset()}catch(err){out.textContent=err.message;b.disabled=false}
}
api({op:'progress'}).then(rows=>$('#updates').innerHTML=rows.filter(x=>x.datos.titulo===(house?'AURORA':'Ámbar')).map(x=>'<p>'+esc(x.creado.slice(0,10))+' · '+esc(x.datos.detalle)+'</p>'+(x.datos.foto?'<button data-photo="'+x.id+'">Ver foto del avance</button>':'')).join('')).catch(()=>$('#updates').textContent='No se pudieron consultar los avances.')
$('#updates').onclick=async e=>{
 const b=e.target;if(!b.dataset.photo)return
 try{const r=await api({op:'photo',id:b.dataset.photo});const img=new Image();img.alt='Fotografía de avance publicada por AVASA';img.src='data:image/jpeg;base64,'+r.img;b.replaceWith(img)}catch{b.textContent='Volver a cargar fotografía'}
}
const cv=$('canvas'),ctx=cv.getContext('2d'),im=new Image()
let yaw=0,last=null,paint=()=>{}
im.onload=()=>{
 const tmp=document.createElement('canvas'),w=tmp.width=im.width,h=tmp.height=im.height,c=tmp.getContext('2d');c.drawImage(im,0,0)
 const src=new Uint32Array(c.getImageData(0,0,w,h).data.buffer),W=cv.width,H=cv.height,img=ctx.createImageData(W,H),out=new Uint32Array(img.data.buffer),map=new Uint32Array(out.length)
 for(let x=0;x<W;x++){const a=(x-W/2)/(W*.48),lon=Math.floor((.5+Math.atan(a)/(2*Math.PI))*w)
 for(let y=0;y<H;y++)map[y*W+x]=Math.floor((.5+Math.atan((y-H/2)/(W*.48*Math.hypot(1,a)))/Math.PI)*h)*w+lon}
 paint=()=>{const dx=(Math.round(yaw*w)%w+w)%w;for(let i=0;i<out.length;i++)out[i]=src[(map[i]&~(w-1))+((map[i]+dx)&(w-1))];ctx.putImageData(img,0,0)};paint()
}
im.src='/av/'+(house?'alba':'duna')+'.webp'
cv.onpointerdown=e=>{last=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(last!==null){yaw+=(last-e.clientX)/cv.clientWidth*.3;last=e.clientX;paint()}};cv.onlostpointercapture=cv.onpointercancel=cv.onpointerup=()=>last=null
box.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>{yaw+=+b.dataset.turn/12;paint()})
cv.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=(e.key==='ArrowLeft'?-1:1)/24;paint()}}
})()

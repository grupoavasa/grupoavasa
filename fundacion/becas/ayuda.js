if(window.AVDoc?.qr){
 const qr=AVDoc.qr(0,'M')
 qr.addData('https://grupoavasa.mx/atencion/')
 qr.make()
 document.getElementById('qr').innerHTML=qr.createImgTag(5,18,'Escanea para abrir el centro de atención')
}

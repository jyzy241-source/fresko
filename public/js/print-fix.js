(function(){
  const serviceLabel={dine_in:'Comer aquí',takeaway:'Para llevar',delivery:'Delivery'};
  function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  async function print(id){
    try{
      const o=await api('/orders/'+id), customer=o.customer_name&&o.customer_name.trim()?o.customer_name:'Cliente general';
      const items=(o.items||[]).map(i=>'<tr><td>'+i.quantity+'</td><td>'+esc(i.product_name)+'</td><td>RD$ '+Number(i.line_total).toFixed(2)+'</td></tr>').join('');
      const service=serviceLabel[o.service_type]||o.service_type||'Comer aquí';
      const html='<html><head><style>@page{size:80mm auto;margin:0}body{font:11px Arial;width:74mm;margin:3mm}.c{text-align:center}.logo{height:18mm;background:url(/assets/fresko-logo.png) center/contain no-repeat}.ln{border-top:1px dashed;margin:6px 0}table{width:100%}td{padding:3px 0}.tot{font-size:20px;font-weight:bold;border-block:2px solid;padding:6px 0;display:flex;justify-content:space-between}</style></head><body><div class="logo"></div><div class="c"><b>FRESKO RESTAURANTE</b><br><i>Porque comer bien es un arte</i><br>RNC 054015219 · 829-772-3640<br>Moca, Espaillat</div><div class="ln"></div><b>FACTURA</b><br>Pedido #'+esc(o.order_number)+'<br>Servicio: '+esc(service)+'<br>Cliente: '+esc(customer)+'<div class="ln"></div><table><tr><th>Cant</th><th>Descripción</th><th>Importe</th></tr>'+items+'</table><div class="ln"></div><div class="tot"><span>TOTAL</span><span>RD$ '+Number(o.total).toFixed(2)+'</span></div><p>Método de pago: '+esc(o.payment_method||'Pago registrado')+'</p><p class="c"><b>PAGADO</b><br><br>¡Gracias por su preferencia!</p></body></html>';
      const f=document.createElement('iframe');f.style='position:fixed;width:1px;height:1px;border:0';document.body.appendChild(f);const d=f.contentWindow.document;d.open();d.write(html);d.close();setTimeout(()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),1000)},250);
    }catch(e){toast(e.message)}
  }
  window.printOrderInvoice=print;
})();

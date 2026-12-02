(function(){
const P={cash:'Efectivo',card:'Tarjeta',transfer:'Transferencia',mixed:'Pago mixto'},M=n=>Number(n||0).toFixed(2);
async function printReport(type){let a=[];try{const r=await fetch('/api/reports/detailed');a=r.ok?await r.json():[]}catch(e){}if(!a.length)a=window.state?.orders||[];if(type==='shift'){try{const r=await fetch('/api/cash/current');const t=r.ok?await r.json():null;if(t?.opened_at){const s=Date.parse(String(t.opened_at).replace(' ','T'));a=a.filter(o=>Date.parse(String(o.created_at||'').replace(' ','T'))>=s)}}catch(e){}}const paid=a.filter(o=>o.payment_status==='paid'&&o.status!=='cancelled'),title={global:'REPORTE GLOBAL',shift:'CIERRE POR TURNO',detail:'CIERRE DETALLADO',payments:'COBROS POR MÉTODO DE PAGO',products:'VENTAS POR PRODUCTO',service:'VENTAS POR SERVICIO',command:'REPORTE DE COMANDA'}[type]||'REPORTE';let b='<h1>FRESKO RESTAURANTE</h1><h2>'+title+'</h2><hr><p>Total pagado: RD$ '+M(paid.reduce((n,o)=>n+Number(o.total||0),0))+'</p>';if(type==='payments'||type==='shift')b+='<h3>COBROS POR MÉTODO</h3>'+Object.keys(P).map(k=>'<p>'+P[k]+': RD$ '+M(paid.filter(o=>(o.payment_method||'cash')===k).reduce((n,o)=>n+Number(o.total||0),0))+'</p>').join('');b+='<h3>DETALLE DE VENTAS</h3>'+a.map(o=>'<p><b>'+o.order_number+'</b><br>'+(o.products||'Sin productos')+'<br>'+String(o.service_type||'')+' · '+(P[o.payment_method]||'Pendiente')+' · '+(o.status==='cancelled'?'Cancelado':o.payment_status==='paid'?'Pagado':'Pendiente')+' · RD$ '+M(o.total)+'</p>').join('');const x=document.createElement('iframe');x.style.cssText='position:fixed;left:-10000px;width:80mm;height:1px;border:0';document.body.appendChild(x);const d=x.contentWindow.document;d.open();d.write('<!doctype html><style>@page{size:80mm auto;margin:3mm}body{font:11px Arial;width:74mm}h1,h2{text-align:center;font-size:16px}p{margin:3px 0;border-bottom:1px dotted #999;padding-bottom:2px}</style>'+b);d.close();setTimeout(()=>{x.contentWindow.focus();x.contentWindow.print();setTimeout(()=>x.remove(),1000)},300)}
window.exportReportMenu=function(){const m=document.createElement('div');m.className='modal-backdrop';m.innerHTML='<div class="modal-card"><h2>Imprimir reporte</h2><label>Reporte<select id="print-report-type"><option value="global">Reporte global</option><option value="shift">Cierre por turno</option><option value="detail">Cierre detallado</option><option value="payments">Cobros por método</option><option value="products">Venta por producto</option><option value="service">Ventas por servicio</option><option value="command">Reporte de comanda</option></select></label><div class="modal-actions"><button id="print-report-cancel">Cancelar</button><button id="print-report">Imprimir</button></div></div>';document.body.appendChild(m);const q=document.querySelector('#report-type');if(q)m.querySelector('#print-report-type').value=q.value;m.querySelector('#print-report-cancel').onclick=()=>m.remove();m.querySelector('#print-report').onclick=()=>{const type=m.querySelector('#print-report-type').value;m.remove();printReport(type)}};
})();

// Formato final común de factura: siempre incluye servicio y cliente.
(function(){
  const money = n => 'RD$ ' + Number(n || 0).toFixed(2);
  const service = v => ({delivery:'DELIVERY', dine_in:'COMER AQUI', takeaway:'PARA LLEVAR'}[v] || String(v || 'COMER AQUI').toUpperCase());
  const payment = v => ({cash:'EFECTIVO', card:'TARJETA', transfer:'TRANSFERENCIA', mixed:'PAGO MIXTO'}[v] || 'PENDIENTE');
  const esc = v => String(v ?? '').replace(/[&<>\"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));
  function items(o){
    if(Array.isArray(o.items)) return o.items.map(i => ({name:i.name || i.product_name || 'Producto', qty:i.quantity || i.qty || 1, total:Number(i.line_total ?? i.total ?? (Number(i.price ?? i.unit_price ?? 0) * Number(i.quantity || i.qty || 1))), note:i.note || ''}));
    if(Array.isArray(o.products)) return o.products.map(i => ({name:i.name || i.product_name || 'Producto', qty:i.quantity || 1, total:Number(i.price || 0) * Number(i.quantity || 1), note:i.note || ''}));
    return [];
  }
  function html(o){
    const customer=o.customer_name || o.customer || o.client_name || 'Cliente general';
    const list=items(o), total=Number(o.total || list.reduce((s,i)=>s+i.total,0));
    return '<!doctype html><style>@page{size:80mm auto;margin:4mm}body{font:12px Arial;width:72mm;color:#111}h1,h2{text-align:center;margin:3px 0}h1{font-size:18px}h2{font-size:15px}.line{border-top:1px dashed #333;margin:7px 0}.row{display:flex;justify-content:space-between;gap:6px;margin:4px 0}.center{text-align:center}.small{font-size:11px}</style>'+
      '<h1>FRESKO RESTAURANTE</h1><div class="center">Porque comer bien es un arte<br>RNC 054015219 · 829-772-3640<br>Moca, Espaillat</div><div class="line"></div>'+ 
      '<h2>FACTURA · '+service(o.service_type)+'</h2><div><b>Pedido:</b> '+esc(o.order_number || o.id || '')+'<br><b>Cliente:</b> '+esc(customer)+'<br><b>Servicio:</b> '+service(o.service_type)+(o.table_number?' · Mesa '+esc(o.table_number):'')+(o.customer_phone?'<br><b>Teléfono:</b> '+esc(o.customer_phone):'')+(o.address?'<br><b>Dirección:</b> '+esc(o.address):'')+'</div><div class="line"></div>'+
      (list.length?list.map(i=>'<div class="row"><span>'+i.qty+' x '+esc(i.name)+(i.note?'<br><i class="small">Nota: '+esc(i.note)+'</i>':'')+'</span><b>'+money(i.total)+'</b></div>').join(''):'<div>Sin productos registrados</div>')+
      '<div class="line"></div><div class="row"><b>TOTAL</b><b>'+money(total)+'</b></div><div class="row"><span>Método de pago</span><b>'+payment(o.payment_method)+'</b></div><h2>PAGADO</h2><div class="center">¡Gracias por su preferencia!<br><span class="small">fresko@fresko.com · @fresko_juice_bowl</span></div>';
  }
  function print(o){
    const frame=document.createElement('iframe');frame.style.cssText='position:fixed;left:-10000px;top:0;width:80mm;height:1px;border:0';document.body.appendChild(frame);const d=frame.contentWindow.document;d.open();d.write(html(o));d.close();setTimeout(()=>{frame.contentWindow.focus();frame.contentWindow.print();setTimeout(()=>frame.remove(),1500)},100);
  }
  window.showInvoice=function(o){
    const m=document.createElement('div');m.className='modal-backdrop';m.innerHTML='<div class="modal-card" style="max-width:620px"><h2>Factura / comprobante</h2><div class="invoice-paper" style="background:#fff;padding:18px;border:1px solid #ddd">'+html(o)+'</div><div class="modal-actions"><button class="invoice-close">Cerrar</button><button class="invoice-print">Imprimir factura</button></div></div>';document.body.appendChild(m);m.querySelector('.invoice-close').onclick=()=>m.remove();m.querySelector('.invoice-print').onclick=()=>print(o);
  };
  window.printOrder=async function(id){try{const r=await fetch('/orders/'+encodeURIComponent(id));if(!r.ok)throw Error();window.showInvoice(await r.json())}catch(e){const o=(window.state?.orders||[]).find(x=>String(x.id)===String(id)||String(x.order_number)===String(id));if(o)window.showInvoice(o);}};
  window.printOrderInvoice=window.printOrder;
  window.viewInvoice=window.printOrder;
})();

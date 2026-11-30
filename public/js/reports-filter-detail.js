(function () {
  const money = (n) => 'RD$ ' + Number(n || 0).toFixed(2);
  const service = { dine_in: 'Comió aquí', takeaway: 'Se lo llevó', delivery: 'Delivery' };
  const payment = { cash: 'Efectivo', card: 'Tarjeta', transfer: 'Transferencia', mixed: 'Pago mixto' };
  const status = (o) => o.status === 'cancelled' ? 'Cancelado' : o.payment_status === 'paid' ? 'Pagado' : 'Pendiente';
  window.reports = function () {
    $('#app').innerHTML = '<div class="cash-head"><div><h2>Reportes</h2><p>Filtra ventas y consulta el detalle de cada pedido.</p></div><button onclick="exportReportMenu()">Exportar</button></div>' +
      '<div class="card"><div class="row"><label>Desde<input id="rep-from" type="date"></label><label>Hasta<input id="rep-to" type="date"></label><label>Estado<select id="rep-status"><option value="">Todos</option><option value="paid">Pagado</option><option value="pending">Pendiente</option><option value="cancelled">Cancelado</option></select></label><label>Servicio<select id="rep-service"><option value="">Todos</option><option value="dine_in">Comer aquí</option><option value="takeaway">Para llevar</option><option value="delivery">Delivery</option></select></label><label>Pago<select id="rep-payment"><option value="">Todos</option><option value="cash">Efectivo</option><option value="card">Tarjeta</option><option value="transfer">Transferencia</option><option value="mixed">Pago mixto</option></select></label></div></div><div id="report-content"></div>';
    ['rep-from','rep-to','rep-status','rep-service','rep-payment'].forEach((id) => document.getElementById(id).onchange = drawFilteredReport);
    drawFilteredReport();
  };
  window.drawFilteredReport = function () {
    const value = (id) => document.getElementById(id)?.value || '';
    const from = value('rep-from'), to = value('rep-to'), st = value('rep-status'), svc = value('rep-service'), pay = value('rep-payment');
    const rows = (state.orders || []).filter((o) => {
      const date = String(o.created_at || '').slice(0, 10);
      return (!from || date >= from) && (!to || date <= to) && (!svc || o.service_type === svc) && (!pay || o.payment_method === pay) && (!st || (st === 'paid' ? o.payment_status === 'paid' : st === 'pending' ? o.payment_status !== 'paid' && o.status !== 'cancelled' : o.status === st));
    });
    const paid = rows.filter((o) => o.payment_status === 'paid');
    $('#report-content').innerHTML = '<div class="metrics"><div class="metric"><small>Ventas pagadas</small><h2>' + money(paid.reduce((n,o)=>n+Number(o.total||0),0)) + '</h2></div><div class="metric"><small>Pedidos</small><h2>' + rows.length + '</h2></div><div class="metric"><small>Cancelados</small><h2>' + rows.filter(o=>o.status==='cancelled').length + '</h2></div></div><div class="panel" style="overflow:auto"><h3>Detalle de ventas</h3><table style="width:100%;border-collapse:collapse"><tr><th>Fecha</th><th>Pedido</th><th>Cliente</th><th>Servicio</th><th>Estado</th><th>Pago</th><th>Total</th><th>Detalle</th></tr>' + rows.map((o) => '<tr><td>'+String(o.created_at||'').replace('T',' ').slice(0,16)+'</td><td><b>'+o.order_number+'</b></td><td>'+(o.customer_name||'Cliente general')+'</td><td>'+(service[o.service_type]||o.service_type)+'</td><td>'+status(o)+'</td><td>'+(payment[o.payment_method]||'Pendiente')+'</td><td>'+money(o.total)+'</td><td><button class="btn light" onclick="showReportOrderDetail('+o.id+')">Ver productos</button></td></tr>').join('')+'</table></div>';
  };
  window.showReportOrderDetail = async function (id) {
    const o = await api('/orders/' + id);
    const modal = document.createElement('div'); modal.className = 'modal-backdrop';
    modal.innerHTML = '<div class="modal-card"><div class="modal-head"><h2>Detalle del pedido '+o.order_number+'</h2><button class="modal-close">×</button></div><p><b>Cliente:</b> '+(o.customer_name||'Cliente general')+'</p><p><b>Servicio:</b> '+(service[o.service_type]||o.service_type)+'</p><div>'+o.items.map(i=>'<div class="between"><span>'+i.quantity+' x '+i.product_name+'</span><b>'+money(i.line_total)+'</b></div><small>'+(i.note||'Sin nota')+'</small><hr>').join('')+'</div><div class="between"><b>Total</b><b>'+money(o.total)+'</b></div></div>';
    modal.querySelector('.modal-close').onclick = () => modal.remove(); document.body.appendChild(modal);
  };
})();

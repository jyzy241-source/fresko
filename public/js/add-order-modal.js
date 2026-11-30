window.addOrderProduct=async function(id){
  const order=state.orders.find(o=>o.id===id);if(!order)return;
  const products=state.products.length?state.products:await api('/products');
  const m=document.createElement('div');m.className='modal-backdrop';m.innerHTML='<div class="modal-card" style="max-width:760px"><div class="modal-head"><div><small>AGREGAR AL PEDIDO</small><h2>'+order.order_number+'</h2><p>Se agregará a este pedido, no se creará otro.</p></div><button class="modal-close" onclick="this.closest(\'.modal-backdrop\').remove()">×</button></div><input id="add-order-search" placeholder="Buscar producto..." style="width:100%;margin-bottom:12px"><div id="add-order-products" class="grid" style="max-height:420px;overflow:auto"></div></div>';
  document.body.appendChild(m);
  const draw=()=>{const q=(m.querySelector('#add-order-search').value||'').toLowerCase();m.querySelector('#add-order-products').innerHTML=products.filter(p=>p.name.toLowerCase().includes(q)).map(p=>'<div class="card"><b>'+p.name+'</b><p>RD$ '+Number(p.price).toFixed(2)+' · '+(p.category_name||'')+'</p><button onclick="addExistingItem('+id+','+p.id+',this)">Agregar</button></div>').join('')};
  m.querySelector('#add-order-search').oninput=draw;draw();
};
window.addExistingItem=async function(orderId,productId,b){try{b.disabled=true;await api('/orders/'+orderId+'/items',{method:'POST',body:JSON.stringify({product_id:productId,quantity:1})});await load();const o=state.orders.find(x=>x.id===orderId);toast('Producto agregado. Total RD$ '+Number(o?.total||0).toFixed(2));b.textContent='Agregado'}catch(e){b.disabled=false;toast(e.message)}};

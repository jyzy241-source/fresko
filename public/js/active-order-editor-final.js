(function(){
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=n=>Number(n||0).toFixed(2);
  window.addOrderProduct=async function(orderId){
    try{
      const order=await api('/orders/'+orderId), products=state.products?.length?state.products:await api('/products');
      let rows=(order.items||[]).map(i=>({id:i.id,product_id:i.product_id,name:i.product_name,price:i.unit_price,quantity:i.quantity,note:i.note||'',existing:true}));
      const bg=document.createElement('div'); bg.className='modal-backdrop';
      bg.innerHTML='<div class="modal" style="max-width:920px;width:94vw"><button class="modal-close" id="aoe-close">×</button><h2>Modificar y agregar al pedido '+esc(order.order_number)+'</h2><p>Los cambios aplican solo a este pedido; no modifican el catálogo.</p><div id="aoe-rows"></div><hr><h3>Agregar producto</h3><input id="aoe-search" placeholder="Buscar producto..."><div id="aoe-products" class="product-grid" style="max-height:220px;overflow:auto"></div><div class="modal-actions"><button class="btn secondary" id="aoe-cancel">Cancelar</button><button class="btn primary" id="aoe-save">Guardar cambios</button></div></div>';
      document.body.appendChild(bg);
      const render=()=>{document.querySelector('#aoe-rows').innerHTML=rows.map((r,n)=>'<div class="aoe-row" data-n="'+n+'"><input data-k="name" value="'+esc(r.name)+'"><input data-k="price" type="number" step="0.01" value="'+money(r.price)+'"><input data-k="quantity" type="number" min="1" value="'+r.quantity+'"><input data-k="note" placeholder="Nota" value="'+esc(r.note)+'"><button class="btn danger" data-remove="'+n+'">Quitar</button></div>').join('')||'<p>No hay productos.</p>';};
      const renderProducts=()=>{const q=(document.querySelector('#aoe-search').value||'').toLowerCase();document.querySelector('#aoe-products').innerHTML=products.filter(p=>p.name.toLowerCase().includes(q)).map(p=>'<button class="product-pick" data-pid="'+p.id+'">'+esc(p.name)+' · RD$ '+money(p.price)+'</button>').join('');};
      render();renderProducts();
      document.querySelector('#aoe-search').oninput=renderProducts;
      document.querySelector('#aoe-products').onclick=e=>{const b=e.target.closest('[data-pid]');if(!b)return;const p=products.find(x=>x.id==b.dataset.pid);rows.push({product_id:p.id,name:p.name,price:p.price,quantity:1,note:'',existing:false});render();};
      document.querySelector('#aoe-rows').onclick=e=>{const b=e.target.closest('[data-remove]');if(b){rows.splice(+b.dataset.remove,1);render();}};
      const close=()=>bg.remove();document.querySelector('#aoe-close').onclick=close;document.querySelector('#aoe-cancel').onclick=close;
      document.querySelector('#aoe-save').onclick=async()=>{try{for(const el of bg.querySelectorAll('.aoe-row')){const n=+el.dataset.n,r=rows[n];el.querySelectorAll('[data-k]').forEach(x=>r[x.dataset.k]=x.dataset.k==='price'?Number(x.value):x.dataset.k==='quantity'?Math.max(1,Number(x.value)):x.value);if(r.existing)await api('/order-items/'+r.id,{method:'PUT',body:JSON.stringify({product_name:r.name,unit_price:r.price,quantity:r.quantity,note:r.note})});else await api('/orders/'+orderId+'/items',{method:'POST',body:JSON.stringify({product_id:r.product_id,product_name:r.name,unit_price:r.price,quantity:r.quantity,note:r.note})});}close();await load();toast('Pedido actualizado');}catch(e){toast(e.message)}};
    }catch(e){toast(e.message)}
  };
})();

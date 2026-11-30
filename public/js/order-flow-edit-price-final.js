(function(){
  const prior=window.saveOrder;
  function askTable(next){
    const old=document.querySelector('.table-required-modal'); if(old) old.remove();
    const m=document.createElement('div'); m.className='modal-backdrop table-required-modal';
    m.innerHTML='<div class="modal-card"><div class="modal-head"><h2>Seleccionar mesa</h2><button class="modal-close">×</button></div><p>Para comer aquí debes seleccionar una mesa.</p><label>Mesa<select id="required-table"><option value="">Seleccionar mesa</option>'+Array.from({length:20},(_,i)=>'<option value="'+(i+1)+'">Mesa '+(i+1)+'</option>').join('')+'</select></label><div class="modal-actions"><button class="btn light" id="cancel-required-table">Cancelar</button><button id="confirm-required-table">Continuar</button></div></div>';
    document.body.appendChild(m);
    const close=()=>m.remove(); m.querySelector('.modal-close').onclick=close; m.querySelector('#cancel-required-table').onclick=close;
    m.querySelector('#confirm-required-table').onclick=()=>{const v=m.querySelector('#required-table').value;if(!v)return toast('Selecciona una mesa');window.__selectedOrderTable=v;let hidden=document.querySelector('#table-number');if(!hidden){hidden=document.createElement('input');hidden.type='hidden';hidden.id='table-number';document.body.appendChild(hidden)}hidden.value=v;close();next()};
  }
  window.saveOrder=async function(sendKitchen){
    const service=document.querySelector('#service')?.value||'dine_in';
    if(sendKitchen&&service==='dine_in'&&!window.__selectedOrderTable&&!document.querySelector('#table-number')) return askTable(()=>window.saveOrder(true));
    try{
      if(!state.cart?.length) throw Error('Agrega al menos un producto');
      if(!window.editOrderId){
        const payload={service_type:service,customer_name:document.querySelector('#customer')?.value||'',table_number:window.__selectedOrderTable||document.querySelector('#table-number')?.value||'',items:state.cart.map(item=>({product_id:item.id,product_name:item.name,unit_price:Number(item.price),quantity:Math.max(1,Number(item.quantity)||1),note:item.note||''}))};
        const created=await api('/orders',{method:'POST',body:JSON.stringify(payload)});
        if(sendKitchen) await api('/orders/'+created.id+'/send-kitchen',{method:'POST'});
        else await api('/orders/'+created.id+'/pay',{method:'POST',body:JSON.stringify({method:'cash',received:created.total})});
        const full=await api('/orders/'+created.id); state.cart=[]; window.__selectedOrderTable=null; await load();
        if(sendKitchen) nav('orders'); else showInvoice(full);
        toast(sendKitchen?'Pedido enviado a cocina':'Pedido cobrado'); return;
      }
      const id=window.editOrderId;
      for(const item of state.cart){
        await api('/orders/'+id+'/items',{method:'POST',body:JSON.stringify({product_id:item.id,product_name:item.name,unit_price:Number(item.price),quantity:Math.max(1,Number(item.quantity)||1),note:item.note||''})});
      }
      if(service==='dine_in'&&window.__selectedOrderTable) await api('/tables/'+id+'/move',{method:'POST',body:JSON.stringify({table_number:window.__selectedOrderTable})});
      if(sendKitchen) await api('/orders/'+id+'/send-kitchen',{method:'POST'});
      const full=await api('/orders/'+id);
      state.cart=[]; window.editOrderId=null; window.__selectedOrderTable=null; await load();
      if(sendKitchen) nav('orders'); else showInvoice(full);
      toast(sendKitchen?'Pedido actualizado y enviado a cocina':'Pedido actualizado');
    }catch(e){toast(e.message||'No se pudo actualizar el pedido')}
  };
})();

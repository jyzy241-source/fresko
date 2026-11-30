(function(){
  window.confirmActiveVariant=async function(orderId,productId,index,modal){
    try{const p=state.products.find(x=>x.id==productId),o=window.__activeVariantOptions?.[index];if(!p||!o)throw Error('Variante no disponible');await api('/orders/'+orderId+'/items',{method:'POST',body:JSON.stringify({product_id:p.id,product_name:p.name+' - '+o[0],unit_price:Number(o[1]),quantity:1,note:''})});modal.remove();await load();toast('Variante agregada');}catch(e){toast(e.message)}
  };
})();

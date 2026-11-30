(function(){
 const baseDraw=window.drawCart;
 window.drawCart=function(){baseDraw();const box=document.querySelector('#cart');if(!box)return;state.cart.forEach((item,n)=>{const row=box.children[n*4]||box.querySelectorAll('.between')[n];if(!row)return;const name=document.createElement('input');name.value=item.name;name.placeholder='Nombre';name.style.width='48%';name.onchange=()=>{item.name=name.value;window.drawCart()};const price=document.createElement('input');price.type='number';price.min='0';price.step='.01';price.value=item.price;price.placeholder='Precio';price.onchange=()=>{item.price=Number(price.value)||0;window.drawCart()};row.prepend(name,price)});
 };
})();

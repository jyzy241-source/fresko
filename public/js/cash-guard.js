(function(){
 async function open(){try{return !!(await api('/cash/current'))}catch(e){toast('No se pudo verificar la caja');return false}}
 const original=window.saveOrder;
 window.saveOrder=async function(k){if(!(await open())){toast('Debe abrir la caja antes de crear pedidos');nav('cash');return}return original.apply(this,arguments)};
 const oldPay=window.pay;
 if(oldPay)window.pay=async function(){if(!(await open())){toast('Debe abrir la caja antes de cobrar');nav('cash');return}return oldPay.apply(this,arguments)};
})();

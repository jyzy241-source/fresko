(function(){
  function lock(){
    document.querySelectorAll('.modal-backdrop button').forEach(function(b){
      var t=(b.textContent||'').toLowerCase();
      if(/cerrar.*(imprimir|turno|caja)/.test(t)&&!/cancelar/.test(t)&&!b.dataset.finalOverride){
        b.dataset.finalOverride='1';b.removeAttribute('onclick');
        b.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();if(window.cashCloseFinalPrint)window.cashCloseFinalPrint(b)},true);
      }
    });
  }
  new MutationObserver(lock).observe(document.body,{childList:true,subtree:true});lock();setInterval(lock,300);
})();

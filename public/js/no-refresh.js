// Fresko POS: no actualización automática. Las pantallas cambian solo al navegar,
// guardar, cobrar o presionar una acción.
(function(){const native=window.setInterval;window.setInterval=function(fn,ms){if(ms>=300)return 0;return native.call(window,fn,ms)}})();

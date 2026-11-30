(function () {
  const original = window.addExistingItem;
  const variants = {
    burrifresh: [['Pollo y queso mozzarella', 350], ['Mixto: pollo, cerdo y queso', 450], ['Carne molida de res y pollo', 500]],
    yarofresh: [['De pollo y bacon', 400], ['De res y bacon', 450]],
    mangufresh: [['Mangu con huevo, mozzarella, cebolla y aguacate', 300], ['Mangu con cerdo, mozzarella, cebolla y aguacate', 450]]
  };
  window.addExistingItem = async function (orderId, productId, button) {
    const product = state.products.find((item) => item.id === productId);
    const key = Object.keys(variants).find((name) => new RegExp(name, 'i').test(product?.name || ''));
    if (!key) return original(orderId, productId, button);
    const options = variants[key];
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = '<div class="modal-card"><div class="modal-head"><h2>Elegir variante</h2><button class="modal-close">×</button></div>' +
      options.map((option, index) => '<button class="variant-choice" data-index="' + index + '">' + option[0] + '<b>RD$ ' + option[1] + '</b></button>').join('') + '</div>';
    modal.querySelector('.modal-close').onclick = () => modal.remove();
    modal.querySelectorAll('.variant-choice').forEach((choice) => {
      choice.onclick = () => window.confirmActiveVariant(orderId, productId, Number(choice.dataset.index), modal);
    });
    document.body.appendChild(modal);
    window.__activeVariantOptions = options;
  };
  window.confirmActiveVariant = async function (orderId, productId, index, modal) {
    const product = state.products.find((item) => item.id === productId);
    const option = window.__activeVariantOptions[index];
    try {
      const created = await api('/products', { method: 'POST', body: JSON.stringify({ name: product.name + ' - ' + option[0], price: option[1], category_id: product.category_id, kitchen_type: product.kitchen_type, description: option[0] }) });
      await api('/orders/' + orderId + '/items', { method: 'POST', body: JSON.stringify({ product_id: created.id, quantity: 1 }) });
      modal.remove();
      await load();
      toast('Variante agregada al pedido');
    } catch (error) { toast(error.message); }
  };
})();

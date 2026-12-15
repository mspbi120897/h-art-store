/* H Art Store — cart.html */
HART.ready(function () {
  var E = HART.esc, root = document.getElementById('cart-root');
  // Originals are one of a kind, so only one can be ordered
  var single = {};
  HART.products.forEach(function (p) { if (p.oneOfAKind) single[p.id] = true; });

  function render() {
    var items = cart.getItems();
    if (!items.length) {
      root.innerHTML = '<div class="coll-empty"><strong>Your cart is empty</strong><p>Find a painting or a piece of art stationery you love.</p><a class="btn" href="shop.html">Browse the shop</a></div>';
      return;
    }
    var html = '<div class="order-layout"><div class="line-items">';
    items.forEach(function (it) {
      var one = !!single[it.id];
      html += '<article class="line-item">' +
        '<img src="' + HART.img(it.image, 200) + '" alt="">' +
        '<div><h2>' + E(it.name) + '</h2><p class="each">' + HART.rupees(it.price) + (one ? ' · one of a kind' : ' each') + '</p></div>' +
        '<div class="right">' +
          (one ? '' : '<div class="qty" role="group" aria-label="Quantity of ' + E(it.name) + '"><button type="button" data-dec="' + E(it.id) + '" aria-label="One less">−</button><span>' + it.quantity + '</span><button type="button" data-inc="' + E(it.id) + '" aria-label="One more">+</button></div>') +
          '<span class="sum">' + HART.rupees(it.price * it.quantity) + '</span>' +
          '<button type="button" class="remove" data-remove="' + E(it.id) + '">Remove</button>' +
        '</div></article>';
    });
    html += '</div><aside class="summary" aria-label="Order summary"><h2>Summary</h2>' +
      '<div class="row"><span>Items (' + cart.getCartCount() + ')</span><span>' + HART.rupees(cart.getTotal()) + '</span></div>' +
      '<div class="row total"><span>Total</span><span>' + HART.rupees(cart.getTotal()) + '</span></div>' +
      '<p class="note">Delivery charges, if any, are confirmed when I reply to your order.</p>' +
      '<a class="btn" href="checkout.html">Continue to order</a>' +
      '<a class="link-under" style="align-self:center" href="shop.html">Keep shopping</a></aside></div>';
    root.innerHTML = html;
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var id;
    if ((id = b.getAttribute('data-remove'))) cart.removeItem(id);
    else if ((id = b.getAttribute('data-inc'))) { var a = cart.getItems().filter(function (x) { return x.id === id; })[0]; if (a) cart.updateQuantity(id, a.quantity + 1); }
    else if ((id = b.getAttribute('data-dec'))) { var d = cart.getItems().filter(function (x) { return x.id === id; })[0]; if (d) cart.updateQuantity(id, d.quantity - 1); }
  });
  // An original already in the cart twice (from an older visit) is set back to one
  cart.getItems().forEach(function (it) { if (single[it.id] && it.quantity > 1) cart.updateQuantity(it.id, 1); });
  window.addEventListener('cartUpdated', render);
  render();
});

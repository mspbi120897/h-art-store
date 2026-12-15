/* H Art Store — wishlist.html */
HART.ready(function () {
  var E = HART.esc, root = document.getElementById('wish-root');
  function render() {
    // Show each saved piece with its current details from the shop
    var items = wishlist.getItems().map(function (w) { return HART.find(w.id) || w; });
    if (!items.length) {
      root.innerHTML = '<div class="coll-empty"><strong>Your wishlist is empty</strong><p>Tap the heart on any piece to save it here.</p><a class="btn" href="shop.html">Browse the shop</a></div>';
      return;
    }
    root.innerHTML = '<p class="lead" style="margin:-8px 0 28px">Pieces you saved are kept in this browser. Tap the heart to remove one.</p><div class="coll-grid">' + items.map(function (p) {
      if (HART.find(p.id)) return HART.card(p);
      // A piece that is no longer in the shop
      return '<article class="coll-card"><div class="coll-media"><span class="coll-img"><img src="' + HART.img(p.image, 600) + '" alt="' + E(p.name) + '" loading="lazy"></span></div>' +
        '<h2 class="coll-name">' + E(p.name) + '</h2><p class="coll-price">No longer available</p><button type="button" class="remove" data-unwish="' + E(p.id) + '">Remove</button></article>';
    }).join('') + '</div>';
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-unwish]'); if (!b) return;
    wishlist.removeItem(b.getAttribute('data-unwish'));
  });
  window.addEventListener('wishlistUpdated', render);
  render();
});

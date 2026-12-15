/* H Art Store — cart and wishlist, saved in this browser only (localStorage).
   Nothing here leaves the visitor's device. Saved data is checked when it is read,
   so a broken or tampered entry can't break the pages. */
(function () {
  var MAX_QTY = 20, MAX_ITEMS = 100;

  function read(key) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function write(key, list) {
    try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) { /* storage full or blocked */ }
  }
  // Keep only the fields the site uses, with the right types
  function clean(it, withQty) {
    if (!it || typeof it !== 'object') return null;
    var id = String(it.id || '').slice(0, 120);
    if (!id) return null;
    var out = {
      id: id,
      name: String(it.name || '').slice(0, 200),
      price: Math.max(0, Number(it.price) || 0),
      image: String(it.image || '').slice(0, 500)
    };
    if (withQty) out.quantity = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(it.quantity) || 1)));
    return out;
  }
  function cleanList(list, withQty) {
    var seen = {}, out = [];
    list.forEach(function (it) {
      var c = clean(it, withQty);
      if (c && !seen[c.id] && out.length < MAX_ITEMS) { seen[c.id] = true; out.push(c); }
    });
    return out;
  }

  function Cart() { this.items = cleanList(read('artstore_cart'), true); }
  Cart.prototype.saveCart = function () {
    this.items = cleanList(this.items, true);
    write('artstore_cart', this.items);
    window.dispatchEvent(new Event('cartUpdated'));
  };
  Cart.prototype.addItem = function (product, quantity) {
    var q = quantity || 1, existing = this.find(product.id);
    if (existing) existing.quantity += q;
    else this.items.push({ id: product.id, name: product.name, price: product.price, image: product.image, quantity: q });
    this.saveCart();
  };
  Cart.prototype.find = function (id) { return this.items.filter(function (x) { return x.id === id; })[0] || null; };
  Cart.prototype.removeItem = function (id) { this.items = this.items.filter(function (x) { return x.id !== id; }); this.saveCart(); };
  Cart.prototype.updateQuantity = function (id, quantity) { var it = this.find(id); if (it) { it.quantity = quantity; this.saveCart(); } };
  Cart.prototype.getTotal = function () { return this.items.reduce(function (t, x) { return t + x.price * x.quantity; }, 0); };
  Cart.prototype.getCartCount = function () { return this.items.reduce(function (n, x) { return n + x.quantity; }, 0); };
  Cart.prototype.clearCart = function () { this.items = []; this.saveCart(); };
  Cart.prototype.getItems = function () { return this.items; };

  function Wishlist() { this.items = cleanList(read('artstore_wishlist'), false); }
  Wishlist.prototype.saveWishlist = function () {
    this.items = cleanList(this.items, false);
    write('artstore_wishlist', this.items);
    window.dispatchEvent(new Event('wishlistUpdated'));
  };
  Wishlist.prototype.addItem = function (p) {
    if (this.isInWishlist(p.id)) return false;
    this.items.push({ id: p.id, name: p.name, price: p.price, image: p.image });
    this.saveWishlist(); return true;
  };
  Wishlist.prototype.removeItem = function (id) { this.items = this.items.filter(function (x) { return x.id !== id; }); this.saveWishlist(); };
  Wishlist.prototype.isInWishlist = function (id) { return this.items.some(function (x) { return x.id === id; }); };
  Wishlist.prototype.getWishlistCount = function () { return this.items.length; };
  Wishlist.prototype.getItems = function () { return this.items; };
  Wishlist.prototype.clearWishlist = function () { this.items = []; this.saveWishlist(); };

  window.cart = new Cart();
  window.wishlist = new Wishlist();
  // Keep the two in step when the site is open in more than one tab
  window.addEventListener('storage', function (e) {
    if (e.key === 'artstore_cart') { window.cart.items = cleanList(read('artstore_cart'), true); window.dispatchEvent(new Event('cartUpdated')); }
    if (e.key === 'artstore_wishlist') { window.wishlist.items = cleanList(read('artstore_wishlist'), false); window.dispatchEvent(new Event('wishlistUpdated')); }
  });
})();

/* ---- Contact details ----
   Defaults only. The real values come from data/settings.json (edited in the admin page). */
window.HART_CONTACT = { instagram: 'harshitak_art', whatsapp: '', email: '' };
(function () {
  function fill() {
    var C = window.HART_CONTACT;
    document.querySelectorAll('[data-contact="whatsapp"]').forEach(function (a) {
      if (C.whatsapp) { a.href = 'https://wa.me/' + encodeURIComponent(C.whatsapp); a.hidden = false; }
    });
    document.querySelectorAll('[data-contact="email"]').forEach(function (a) {
      if (C.email) { a.href = 'mailto:' + encodeURIComponent(C.email).replace(/%40/g, '@'); a.hidden = false; }
    });
    document.querySelectorAll('a[href^="https://ig.me/m/"], a[href^="https://www.instagram.com/"]').forEach(function (a) {
      if (!C.instagram) return;
      var u = encodeURIComponent(C.instagram);
      a.href = a.href.indexOf('ig.me') > -1 ? 'https://ig.me/m/' + u : 'https://www.instagram.com/' + u + '/';
    });
    document.querySelectorAll('[data-contact="instagram-name"]').forEach(function (el) { if (C.instagram) el.textContent = '@' + C.instagram; });
  }
  window.HART_fillContacts = function () { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill(); };
  window.HART_fillContacts();
})();

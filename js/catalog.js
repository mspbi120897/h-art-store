/* H Art Store — shop data used by every page.

   Products, prices, photos, "Sold" and "New arrival" live in data/products.json.
   Contact details live in data/settings.json.
   Both are edited from the admin page (Pages CMS, app.pagescms.org), so this file
   only describes the categories and builds the shop from those two files.

   Pages run their code inside HART.ready(function () { ... }) so it starts once the
   products have loaded. */
window.HART = {
  // The six shop categories, in the order they appear. "subs" are the sections inside each.
  categoryDefs: [
    { id: 'originals', name: 'Originals', desc: 'One-of-a-kind paintings, painted by hand. Once sold, each one is gone.',
      image: 'images/paintings/a4-collection-1.jpg', placeholder: 'img/wall.svg',
      subs: ['Wall Paintings', 'Large Paintings', 'Round Canvas', 'A4 Paintings'] },
    { id: 'collections', name: 'Collections', desc: 'Series of paintings that belong together. Collect one, or the whole set.',
      image: 'images/paintings/sunset-series-group.jpg', placeholder: 'img/wall.svg',
      subs: [] /* filled from each product's "collection" */ },
    { id: 'stationery', name: 'Art Stationery', desc: 'Calendars, notepads, notebooks, journals and bookmarks with my art on them. Hand-painted bookmarks are originals, each one of a kind.',
      image: 'img/stationery.svg', placeholder: 'img/stationery.svg',
      subs: ['Calendars', 'Notepads', 'Notebooks', 'Journals', 'Printed Bookmarks', 'Hand-Painted Bookmarks'] },
    { id: 'prints', name: 'Art Prints', desc: 'Quality prints of my favourite paintings, for every wall and budget.',
      image: 'img/prints.svg', placeholder: 'img/prints.svg', subs: ['Art Prints'] },
    { id: 'magnets', name: 'Magnets & Frames', desc: 'Little pieces of art for your fridge, your wall and your desk.',
      image: 'img/quotes.svg', placeholder: 'img/quotes.svg', subs: ['Wall Magnets', 'Fridge Magnets', 'Vintage Frames'] },
    { id: 'totes', name: 'Tote Bags', desc: 'Cotton tote bags, hand-painted or hand-embroidered. Art you can carry.',
      image: 'img/totes.svg', placeholder: 'img/totes.svg', subs: ['Hand-Painted Totes', 'Hand-Embroidered Totes'] }
  ],
  // Original pieces: only one of each can be ordered
  oneOfAKind: ['Wall Paintings', 'Large Paintings', 'Round Canvas', 'A4 Paintings', 'Hand-Painted Bookmarks', 'Hand-Painted Totes', 'Hand-Embroidered Totes'],
  categories: [], newArrivals: [], products: [], settings: {}, loaded: false
};

/* Gift pages (reached from the Gifts menu; not shown as a Shop row) */
window.HART.extra = [{ id: 'gifts', name: 'Gifts', desc: 'Thoughtful hand-painted gifts for the people you love, and for your team.', image: '', subs: ['Gifts for Her', 'Gifts for Him', 'Corporate Gifts'], soon: ['Gifts for Her', 'Gifts for Him', 'Corporate Gifts'], items: [] }];

/* ---------- building the shop from data/products.json ---------- */
(function () {
  var H = window.HART, waiting = [];

  // A photo path saved by the admin page may start with "/" or the site folder; make it work from any page
  function cleanPath(p) {
    if (!p) return '';
    p = String(p).trim();
    if (/^https?:\/\//.test(p)) return p;
    return p.replace(/^\/+/, '').replace(/^h-art-store\//, '');
  }
  function slug(t) { return String(t || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''); }

  function build(list, settings) {
    var subToCat = {};
    H.categoryDefs.forEach(function (c) { c.subs.forEach(function (s) { subToCat[s] = c.id; }); });

    H.products = (Array.isArray(list) ? list : []).map(function (r) {
      var cat = subToCat[r.category] || 'originals';
      var def = H.categoryDefs.filter(function (c) { return c.id === cat; })[0];
      var photos = (r.photos || []).map(cleanPath).filter(Boolean);
      var id = r.id ? String(r.id) : slug(r.name);
      return {
        id: id, name: r.name || 'Untitled', price: Number(r.price) || 0,
        sub: r.category || '', cat: cat, collection: r.collection || '',
        note: r.short_note || '', brief: r.description || '', description: r.description || '',
        medium: r.medium || '', size: r.size || '',
        photos: photos, image: photos[0] || def.placeholder, hasPhoto: photos.length > 0,
        sold: !!r.sold, soon: !!r.coming_soon, isNew: !!r.new_arrival, hidden: !!r.hide,
        oneOfAKind: H.oneOfAKind.indexOf(r.category) > -1,
        link: 'painting.html?id=' + encodeURIComponent(id)
      };
    }).filter(function (p) { return p.name; });

    var shown = H.products.filter(function (p) { return !p.hidden; });
    // Collections: one section per collection name used by a shown product
    var cols = [];
    shown.forEach(function (p) { if (p.collection && cols.indexOf(p.collection) === -1) cols.push(p.collection); });

    H.categories = H.categoryDefs.map(function (d) {
      var subs = d.id === 'collections' ? cols : d.subs.slice();
      var items = shown.filter(function (p) {
        return !p.soon && (d.id === 'collections' ? !!p.collection : p.cat === d.id);
      }).map(function (p) {
        // In Collections, a painting is listed under its collection
        return d.id === 'collections' ? Object.assign({}, p, { sub: p.collection }) : p;
      });
      var soon = subs.filter(function (s) { return !items.some(function (p) { return p.sub === s; }); });
      return { id: d.id, name: d.name, desc: d.desc, image: d.image, subs: subs, soon: soon, items: items };
    });

    // New arrivals: newest first as listed; at least one must be buyable to lead the section
    var na = shown.filter(function (p) { return p.isNew; });
    na.sort(function (a, b) { return (a.soon ? 1 : 0) - (b.soon ? 1 : 0); });
    H.newArrivals = na;

    H.settings = settings || {};
    var C = window.HART_CONTACT || (window.HART_CONTACT = {});
    ['instagram', 'whatsapp', 'email'].forEach(function (k) {
      var v = (H.settings[k] || '').toString().trim();
      if (k === 'whatsapp') v = v.replace(/\D/g, ''), v = v.length === 10 ? '91' + v : v;
      if (k === 'instagram') v = v.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/.*$/, '');
      if (v) C[k] = v;
    });
    C.orderKey = (H.settings.order_email_key || '').toString().trim();
    if (window.HART_fillContacts) window.HART_fillContacts();
  }

  function finish() {
    H.loaded = true;
    // Keep prices in saved carts up to date when a price changes
    if (typeof cart !== 'undefined') {
      var changed = false;
      cart.items.forEach(function (it) {
        var p = H.find(it.id);
        if (p && !p.soon && (p.price !== it.price || p.name !== it.name || p.image !== it.image)) { it.price = p.price; it.name = p.name; it.image = p.image; changed = true; }
      });
      if (changed) cart.saveCart();
      H.updateCartCount && H.updateCartCount();
    }
    var w = waiting; waiting = [];
    w.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
  }

  // Run fn once the products have loaded
  H.ready = function (fn) { if (H.loaded) fn(); else waiting.push(fn); };

  function get(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); });
  }
  Promise.all([get('data/products.json'), get('data/settings.json').catch(function () { return {}; })])
    .then(function (res) { build(res[0], res[1]); finish(); })
    .catch(function (err) {
      console.error('Could not load products', err);
      build([], {}); finish();
      var m = document.createElement('div');
      m.className = 'toast show'; m.setAttribute('role', 'alert');
      m.textContent = 'The shop could not load. Please refresh the page.';
      document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(m); });
      if (document.body) document.body.appendChild(m);
    });
})();

/* ---------- shared helpers ---------- */
(function () {
  // Smaller, faster images from Cloudinary
  HART.img = function (url, w) {
    if (!url || url.indexOf('/upload/') === -1) return url;
    // e_trim cuts away the plain white paper margin around scanned paintings
    return url.replace('/upload/', '/upload/e_trim:10/f_auto,q_auto,w_' + (w || 800) + '/');
  };
  // Add-to-cart button, or a disabled 'Sold' button for sold paintings
  HART.buyBtn = function (p, cls, label) {
    if (p.sold) return '<button type="button" class="' + cls + ' is-sold" disabled>Sold</button>';
    if (p.soon) return '<button type="button" class="' + cls + ' is-sold" disabled>Coming soon</button>';
    return '<button type="button" class="' + cls + '" data-add="' + p.id + '">' + (label || 'Add to cart') + '</button>';
  };
  HART.soldTag = function (p) { return p.sold ? '<span class="sold-tag">Sold</span>' : ''; };
  HART.rupees = function (n) { return '₹' + Number(n).toLocaleString('en-IN'); };
  HART.esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); };
  HART.find = function (id) {
    for (var i = 0; i < HART.products.length; i++) if (HART.products[i].id === id) return HART.products[i];
    return null;
  };
  HART.updateCartCount = function () {
    var n = (typeof cart !== 'undefined') ? cart.getCartCount() : 0;
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = n; });
  };
  HART.toast = function (msg) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 2200);
  };
  HART.addToCart = function (id) {
    var p = HART.find(id);
    if (!p || typeof cart === 'undefined') return;
    if (p.sold) { HART.toast(p.name + ' has been sold'); return; }
    if (p.soon) { HART.toast(p.name + ' is coming soon'); return; }
    if (p.oneOfAKind && cart.getItems().some(function (x) { return x.id === p.id; })) { HART.toast(p.name + ' is already in your cart'); return; }
    cart.addItem({ id: p.id, name: p.name, price: p.price, image: p.image });
    HART.updateCartCount();
    HART.toast(p.name + ' added to cart');
  };
  // Any button with data-add="id" adds that product
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-add]');
    if (b) { e.preventDefault(); HART.addToCart(b.getAttribute('data-add')); }
  });
  // Phone menu
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.menu-toggle');
    if (!t) return;
    var nav = document.getElementById('site-nav');
    var open = nav.classList.toggle('open');
    t.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  // Drop-down menus (Shop, Gifts)
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.dd-btn');
    document.querySelectorAll('.dd-btn[aria-expanded="true"]').forEach(function (b) { if (b !== btn) b.setAttribute('aria-expanded', 'false'); });
    if (btn) btn.setAttribute('aria-expanded', btn.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.querySelectorAll('.dd-btn[aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); b.focus(); });
  });
  window.addEventListener('cartUpdated', function () { HART.updateCartCount(); });
  document.addEventListener('DOMContentLoaded', HART.updateCartCount);
})();

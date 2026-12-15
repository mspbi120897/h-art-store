/* H Art Store — painting.html */
HART.ready(function () {
  var E = HART.esc, root = document.getElementById('product-root');
  var id = new URLSearchParams(location.search).get('id');
  var p = HART.find(id);

  if (!p) {
    root.innerHTML = '<div class="not-found"><h1 class="h2">We couldn\'t find that piece</h1><p class="lead" style="margin-top:12px">It may have moved. Have a look around the shop instead.</p><div class="btn-row" style="justify-content:center;margin-top:20px"><a class="btn" href="shop.html">Browse the shop</a></div></div>';
    return;
  }

  var cat = HART.categories.filter(function (c) { return c.id === p.cat; })[0] || {};
  document.title = p.name + ' — H Art Store';
  var md = document.querySelector('meta[name="description"]');
  if (md && p.description) md.setAttribute('content', p.description.slice(0, 155));

  var photos = p.photos.length ? p.photos : [p.image];
  var facts = [];
  if (p.medium) facts.push(['Medium', p.medium]);
  if (p.size && !p.specs.length) facts.push(['Size', p.size]); // the specifications below show the size
  facts.push(['Category', p.sub]);
  if (p.collection) facts.push(['Collection', p.collection]);
  if (p.oneOfAKind) facts.push(['Edition', 'Original, one of a kind']);

  var status = p.soon ? '<span class="pill">Coming soon</span>'
    : p.sold ? '<span class="pill sold">Sold</span>'
    : p.oneOfAKind ? '<span class="pill">One of a kind</span>' : '';

  var ig = (window.HART_CONTACT && window.HART_CONTACT.instagram) || 'harshitak_art';
  var actions = '';
  if (!p.soon && !p.sold) actions += HART.buyBtn(p, 'btn', 'Add to cart');
  actions += '<button type="button" class="btn btn-outline wish-btn" id="wish-btn" data-wish="' + E(p.id) + '" aria-pressed="false">Add to wishlist</button>';
  var ask = p.sold ? 'This piece has found its home. Message me if you would like something similar painted for you.'
    : p.soon ? 'This is on its way. Message me to hear first when it arrives.'
    : 'Questions about this piece? I\'m happy to send more photos.';

  root.innerHTML =
    '<nav class="crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">›</span><a href="category.html?c=' + p.cat + '">' + E(cat.name || 'Shop') + '</a><span aria-hidden="true">›</span><span style="color: var(--ink)">' + E(p.name) + '</span></nav>' +
    '<div class="product-layout">' +
      '<div><div class="gallery-main">' + HART.soldTag(p) +
        '<img id="main-img" src="' + HART.img(photos[0], 1200) + '" alt="' + E(p.name) + '">' +
        (photos.length > 1 ? '<button type="button" class="arrow prev" aria-label="Previous photo">‹</button><button type="button" class="arrow next" aria-label="Next photo">›</button>' : '') +
      '</div>' +
      (photos.length > 1 ? '<div class="thumbs" role="group" aria-label="Photos">' + photos.map(function (src, i) {
        return '<button type="button" data-i="' + i + '" aria-label="Photo ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : '') + '><img src="' + HART.img(src, 160) + '" alt=""></button>';
      }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="product-info">' +
        '<p class="eyebrow">' + E(p.collection || p.sub) + '</p>' +
        '<h1>' + E(p.name) + '</h1>' +
        '<div class="price-line">' + (p.soon ? '' : '<span class="big-price">' + HART.rupees(p.price) + '</span>') + status + '</div>' +
        (p.description ? '<p class="desc">' + E(p.description) + '</p>' : (p.note ? '<p class="desc">' + E(p.note) + '</p>' : '')) +
        '<dl class="facts">' + facts.map(function (f) { return '<div><dt>' + E(f[0]) + '</dt><dd>' + E(f[1]) + '</dd></div>'; }).join('') + '</dl>' +
        '<div class="btn-row">' + actions + '</div>' +
        '<p class="small-note">' + E(ask) + ' <a class="link-under" href="https://ig.me/m/' + encodeURIComponent(ig) + '" target="_blank" rel="noopener noreferrer">Message me on Instagram</a></p>' +
        (p.specs.length ? '<section class="specs" aria-labelledby="specs-h"><h2 id="specs-h">Specifications</h2><dl>' + p.specs.map(function (f) { return '<div><dt>' + E(f.label) + '</dt><dd>' + E(f.value) + '</dd></div>'; }).join('') + '</dl></section>' : '') +
        '<ul class="assure"><li>Pay by UPI after I confirm your order</li><li>Packed carefully by hand</li><li><a href="shipping-returns.html">Shipping &amp; returns</a></li></ul>' +
      '</div>' +
    '</div>' +
    '<section class="related" id="related" hidden><h2>You may also like</h2><div class="coll-grid" id="related-grid"></div></section>';

  // Gallery
  var cur = 0, main = document.getElementById('main-img');
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, swapT;
  function show(i) {
    cur = (i + photos.length) % photos.length;
    var src = photos[cur];
    root.querySelectorAll('.thumbs button').forEach(function (b, j) { if (j === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    if (calm) { main.src = src; return; }
    // Gentle cross-fade: fade out, swap the photo, fade back in once it has loaded
    clearTimeout(swapT);
    main.classList.add('swapping');
    swapT = setTimeout(function () {
      main.onload = main.onerror = function () { main.classList.remove('swapping'); };
      main.src = src;
      if (main.complete) main.classList.remove('swapping');
    }, 180);
  }
  // Swipe between photos on phones
  var gm = root.querySelector('.gallery-main'), sx = null, sy = 0;
  if (photos.length > 1 && gm) {
    gm.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    gm.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
    });
    gm.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  }
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-i')) show(+t.getAttribute('data-i'));
    else if (t.classList.contains('prev')) show(cur - 1);
    else if (t.classList.contains('next')) show(cur + 1);
  });

  // Wishlist
  var wb = document.getElementById('wish-btn');
  function wishState() {
    var on = wishlist.isInWishlist(p.id);
    wb.setAttribute('aria-pressed', on ? 'true' : 'false');
    wb.textContent = on ? 'In your wishlist ♥' : 'Add to wishlist';
  }
  window.addEventListener('wishlistUpdated', wishState);
  wishState();

  // Phones: keep "Add to cart" in reach once the main button scrolls away
  var mainBuy = root.querySelector('.product-info [data-add]');
  if (mainBuy && 'IntersectionObserver' in window) {
    var bar = document.createElement('div');
    bar.className = 'buy-bar'; bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<div><div class="name">' + E(p.name) + '</div><div class="p">' + HART.rupees(p.price) + '</div></div>' + HART.buyBtn(p, 'btn');
    bar.querySelector('button').tabIndex = -1;
    document.body.appendChild(bar);
    document.body.classList.add('has-buy-bar');
    new IntersectionObserver(function (en) {
      var below = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
      bar.classList.toggle('show', below);
    }).observe(mainBuy);
  }

  // You may also like: same section first, then the same category
  var pool = cat.items ? cat.items.filter(function (x) { return x.id !== p.id; }) : [];
  pool.sort(function (a, b) { return (b.sub === p.sub) - (a.sub === p.sub) || (a.sold - b.sold); });
  var rel = pool.slice(0, 4);
  if (rel.length) {
    document.getElementById('related').hidden = false;
    document.getElementById('related-grid').innerHTML = rel.map(function (x) { return HART.card(x, { h: 'h3' }); }).join('');
  }
});

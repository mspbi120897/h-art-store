/* H Art Store — shop.html */
HART.ready(function () {
  var E = HART.esc, C = HART.categories;

  // ---- Hero slides: one per category ----
  var SL = {
    originals:   { title: 'One painting. Only one of it. Soon, yours.', text: 'Hand-painted originals in every size, from A4 to statement wall paintings.', pics: ['garden_chai_wala', 'summers_calling', 'soulmates'] },
    collections: { title: 'Paintings that belong together.', text: 'The Sunset Series: skies and seas at the end of the day. Collect one, or the whole set.', pics: ['@collections', 'sunset_golden_sea', 'sunset_heron_at_sunset'] },
    stationery:  { title: 'Art you can use every day.', text: 'A 2027 desk calendar, notepads, notebooks and a journal, all with my paintings on them.', pics: ['images/products/stationery/art-stationery-flat-lay.jpg', 'images/products/stationery/desk-calendar-2027-march-photo.jpg', 'images/products/stationery/stationery-on-desk.jpg'] },
    prints:      { title: 'Your favourite paintings, for every wall.', text: 'Quality art prints are coming soon.', pics: ['@prints', 'golden_sunset', 'the_old_tree'] },
    magnets:     { title: 'Little pieces of art, everywhere.', text: 'Wall magnets, fridge magnets and vintage frames are coming soon.', pics: ['@magnets', 'boat_journey', 'soulmates'] },
    totes:       { title: 'Art you can carry.', text: 'Hand-painted and hand-embroidered tote bags are coming soon.', pics: ['@totes', 'sunflower_field', 'garden_chai_wala'] }
  };
  function pic(k) {
    if (k.indexOf('images/') === 0) return k;
    if (k.charAt(0) === '@') { var c = C.filter(function (x) { return x.id === k.slice(1); })[0]; return c.image; }
    var p = HART.find(k); return p ? p.image : '';
  }
  var hero = document.getElementById('hero'), dots = document.getElementById('dots'), cur = 0, timer;
  function render(i) {
    var c = C[i], s = SL[c.id];
    hero.innerHTML = '<div class="shop-hero-text fade"><p class="intro">' + E(c.name) + ' —</p><h1>' + E(s.title) + '</h1><p>' + E(s.text) + '</p>' +
      '<div class="btn-row"><a class="btn" href="category.html?c=' + c.id + '">Shop ' + E(c.name) + '</a><a class="btn btn-outline" href="#rows">Browse everything</a></div></div>' +
      '<div class="polaroids fade" aria-hidden="true">' + s.pics.map(function (k, j) { return '<div class="polaroid p' + (j + 1) + '"><img src="' + HART.img(pic(k), 500) + '" alt=""></div>'; }).join('') + '</div>';
    Array.prototype.forEach.call(dots.children, function (d, j) { if (j === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    cur = i;
  }
  C.forEach(function (c, i) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Show ' + c.name); b.innerHTML = '<span></span>';
    b.addEventListener('click', function () { render(i); restart(); }); dots.appendChild(b);
  });
  function restart() { clearInterval(timer); timer = setInterval(function () { render((cur + 1) % C.length); }, 5000); }
  render(0); restart();

  // ---- Search (works on this page only; nothing is sent anywhere) ----
  var form = document.getElementById('search-form'), input = document.getElementById('q');
  var results = document.getElementById('search-results'), rowsEl = document.getElementById('rows'), jumpEl = document.querySelector('.jump');
  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function search(q) {
    var words = norm(q).split(/\s+/).filter(Boolean);
    var on = words.length > 0;
    results.hidden = !on; rowsEl.hidden = on; jumpEl.hidden = on;
    try { history.replaceState(null, '', on ? '?q=' + encodeURIComponent(q) + '#search' : location.pathname); } catch (e) {}
    if (!on) return;
    var hits = HART.products.filter(function (p) {
      if (p.hidden) return false;
      var hay = norm([p.name, p.sub, p.collection, p.note, p.description, p.medium, p.size].join(' '));
      return words.every(function (w) { return hay.indexOf(w) > -1; });
    });
    hits.sort(function (a, b) { return (a.soon - b.soon) || (a.sold - b.sold); });
    results.innerHTML = '<h2>' + (hits.length ? hits.length + (hits.length === 1 ? ' piece' : ' pieces') + ' for “' + E(q) + '”' : 'Nothing found for “' + E(q) + '”') + '</h2>' +
      (hits.length ? '<div class="coll-grid">' + hits.map(function (p) { return HART.card(p, { sub: true }); }).join('') + '</div>'
        : '<div class="coll-empty"><p>Try another word, or browse everything below.</p><button type="button" class="btn" id="clear-search">Show the whole shop</button></div>');
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); search(input.value.trim()); });
  input.addEventListener('input', function () { clearTimeout(input._t); input._t = setTimeout(function () { search(input.value.trim()); }, 250); });
  results.addEventListener('click', function (e) { if (e.target.id === 'clear-search') { input.value = ''; search(''); input.focus(); } });

  // ---- Jump bar ----
  document.getElementById('jump').innerHTML = C.map(function (c) { return '<a href="#' + c.id + '">' + E(c.name) + '</a>'; }).join('');

  // ---- Rows ----
  function cards(c, filter) {
    var items = filter ? c.items.filter(function (p) { return p.sub === filter; }) : c.items;
    var html = items.map(function (p) {
      var name = p.link ? '<a href="' + p.link + '">' + E(p.name) + '</a>' : '<span style="font-family: var(--serif); font-size: 19px">' + E(p.name) + '</span>';
      var img = '<img src="' + HART.img(p.image, 460) + '" alt="' + E(p.name) + '" loading="lazy">';
      return '<article class="card" style="position: relative">' + HART.soldTag(p) + HART.heart(p) + (p.link ? '<a href="' + p.link + '" tabindex="-1" aria-hidden="true">' + img + '</a>' : img) +
        '<span class="sub">' + E(p.sub) + '</span><div class="line">' + name + '<span>' + HART.rupees(p.price) + '</span></div>' +
        HART.buyBtn(p, 'add') + '</article>';
    }).join('');
    var soon = filter ? (c.soon.indexOf(filter) > -1 ? [filter] : []) : c.soon;
    html += soon.map(function (n) {
      return '<div class="card soon"><strong>' + E(n) + '</strong><p>Coming soon</p></div>';
    }).join('');
    return html;
  }
  function viewAll(c) {
    if (!c.items.length) return '';
    return '<a class="card view-all" href="category.html?c=' + c.id + '"><strong>View all</strong><span>' + c.items.length + ' ' + E(c.name.toLowerCase()) + '</span><span aria-hidden="true" class="arrow">→</span></a>';
  }
  var rows = document.getElementById('rows');
  rows.innerHTML = C.map(function (c, i) {
    var subs = c.subs.length > 1 ? '<div class="subs" role="group" aria-label="Filter ' + E(c.name) + '"><button type="button" aria-pressed="true" data-cat="' + i + '" data-sub="">All</button>' +
      c.subs.map(function (s) { return '<button type="button" aria-pressed="false" data-cat="' + i + '" data-sub="' + E(s) + '">' + E(s) + '</button>'; }).join('') + '</div>' : '';
    return '<section id="' + c.id + '" class="' + (i % 2 ? 'band ' : '') + 'section" style="scroll-margin-top: 140px; padding: 48px 0">' +
      '<div class="wrap"><div class="row-head"><div class="who"><img src="' + HART.img(c.image, 160) + '" alt=""><div><h2>' + E(c.name) + '</h2><p>' + E(c.desc) + '</p></div></div><a class="btn" href="category.html?c=' + c.id + '">View all ' + E(c.name) + ' →</a></div>' +
      subs + '<div class="strip" id="strip-' + i + '">' + cards(c) + viewAll(c) + '</div></div></section>';
  }).join('');
  rows.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]'); if (!b) return;
    var i = +b.getAttribute('data-cat'), sub = b.getAttribute('data-sub');
    b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    var strip = document.getElementById('strip-' + i); strip.innerHTML = cards(C[i], sub || null) + viewAll(C[i]); strip.scrollLeft = 0;
  });
  var q0 = new URLSearchParams(location.search).get('q');
  if (q0) { input.value = q0.slice(0, 60); search(input.value); }
  if (location.hash === '#search') { document.getElementById('search').scrollIntoView(); input.focus(); }
});

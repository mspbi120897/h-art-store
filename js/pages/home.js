/* H Art Store — index.html */
HART.ready(function () {
  var E = HART.esc;
  // Slider: auto-plays every 5 s, pauses on hover, focus or the pause button,
  // swipes on phones, and stays still for people who prefer less motion
  var slider = document.getElementById('slider'), imgs = slider.querySelectorAll('.slide'), dots = document.getElementById('dots');
  var pauseBtn = document.getElementById('slider-pause'), cur = 0, timer = null;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, paused = still, hover = false;
  imgs.forEach(function (im, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', 'Show photo ' + (i + 1) + ' of ' + imgs.length); b.innerHTML = '<span></span>';
    b.addEventListener('click', function () { show(i); });
    dots.appendChild(b);
  });
  slider.insertAdjacentHTML('beforeend', '<button type="button" class="arrow prev" aria-label="Previous photo">‹</button><button type="button" class="arrow next" aria-label="Next photo">›</button>');
  slider.querySelector('.prev').addEventListener('click', function () { show(cur - 1); });
  slider.querySelector('.next').addEventListener('click', function () { show(cur + 1); });
  function show(i) {
    i = (i + imgs.length) % imgs.length;
    imgs[cur].classList.remove('active'); dots.children[cur].removeAttribute('aria-current');
    cur = i; imgs[cur].classList.add('active'); dots.children[cur].setAttribute('aria-current', 'true');
    imgs[cur].querySelectorAll('img').forEach(function (im) { im.loading = 'eager'; });
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (!paused && !hover && !document.hidden && imgs.length > 1) timer = setTimeout(function () { show(cur + 1); }, 5000);
  }
  function setPaused(p) {
    paused = p;
    pauseBtn.setAttribute('aria-label', p ? 'Play the slideshow' : 'Pause the slideshow');
    pauseBtn.innerHTML = p ? '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5l12 7-12 7z"/></svg>'
      : '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
    schedule();
  }
  pauseBtn.addEventListener('click', function () { setPaused(!paused); });
  slider.addEventListener('mouseenter', function () { hover = true; schedule(); });
  slider.addEventListener('mouseleave', function () { hover = false; schedule(); });
  slider.addEventListener('focusin', function () { hover = true; schedule(); });
  slider.addEventListener('focusout', function () { hover = false; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  var x0 = null;
  slider.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
  });
  slider.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  setPaused(paused);
  show(0);

  // New arrivals: one big + the rest listed
  var na = HART.newArrivals, f = na[0];
  if (!f) { document.getElementById('new').hidden = true; } else {
  var html = '<article class="feature"><img src="' + HART.img(f.image, 700) + '" alt="' + E(f.name) + '">' +
    '<div class="feature-body"><span class="tag">Newest</span><h3>' + E(f.name) + '</h3><p class="lead" style="font-size:16px">' + E(f.brief) + '</p>' +
    '<p class="price">' + HART.rupees(f.price) + '</p><div class="btn-row" style="margin-top:4px">' + HART.buyBtn(f, 'btn') + '' +
    '<a class="btn btn-outline" href="' + E(f.link) + '">View details</a></div></div></article><div class="mini-list">';
  // The rest, one row per section (e.g. all five notebooks as one "Notebooks" row)
  var order = [];
  HART.categoryDefs.forEach(function (c) { order = order.concat(c.subs); });
  var groups = {};
  na.slice(1).forEach(function (p) { (groups[p.sub] = groups[p.sub] || []).push(p); });
  Object.keys(groups).sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); }).forEach(function (sub) {
    var g = groups[sub], p = g[0], many = g.length > 1;
    var buyable = g.filter(function (x) { return !x.soon && !x.sold; });
    var prices = buyable.map(function (x) { return x.price; });
    var low = prices.length ? Math.min.apply(null, prices) : 0, same = prices.every(function (v) { return v === low; });
    var price = !prices.length ? (p.soon ? 'Coming soon' : 'Sold') : (same ? '' : 'from ') + HART.rupees(low);
    var href = many ? 'category.html?c=' + encodeURIComponent(p.cat) + '&amp;sub=' + encodeURIComponent(sub) : E(p.link);
    var name = many ? sub : p.name;
    var note = many ? g.length + ' designs to choose from' : p.note;
    var action = many || p.soon ? '<a class="btn-small" href="' + href + '">' + (many ? 'See all ' + g.length : 'Take a look') + '</a>' : HART.buyBtn(p, 'btn-small');
    html += '<article class="mini"><img src="' + HART.img(p.image, 240) + '" alt="' + E(name) + '" loading="lazy"><div class="mini-body"><a href="' + href + '">' + E(name) + '</a>' +
      '<span class="note">' + E(note) + '</span><span class="p">' + price + '</span></div>' + action + '</article>';
  });
  html += '<a class="link-under" style="align-self:flex-start;margin-top:8px" href="category.html?c=stationery">See all art stationery</a></div>';
  document.getElementById('new-grid').innerHTML = html;
  }

  // Featured originals: still available and with a real photo (4 or 8, so the grid stays even)
  var feat = (HART.categories.filter(function (c) { return c.id === 'originals'; })[0] || { items: [] }).items
    .filter(function (p) { return !p.sold && p.hasPhoto; }).slice(0, 8);
  if (feat.length >= 4) {
    feat = feat.slice(0, feat.length >= 8 ? 8 : 4);
    document.getElementById('featured').hidden = false;
    document.getElementById('featured-grid').innerHTML = feat.map(function (p) { return HART.card(p, { h: 'h3', sub: true }); }).join('');
  }

  // Categories
  document.getElementById('cat-grid').innerHTML = HART.categories.map(function (c) {
    return '<a class="cat-tile" href="category.html?c=' + c.id + '"><img src="' + HART.img(c.image, 500) + '" alt="" loading="lazy"><span>' + E(c.name) + '</span></a>';
  }).join('');

  // Testimonials
  var R = window.HART_REVIEWS || [];
  if (R.length) {
    document.getElementById('reviews').hidden = false;
    document.getElementById('review-list').innerHTML = R.map(function (r) {
      var p = r.bought ? HART.find(r.bought) : null;
      return '<figure class="review"><span class="q" aria-hidden="true">“</span><blockquote>' + E(r.text) + '</blockquote><figcaption>' +
        (p ? '<img src="' + HART.img(p.image, 120) + '" alt="">' : '') + '<div><strong>' + E(r.name) + '</strong><br><span>' + (p ? 'bought ' + E(p.name) : E(r.place || '')) + '</span></div></figcaption></figure>';
    }).join('');
  }
});

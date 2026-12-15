/* H Art Store — index.html */
HART.ready(function () {
  var E = HART.esc;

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

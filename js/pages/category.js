/* H Art Store — category.html */
HART.ready(function () {
  var E = HART.esc, PER_PAGE = 24;
  var q = new URLSearchParams(location.search);
  var cat = HART.categories.concat(HART.extra || []).filter(function (c) { return c.id === q.get('c'); })[0] || HART.categories[0];
  var state = { sub: q.get('sub') || '', sort: q.get('sort') || 'featured', page: Math.max(1, +q.get('page') || 1) };

  document.title = cat.name + ' — H Art Store';
  document.getElementById('crumb-name').textContent = cat.name;
  document.getElementById('title').textContent = cat.name;
  document.getElementById('desc').textContent = cat.desc;
  if (cat.id === 'gifts') { var bs = document.querySelectorAll('.dd-btn'); bs[0].removeAttribute('data-current'); bs[1].setAttribute('data-current', 'true'); }

  var browse = document.getElementById('browse'), sort = document.getElementById('sort');
  browse.innerHTML = '<option value="">All</option>' + cat.subs.map(function (s) {
    return '<option value="' + E(s) + '">' + E(s) + (cat.soon.indexOf(s) > -1 ? ' (coming soon)' : '') + '</option>';
  }).join('');
  if (cat.subs.indexOf(state.sub) === -1) state.sub = '';
  browse.value = state.sub; sort.value = state.sort;

  function list() {
    var items = cat.items.slice();
    if (state.sub) items = items.filter(function (p) { return p.sub === state.sub; });
    var s = state.sort;
    if (s === 'az') items.sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (s === 'za') items.sort(function (a, b) { return b.name.localeCompare(a.name); });
    if (s === 'low') items.sort(function (a, b) { return a.price - b.price; });
    if (s === 'high') items.sort(function (a, b) { return b.price - a.price; });
    return items;
  }

  function render() {
    var items = list(), pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
    if (state.page > pages) state.page = pages;
    var shown = items.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);
    var grid = document.getElementById('grid');
    if (!shown.length) {
      var soonList = state.sub ? [state.sub] : cat.soon;
      grid.innerHTML = '<div class="coll-empty"><strong>' + E(soonList.join(', ')) + '</strong><p>Coming soon. New pieces are on the way.</p><a class="btn" href="shop.html">Browse the shop</a></div>';
    } else {
      grid.innerHTML = shown.map(function (p) { return HART.card(p, { note: cat.id === 'stationery', sub: !state.sub && cat.subs.length > 1 }); }).join('');
    }
    var pager = document.getElementById('pager'), h = '';
    if (pages > 1) {
      h += '<button type="button" data-page="' + (state.page - 1) + '" aria-label="Previous page"' + (state.page === 1 ? ' disabled' : '') + '>←</button>';
      for (var i = 1; i <= pages; i++) h += '<button type="button" data-page="' + i + '"' + (i === state.page ? ' aria-current="page"' : '') + '>' + i + '</button>';
      h += '<button type="button" data-page="' + (state.page + 1) + '" aria-label="Next page"' + (state.page === pages ? ' disabled' : '') + '>→</button>';
    }
    pager.innerHTML = h;
    // keep the address in sync so the page can be shared or bookmarked
    var u = new URLSearchParams({ c: cat.id });
    if (state.sub) u.set('sub', state.sub);
    if (state.sort !== 'featured') u.set('sort', state.sort);
    if (state.page > 1) u.set('page', state.page);
    try { history.replaceState(null, '', '?' + u.toString()); } catch (e) {}
  }

  browse.addEventListener('change', function () { state.sub = browse.value; state.page = 1; render(); });
  sort.addEventListener('change', function () { state.sort = sort.value; state.page = 1; render(); });
  document.getElementById('pager').addEventListener('click', function (e) {
    var b = e.target.closest('[data-page]'); if (!b || b.disabled) return;
    state.page = +b.getAttribute('data-page'); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  render();
});

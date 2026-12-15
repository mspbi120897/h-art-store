#!/usr/bin/env python3
"""Keep the shared parts of every page the same: the <head> security and style lines,
the header, the footer and the scripts every page needs.

Each page marks those parts with comments such as <!-- @header --> ... <!-- /@header -->.
Edit the templates below, then run from the repository folder:

    python3 tools/sync-layout.py

Nothing here runs on the live site; GitHub Pages serves the HTML files as they are.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

# page file -> which menu item is "current"
PAGES = {
    'index.html': 'home',
    'shop.html': 'shop',
    'category.html': 'shop',
    'painting.html': 'shop',
    'cart.html': 'cart',
    'checkout.html': 'cart',
    'wishlist.html': 'wishlist',
    'contact.html': 'contact',
    'shipping-returns.html': 'help',
    'faq.html': 'help',
    'privacy.html': 'help',
    'terms.html': 'help',
    '404.html': '',
}

# Content Security Policy: the browser only loads what is listed here.
# To switch on an outside service in js/integrations.js, add its address here
# (for example https://api.web3forms.com under connect-src), then run this script.
CSP = "; ".join([
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://res.cloudinary.com",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-src 'none'",
    "upgrade-insecure-requests",
])

HEAD = f'''<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#C9B5A0">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/playfair-display-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/source-sans-3-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/site.css">'''

CHEVRON = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 9l6 6 6-6"/></svg>'
ICON_SEARCH = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'
ICON_HEART = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.8 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.5 3.3 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4z"/></svg>'
ICON_BAG = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>'
ICON_MENU = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'


def header(cur):
    def a(href, label, key):
        return f'<a href="{href}"' + (' aria-current="page"' if key == cur else '') + f'>{label}</a>'

    shop_cur = ' data-current="true"' if cur == 'shop' else ''
    return f'''<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a href="index.html" class="logo">H Art Store<span class="logo-by">by Harshita Kumrawat</span></a>
    <nav id="site-nav" class="site-nav" aria-label="Main">
      {a('index.html', 'Home', 'home')}
      <div class="dd"><button type="button" class="dd-btn" aria-expanded="false"{shop_cur}>Shop {CHEVRON}</button><div class="dd-menu"><a href="shop.html">Shop all</a><a href="category.html?c=originals">Originals</a><a href="category.html?c=collections">Collections</a><a href="category.html?c=stationery">Art Stationery</a><a href="category.html?c=prints">Art Prints</a><a href="category.html?c=magnets">Magnets &amp; Frames</a><a href="category.html?c=totes">Tote Bags</a></div></div>
      <div class="dd"><button type="button" class="dd-btn" aria-expanded="false">Gifts {CHEVRON}</button><div class="dd-menu"><a href="category.html?c=gifts&amp;sub=Gifts+for+Her">Gifts for Her</a><a href="category.html?c=gifts&amp;sub=Gifts+for+Him">Gifts for Him</a><a href="category.html?c=gifts&amp;sub=Corporate+Gifts">Corporate Gifts</a></div></div>
      {a('index.html#about', 'About', 'about')}
      {a('contact.html', 'Custom &amp; Contact', 'contact')}
    </nav>
    <div class="header-actions">
      <a class="icon-btn" href="shop.html#search" aria-label="Search the shop">{ICON_SEARCH}</a>
      <a class="icon-btn" href="wishlist.html" data-wish-label aria-label="Wishlist"{' aria-current="page"' if cur == 'wishlist' else ''}>{ICON_HEART}<span class="badge" data-wish-count hidden>0</span></a>
      <a class="icon-btn nav-cart" href="cart.html" data-cart-label aria-label="Cart"{' aria-current="page"' if cur == 'cart' else ''}>{ICON_BAG}<span class="badge" data-cart-count hidden>0</span></a>
      <button type="button" class="icon-btn menu-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="site-nav">{ICON_MENU}</button>
    </div>
  </div>
</header>'''


FOOTER = '''<footer class="site-footer" id="contact">
  <div class="wrap">
    <div class="cols">
      <div class="col"><span class="brand">H Art Store</span><span>Original paintings by Harshita Kumrawat, hand-painted in India.</span>
        <div class="social"><a class="social-btn" href="https://www.instagram.com/harshitak_art/" target="_blank" rel="noopener noreferrer">Instagram</a><a class="social-btn" data-contact="whatsapp" href="#" target="_blank" rel="noopener noreferrer" hidden>WhatsApp</a><a class="social-btn" data-contact="email" href="#" hidden>Email</a></div></div>
      <div class="col"><strong>Shop</strong><a href="category.html?c=originals">Originals</a><a href="category.html?c=collections">Collections</a><a href="category.html?c=stationery">Art Stationery</a><a href="category.html?c=prints">Art Prints</a><a href="category.html?c=magnets">Magnets &amp; Frames</a><a href="category.html?c=totes">Tote Bags</a></div>
      <div class="col"><strong>Help</strong><a href="contact.html">Custom paintings &amp; contact</a><a href="shipping-returns.html">Shipping &amp; returns</a><a href="faq.html">Questions &amp; answers</a><a href="cart.html">Your cart</a><a href="wishlist.html">Your wishlist</a></div>
      <div class="col"><strong>How buying works</strong><span class="small">Place your order here and send it to me on WhatsApp or Instagram. I confirm it, you pay by UPI, and I pack your piece carefully by hand.</span><span class="small">No payment is taken on this website.</span></div>
    </div>
    <div class="bottom"><span>© <span data-year>2026</span> H Art Store. All rights reserved.</span><span class="legal"><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></span></div>
  </div>
</footer>'''

COMMON_SCRIPTS = '''<script src="js/integrations.js"></script>
<script src="js/cart.js"></script>
<script src="js/catalog.js"></script>'''


def block(name, body):
    return f'<!-- @{name} -->\n{body}\n<!-- /@{name} -->'


def put(s, name, body, fallback):
    """Replace a marked block; on a page without markers yet, replace the fallback pattern."""
    marked = re.compile(rf'<!-- @{name} -->.*?<!-- /@{name} -->', re.S)
    new = block(name, body)
    if marked.search(s):
        return marked.sub(lambda m: new, s, count=1)
    s2, n = re.subn(fallback, lambda m: new, s, count=1, flags=re.S)
    if not n:
        raise SystemExit(f'could not place @{name}')
    return s2


def main():
    for page, cur in PAGES.items():
        path = ROOT / page
        if not path.exists():
            print('missing', page, file=sys.stderr)
            continue
        s = path.read_text(encoding='utf-8')
        s = put(s, 'head', HEAD, r'<link rel="preconnect".*?css/site\.css">')
        s = put(s, 'header', header(cur), r'<header class="site-header">.*?</header>')
        s = put(s, 'footer', FOOTER, r'<footer class="site-footer".*?</footer>')
        s = put(s, 'scripts', COMMON_SCRIPTS, r'(<script src="js/integrations\.js"></script>\n)?<script src="js/cart\.js"></script>\n(<script src="js/wishlist\.js"></script>\n)?<script src="js/catalog\.js"></script>')
        s = re.sub(r'<main(?![^>]*\bid=)', '<main id="main"', s, count=1)
        s = s.replace('rel="noopener"', 'rel="noopener noreferrer"')
        path.write_text(s, encoding='utf-8')
        print('updated', page)


if __name__ == '__main__':
    main()

# H Art Store

Website for Harshita Kumrawat's original paintings and art stationery.
It is a plain static site (HTML, CSS and JavaScript, no server) published with GitHub Pages from `main`.

## How selling works
1. Buyers add pieces to the cart and fill in their details at checkout.
2. The site prepares an order message, which the buyer sends on WhatsApp or Instagram.
3. The artist confirms, the buyer pays by UPI, and the artist ticks **Sold** in the admin page.

No payment is taken on the site and no personal details are stored or sent anywhere by it.

## Editing products and settings
Use the admin page: sign in at [Pages CMS](https://app.pagescms.org) with GitHub and open this repository.
- Products, prices, photos, Sold / New arrival / Coming soon: `data/products.json`
- Instagram, WhatsApp number, contact email: `data/settings.json`
Each save is a commit; the live site updates in a minute or two.

## Where things are
| What | File |
| --- | --- |
| Pages | `index.html`, `shop.html`, `category.html`, `painting.html`, `cart.html`, `checkout.html`, `wishlist.html`, `contact.html`, `faq.html`, `shipping-returns.html`, `privacy.html`, `terms.html`, `404.html` |
| Shop categories and shared helpers | `js/catalog.js` |
| Cart and wishlist (saved in the visitor's browser) | `js/cart.js` |
| Code for each page | `js/pages/` |
| Outside services (all switched off, placeholders) | `js/integrations.js` |
| Reviews on the homepage | `js/reviews.js` |
| Styles and fonts (fonts are stored in the site) | `css/site.css`, `css/fonts.css`, `fonts/` |

## Shared header, footer and security settings
The header, footer, `<head>` security lines and common scripts are the same on every page.
To change them, edit `tools/sync-layout.py` and run `python3 tools/sync-layout.py`.

Every page has a Content Security Policy that only allows files from this site
(plus images from Cloudinary). To switch on an outside service in `js/integrations.js`,
add its address to the policy in `tools/sync-layout.py` and run the script.
Never commit a secret key: everything in this repository is public.

## Placeholders still to fill in
- Text marked in yellow on `shipping-returns.html`, `faq.html`, `privacy.html` and `terms.html`
- Product photos and prices for stationery, prints, magnets, frames and totes (admin page)
- Landscape photos for the homepage slider (`index.html`)
- A custom domain (then add a `CNAME` file and a sitemap line in `robots.txt`)

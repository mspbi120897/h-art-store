/* H Art Store — checkout.html */
HART.ready(function () {
  var E = HART.esc, root = document.getElementById('order-root'), C = window.HART_CONTACT || {};
  // Order emails are a placeholder (js/integrations.js) and switched off for now
  var I = window.HART_INTEGRATIONS, emailOn = !!(I && I.isOn('orderEmail'));
  var items = cart.getItems();
  if (!items.length) {
    root.innerHTML = '<div class="coll-empty"><strong>Your cart is empty</strong><p>Add something you love, then come back here to order it.</p><a class="btn" href="shop.html">Browse the shop</a></div>';
    return;
  }

  var lines = items.map(function (it) {
    return '<div><span>' + E(it.name) + (it.quantity > 1 ? ' × ' + it.quantity : '') + '</span><span>' + HART.rupees(it.price * it.quantity) + '</span></div>';
  }).join('');

  root.innerHTML =
    '<div class="order-layout"><div>' +
      '<section class="how"><h2>How ordering works</h2><ol>' +
        '<li>Fill in your details below.</li>' +
        (emailOn ? '<li>Tap "Place my order". Your order comes straight to me.</li>' : '<li>Send me your order on ' + (C.whatsapp ? 'WhatsApp or Instagram' : 'Instagram') + '. Your order details are ready to paste.</li>') +
        '<li>I\'ll reply to confirm availability and delivery, and share how to pay by UPI.</li>' +
      '</ol></section>' +
      '<form id="order-form" novalidate><div class="form-grid">' +
        field('name', 'Full name', 'text', 'name', true) +
        field('phone', 'Phone number', 'tel', 'tel', true) +
        field('email', 'Email <span>(optional)</span>', 'email', 'email', false) +
        field('pincode', 'PIN code', 'text', 'postal-code', true) +
        '<div class="field full"><label for="f-address">Delivery address</label><textarea id="f-address" name="address" autocomplete="street-address" maxlength="400" required></textarea><span class="err" id="e-address">Please add your delivery address.</span></div>' +
        field('city', 'City and state', 'text', 'address-level2', true) +
        '<div class="field full"><label for="f-note">Note for me <span>(optional)</span></label><textarea id="f-note" name="note" maxlength="600" placeholder="A gift message, a date you need it by, or anything else"></textarea></div>' +
      '</div><div class="btn-row" style="margin-top:22px"><button type="submit" class="btn">' + (emailOn ? 'Place my order' : 'Prepare my order') + '</button></div>' +
        '<input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" style="display:none" aria-hidden="true"></form>' +
      '<section class="send-box" id="send-box" aria-live="polite"></section>' +
    '</div>' +
    '<aside class="summary" aria-label="Order summary"><h2>Your order</h2><div class="mini-lines">' + lines + '</div>' +
      '<div class="row total"><span>Total</span><span>' + HART.rupees(cart.getTotal()) + '</span></div>' +
      '<p class="note">No payment is taken on this website. You pay only after I confirm your order.</p>' +
      '<a class="link-under" style="align-self:center" href="cart.html">Edit cart</a></aside></div>';

  function field(id, label, type, ac, req) {
    var inputmode = id === 'pincode' ? ' inputmode="numeric" maxlength="6"' : id === 'phone' ? ' maxlength="16"' : ' maxlength="100"';
    var msgs = { name: 'Please add your name.', phone: 'Please add a 10-digit phone number.', pincode: 'Please add a 6-digit PIN code.', city: 'Please add your city and state.', email: 'Please check your email address.' };
    return '<div class="field"><label for="f-' + id + '">' + label + '</label><input id="f-' + id + '" name="' + id + '" type="' + type + '" autocomplete="' + ac + '"' + inputmode + (req ? ' required' : '') + '><span class="err" id="e-' + id + '">' + msgs[id] + '</span></div>';
  }

  var form = document.getElementById('order-form');
  form.querySelectorAll('input,textarea').forEach(function (el) {
    var err = document.getElementById('e-' + el.name);
    if (err) el.setAttribute('aria-describedby', err.id);
  });

  function check(name, ok) {
    var el = form.elements[name], box = el.closest('.field');
    box.classList.toggle('bad', !ok);
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = {};
    ['name', 'phone', 'email', 'pincode', 'address', 'city', 'note'].forEach(function (k) { v[k] = form.elements[k].value.trim(); });
    var digits = v.phone.replace(/\D/g, '');
    var ok = [
      check('name', v.name.length > 1),
      check('phone', digits.length >= 10),
      check('email', !v.email || /^\S+@\S+\.\S+$/.test(v.email)),
      check('pincode', /^\d{6}$/.test(v.pincode)),
      check('address', v.address.length > 5),
      check('city', v.city.length > 1)
    ];
    var first = ok.indexOf(false);
    if (first > -1) { form.elements[['name', 'phone', 'email', 'pincode', 'address', 'city'][first]].focus(); return; }

    var text = 'Hello! I would like to order from H Art Store:\n\n' +
      items.map(function (it) { return '• ' + it.name + (it.quantity > 1 ? ' × ' + it.quantity : '') + ' — ' + HART.rupees(it.price * it.quantity); }).join('\n') +
      '\n\nTotal: ' + HART.rupees(cart.getTotal()) +
      '\n\nName: ' + v.name + '\nPhone: ' + v.phone + (v.email ? '\nEmail: ' + v.email : '') +
      '\nAddress: ' + v.address + ', ' + v.city + ' ' + v.pincode +
      (v.note ? '\nNote: ' + v.note : '');

    // The order (with the buyer's address) is not saved anywhere; it only lives on this page
    try { localStorage.removeItem('hart_last_order'); } catch (err) {}

    var box = document.getElementById('send-box');
    var submitBtn = form.querySelector('button[type=submit]');

    function contactButtons(primary) {
      return (C.whatsapp ? '<a class="btn' + (primary ? '' : ' btn-outline') + '" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + encodeURIComponent(C.whatsapp) + '?text=' + encodeURIComponent(text) + '">Send on WhatsApp</a>' : '') +
        '<a class="btn btn-outline" target="_blank" rel="noopener noreferrer" href="https://ig.me/m/' + encodeURIComponent(C.instagram || 'harshitak_art') + '">' + (primary ? 'Send on Instagram' : 'Message me on Instagram') + '</a>';
    }

    // Order sent by email: say thank you and empty the cart
    function showSent() {
      box.innerHTML = '<h2>Thank you, your order has been sent</h2>' +
        '<p>I\'ll get back to you within a day by phone' + (v.email ? ' or email' : '') + ' to confirm your order, delivery and how to pay by UPI.</p>' +
        '<pre id="order-text"></pre>' +
        '<p class="note" style="color:var(--muted);font-size:14px">Want a quicker reply? You can also message me.</p>' +
        '<div class="btn-row">' + contactButtons(false) + '<a class="btn" href="index.html">Back to the homepage</a></div>';
      document.getElementById('order-text').textContent = text;
      box.classList.add('show');
      form.hidden = true;
      cart.clearCart();
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Order not sent automatically: let the buyer copy it and message me
    function showManual(failed) {
      box.innerHTML = '<h2>' + (failed ? 'Please send your order to me' : 'Your order is ready to send') + '</h2>' +
        '<p>' + (failed ? 'Your order couldn\'t be sent automatically just now. Copy the details below and send them to me, and I\'ll reply within a day.' : 'Copy your order details, then send them to me. I usually reply within a day.') + '</p>' +
        '<pre id="order-text"></pre>' +
        '<div class="btn-row"><button type="button" class="btn" id="copy-btn">Copy order details</button>' + contactButtons(true) + '</div>' +
        '<p class="note" style="color:var(--muted);font-size:14px">On Instagram, paste your order details into the chat. Your cart stays saved until you clear it. <button type="button" class="remove" id="clear-btn">Clear my cart</button></p>';
      document.getElementById('order-text').textContent = text;
      box.classList.add('show');
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });

      document.getElementById('copy-btn').addEventListener('click', function () {
        var b = this;
        function done() { b.textContent = 'Copied'; HART.toast('Order details copied'); setTimeout(function () { b.textContent = 'Copy order details'; }, 2500); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
        function fallback() {
          var r = document.createRange(); r.selectNodeContents(document.getElementById('order-text'));
          var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
          try { document.execCommand('copy'); done(); } catch (err) { HART.toast('Select the text above and copy it'); }
        }
      });
      document.getElementById('clear-btn').addEventListener('click', function () {
        cart.clearCart(); HART.toast('Cart cleared'); setTimeout(function () { location.href = 'index.html'; }, 900);
      });
    }

    if (!emailOn) { showManual(false); return; }
    if (form.elements.botcheck && form.elements.botcheck.checked) return;
    submitBtn.disabled = true; submitBtn.textContent = 'Sending your order…';
    I.sendOrder({ subject: 'New order from ' + v.name + ' — ' + HART.rupees(cart.getTotal()), name: v.name, email: v.email, phone: v.phone, text: text })
      .then(showSent)
      .catch(function (err) {
        console.error('Order email failed', err);
        submitBtn.disabled = false; submitBtn.textContent = 'Place my order';
        showManual(true);
      });
  });
});

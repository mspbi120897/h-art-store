/* H Art Store — outside services (placeholders)

   This is the ONE place where the website would talk to a service outside this site.
   Everything here is switched OFF, so the site works entirely on its own:
   orders are prepared on the checkout page and the buyer sends them on WhatsApp or Instagram,
   and payment is taken by UPI after the artist confirms.

   To switch a service on later:
     1. fill in its settings below and set enabled: true
     2. add its web address to the "Content-Security-Policy" line at the top of every page
        (run tools/sync-layout.py after editing CSP in that script), otherwise the browser blocks it
   Never put a SECRET key in this file or anywhere in this repository: everything here is public.
   Only "public" keys (such as a Razorpay Key ID or a Web3Forms access key) may go here. */
window.HART_INTEGRATIONS = {

  // Order emails: send each order to the artist by email when the buyer taps "Place my order".
  // Placeholder for Web3Forms (free plan: 250 emails a month). Not needed for now.
  // When switched on, also allow https://api.web3forms.com under connect-src.
  orderEmail: {
    enabled: false,
    provider: 'web3forms',
    endpoint: 'https://api.web3forms.com/submit',
    accessKey: ''            // or set "Order email key" in the admin page (data/settings.json)
  },

  // Online payment: take payment on the site instead of by UPI after confirmation.
  // Placeholder for Razorpay. Needs a server (for example a free Netlify function) that creates
  // the order from server-side prices and checks the payment signature. The secret key must
  // only ever be stored in that server's settings, never here.
  payments: {
    enabled: false,
    provider: 'razorpay',
    keyId: '',               // public Key ID only (starts with rzp_live_ or rzp_test_)
    createOrderUrl: '',      // e.g. https://<your-site>.netlify.app/.netlify/functions/create-order
    verifyUrl: ''            // e.g. https://<your-site>.netlify.app/.netlify/functions/verify
  },

  // Visitor statistics. Placeholder only; nothing is tracked today.
  analytics: {
    enabled: false,
    provider: '',            // e.g. 'goatcounter' or 'plausible'
    siteId: ''
  },

  // Newsletter sign-up form in the footer. Hidden while switched off.
  newsletter: {
    enabled: false,
    provider: '',
    endpoint: ''
  }
};

/* ---------- small helpers the pages use ---------- */
(function () {
  var I = window.HART_INTEGRATIONS;

  // Is a service ready to use? (switched on and has what it needs)
  I.isOn = function (name) {
    var s = I[name];
    if (!s || !s.enabled) return false;
    if (name === 'orderEmail') return !!(s.endpoint && I.orderKey());
    if (name === 'payments') return !!(s.keyId && s.createOrderUrl && s.verifyUrl);
    if (name === 'newsletter') return !!s.endpoint;
    return true;
  };

  // The order email key may come from this file or from the admin page
  I.orderKey = function () {
    var fromSettings = (window.HART_CONTACT && window.HART_CONTACT.orderKey) || '';
    return (I.orderEmail.accessKey || fromSettings || '').trim();
  };

  // Send an order by email. Returns a promise; it is rejected while the service is off,
  // so the checkout page falls back to "copy and send on WhatsApp / Instagram".
  I.sendOrder = function (order) {
    if (!I.isOn('orderEmail')) return Promise.reject(new Error('Order emails are switched off'));
    return fetch(I.orderEmail.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: I.orderKey(),
        subject: order.subject,
        from_name: 'H Art Store website',
        name: order.name, email: order.email || undefined, replyto: order.email || undefined, phone: order.phone,
        message: order.text
      })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.success) throw new Error((res && res.message) || 'not sent');
      return res;
    });
  };

  // Online payment placeholder. Kept off; see "payments" above.
  I.startPayment = function () {
    return Promise.reject(new Error('Online payment is not set up yet'));
  };
})();

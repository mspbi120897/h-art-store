/* H Art Store — contact.html
   Prepares a message for the buyer to send on Instagram, WhatsApp or email.
   Nothing is sent from this page to any server. */
(function () {
  var form = document.getElementById('contact-form'), box = document.getElementById('contact-box');
  if (!form) return;
  var C = function () { return window.HART_CONTACT || {}; };

  // Show the right extra field for the chosen topic
  function topicChanged() {
    var t = form.elements.topic.value;
    form.querySelector('[data-custom-only]').hidden = t !== 'A custom painting';
    form.querySelector('[data-bulk-only]').hidden = t !== 'A bulk or corporate order';
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'topic') topicChanged(); });
  var q = new URLSearchParams(location.search);
  if (q.get('topic') === 'bulk') form.querySelector('input[value="A bulk or corporate order"]').checked = true;
  if (q.get('piece')) form.querySelector('input[value="A piece in the shop"]').checked = true;
  topicChanged();

  function showChannels() {
    document.querySelectorAll('[data-wa-only]').forEach(function (el) { el.hidden = !C().whatsapp; });
    document.querySelectorAll('[data-mail-only]').forEach(function (el) { el.hidden = !C().email; });
  }
  if (window.HART && HART.ready) HART.ready(showChannels); else showChannels();

  function check(name, ok) {
    var el = form.elements[name], f = el.closest('.field');
    f.classList.toggle('bad', !ok); el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = {};
    ['topic', 'name', 'when', 'size', 'qty', 'message'].forEach(function (k) { v[k] = (form.elements[k].value || '').trim(); });
    var ok = [check('name', v.name.length > 1), check('message', v.message.length > 3)];
    if (!ok[0]) { form.elements.name.focus(); return; }
    if (!ok[1]) { form.elements.message.focus(); return; }

    var text = 'Hello Harshita! This is ' + v.name + '. I\'m writing about ' + v.topic.toLowerCase() + '.\n\n' + v.message +
      (v.topic === 'A custom painting' && v.size ? '\n\nSize: ' + v.size : '') +
      (v.topic === 'A bulk or corporate order' && v.qty ? '\n\nQuantity: ' + v.qty : '') +
      (v.when ? '\nNeeded by: ' + v.when : '');

    var c = C(), ig = encodeURIComponent(c.instagram || 'harshitak_art');
    var buttons = '<button type="button" class="btn" id="c-copy">Copy message</button>' +
      (c.whatsapp ? '<a class="btn btn-outline" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + encodeURIComponent(c.whatsapp) + '?text=' + encodeURIComponent(text) + '">Send on WhatsApp</a>' : '') +
      '<a class="btn btn-outline" target="_blank" rel="noopener noreferrer" href="https://ig.me/m/' + ig + '">Send on Instagram</a>' +
      (c.email ? '<a class="btn btn-outline" href="mailto:' + encodeURIComponent(c.email).replace(/%40/g, '@') + '?subject=' + encodeURIComponent(v.topic + ' — ' + v.name) + '&body=' + encodeURIComponent(text) + '">Send by email</a>' : '');
    box.innerHTML = '<h2>Your message is ready</h2><p>Copy it and send it to me. I usually reply within a day.</p><pre id="c-text"></pre><div class="btn-row">' + buttons + '</div>';
    document.getElementById('c-text').textContent = text;
    box.classList.add('show');
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });

    document.getElementById('c-copy').addEventListener('click', function () {
      var b = this;
      function done() { b.textContent = 'Copied'; if (window.HART) HART.toast('Message copied'); setTimeout(function () { b.textContent = 'Copy message'; }, 2500); }
      function fallback() {
        var r = document.createRange(); r.selectNodeContents(document.getElementById('c-text'));
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        try { document.execCommand('copy'); done(); } catch (err) { /* text stays selected for manual copy */ }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    });
  });
})();

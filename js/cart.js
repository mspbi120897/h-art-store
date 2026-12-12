// Cart Management System
class Cart {
  constructor() {
    this.items = this.loadCart();
  }

  loadCart() {
    const cart = localStorage.getItem('artstore_cart');
    return cart ? JSON.parse(cart) : [];
  }

  saveCart() {
    localStorage.setItem('artstore_cart', JSON.stringify(this.items));
    window.dispatchEvent(new Event('cartUpdated'));
  }

  addItem(product, quantity = 1) {
    const existingItem = this.items.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.items.push({
        ...product,
        quantity: quantity
      });
    }
    
    this.saveCart();
    console.log(`${product.name} added to cart`);
  }

  removeItem(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.saveCart();
  }

  updateQuantity(productId, quantity) {
    const item = this.items.find(item => item.id === productId);
    if (item) {
      item.quantity = Math.max(1, quantity);
      this.saveCart();
    }
  }

  getTotal() {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getCartCount() {
    return this.items.reduce((count, item) => count + item.quantity, 0);
  }

  clearCart() {
    this.items = [];
    this.saveCart();
  }

  getItems() {
    return this.items;
  }
}

// Export for use
const cart = new Cart();

// ---- Contact details ----
// These are defaults. The real values come from data/settings.json (edited in the admin page).
window.HART_CONTACT = {
  instagram: 'harshitak_art',
  whatsapp: '',
  email: ''
};
(function () {
  function fill() {
    var C = window.HART_CONTACT;
    document.querySelectorAll('[data-contact="whatsapp"]').forEach(function (a) {
      if (C.whatsapp) { a.href = 'https://wa.me/' + C.whatsapp; a.hidden = false; }
    });
    document.querySelectorAll('[data-contact="email"]').forEach(function (a) {
      if (C.email) { a.href = 'mailto:' + C.email; a.hidden = false; }
    });
    document.querySelectorAll('a[href^="https://ig.me/m/"], a[href^="https://www.instagram.com/"]').forEach(function (a) {
      if (!C.instagram) return;
      a.href = a.href.indexOf('ig.me') > -1 ? 'https://ig.me/m/' + C.instagram : 'https://www.instagram.com/' + C.instagram + '/';
    });
  }
  window.HART_fillContacts = function () { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
})();

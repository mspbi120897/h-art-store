/* H Art Store: the still studio room.
   On a phone, the first tap on an object shows its glow and label; a second tap opens it. */
(function () {
  var stage = document.querySelector('.h-studio-stage');
  if (!stage) return;
  var spots = Array.prototype.slice.call(stage.querySelectorAll('.h-hotspot'));
  var active = null, lastPointer = 'mouse';

  document.addEventListener('pointerdown', function (e) {
    lastPointer = e.pointerType || 'mouse';
    if (active && !e.target.closest('.h-hotspot')) {
      active.classList.remove('is-tapped');
      active = null;
    }
  });

  spots.forEach(function (spot) {
    spot.addEventListener('click', function (e) {
      if (lastPointer !== 'touch' || active === spot) return;
      e.preventDefault();
      spots.forEach(function (el) { el.classList.remove('is-tapped'); });
      spot.classList.add('is-tapped');
      active = spot;
    });
  });
})();

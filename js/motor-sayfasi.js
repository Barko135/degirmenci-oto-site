// =====================================================================
// MOTOR KODU SAYFALARI: ilan fotoğrafı yüklenemezse yerine motor çizimi koy
// ---------------------------------------------------------------------
// Kartlar sayfaya hazır HTML olarak gelir (tools/motor-sayfalari.js). Burada yalnızca
// sahibinden fotoğrafı açılmazsa boş kutu kalmasın diye çizimle değiştiriyoruz
// (js/ilanlar.js'teki wire() ile aynı fikir).
// =====================================================================
(function () {
  var ICON = '<svg viewBox="0 0 140 90" fill="none" stroke="#C9CCD2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="22" y="28" width="96" height="44" rx="8"/><rect x="34" y="14" width="72" height="14" rx="5"/><circle cx="46" cy="50" r="9"/><circle cx="70" cy="50" r="9"/><circle cx="94" cy="50" r="9"/><path d="M22 60H8M118 60h14"/><circle cx="8" cy="60" r="3"/><circle cx="132" cy="60" r="3"/></svg>';
  function fix(im) { im.insertAdjacentHTML("afterend", ICON); im.remove(); }
  [].forEach.call(document.querySelectorAll(".ad-img img"), function (im) {
    // Script çalışmadan önce hata vermiş olabilir: complete + genişlik 0 → zaten bozuk
    if (im.complete && !im.naturalWidth) fix(im);
    else im.addEventListener("error", function () { fix(im); }, { once: true });
  });
})();

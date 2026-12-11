// =====================================================================
// MOBİL MENÜ (☰): dar ekranlarda üst çubuktaki menü düğmesini açıp kapatır.
// ---------------------------------------------------------------------
// HTML: <button id="menuB"> düğmesi ve <div id="menuP" hidden> menü paneli.
// "hidden" özelliği varsa panel görünmez; JS bu özelliği açıp kapatır.
// Menü şu durumlarda kapanır: bir linke tıklanınca, menü dışına tıklanınca,
// Esc tuşuna basılınca ve ekran 1040px'ten genişleyince.
// =====================================================================
(function () {
  var b = document.getElementById("menuB"), p = document.getElementById("menuP");
  if (!b || !p) return;                            // sayfada yoksa hiçbir şey yapma

  // set(true) → aç, set(false) → kapat.
  // aria-expanded ve aria-label ekran okuyucular (görme engelliler) içindir; CSS de ☰ → ✕ dönüşümünü buna bakarak yapar.
  function set(o) {
    p.hidden = !o;
    b.setAttribute("aria-expanded", o ? "true" : "false");
    b.setAttribute("aria-label", o ? "Menüyü kapat" : "Menüyü aç");
  }

  // Düğmeye tıklayınca: kapalıysa aç, açıksa kapat.
  // stopPropagation → bu tıklama aşağıdaki "sayfanın herhangi bir yerine tıklandı" dinleyicisine ulaşmasın.
  b.addEventListener("click", function (e) { e.stopPropagation(); set(p.hidden); });
  // Menüdeki bir linke tıklanınca menüyü kapat (sayfa o bölüme kayar).
  p.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
  // Menünün dışına tıklanınca kapat.
  document.addEventListener("click", function (e) { if (!p.hidden && !p.contains(e.target)) set(false); });
  // Esc tuşu: kapat ve klavye odağını düğmeye geri ver.
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !p.hidden) { set(false); b.focus(); } });
  // Ekran genişleyip masaüstü menüsü göründüyse mobil menüyü kapat.
  window.addEventListener("resize", function () { if (window.innerWidth >= 1040) set(false); });
})();

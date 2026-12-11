// =====================================================================
// AÇIK / KOYU TEMA DÜĞMESİ
// ---------------------------------------------------------------------
// Açık tema seçilince <html data-theme="light"> olur; CSS'teki :root[data-theme="light"]
// kuralları renkleri değiştirir. Koyu temada bu özellik hiç yoktur.
// Seçim tarayıcının hafızasına (localStorage) yazılır: ziyaretçi siteye tekrar gelince aynı tema açılır.
// =====================================================================
(function () {
  var b = document.getElementById("themeT");
  if (!b) return;
  var KEY = "dm-theme", root = document.documentElement;   // root = <html> etiketi

  // localStorage bazı durumlarda (gizli sekme, kapalı çerezler) hata verebilir.
  // try/catch → hata olursa site çökmesin, sadece tema hatırlanmasın.
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  // Temayı sayfaya uygula ve düğmenin açıklamasını güncelle.
  function apply(t) {
    if (t === "light") root.setAttribute("data-theme", "light"); else root.removeAttribute("data-theme");
    b.setAttribute("aria-pressed", t === "light" ? "true" : "false");
    b.setAttribute("title", t === "light" ? "Koyu temaya geç" : "Açık temaya geç");
  }

  apply(get() === "light" ? "light" : "dark");   // sayfa açılırken: hatırlanan tema (yoksa koyu)
  b.addEventListener("click", function () {      // düğmeye basınca: diğer temaya geç ve hatırla
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    apply(next);
    set(next);
  });
})();

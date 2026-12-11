// =====================================================================
// PARÇA SOR PANELİ: telefonda alttan açılan çekmece
// ---------------------------------------------------------------------
// Masaüstünde "Parça sor" paneli (#iletisim) sayfada sağ sütunda durur; linkler oraya kaydırır.
// 900px ve altında ise panel gizli bir çekmecedir:
//   - Motor kodları bölümü (#aileler) ekrandayken altta bir çubuk (#fdBar) belirir.
//   - Çubuktaki düğmeye ya da herhangi bir "#iletisim" linkine basınca çekmece açılır.
//   - ✕, arkadaki karartma (#fdBd) veya Esc ile kapanır.
// =====================================================================
(function () {
  var ask = document.getElementById("iletisim"), bd = document.getElementById("fdBd"), bar = document.getElementById("fdBar"),
      barT = document.getElementById("fdBarT"), barB = document.getElementById("fdBarB"), x = document.getElementById("fdX"),
      selEl = document.getElementById("fdSel"), fin = document.getElementById("aileler");
  if (!ask) return;

  function mob() { return window.innerWidth <= 900; }   // çekmece düzeni mi?

  // Çekmeceyi aç. Masaüstündeyse sadece panele kaydır.
  function open() {
    if (!mob()) { ask.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    ask.classList.add("open");                     // CSS paneli yukarı kaydırır
    bd.hidden = false;
    // requestAnimationFrame → bir sonraki ekran çiziminde "on" ekle; böylece karartma geçişli (fade) gelir.
    requestAnimationFrame(function () { bd.classList.add("on"); });
    document.body.classList.add("fd-lock");        // arkadaki sayfa kaymasın
    try { x.focus({ preventScroll: true }); } catch (e) {}
  }

  // Çekmeceyi kapat. Karartma 300ms'lik solma animasyonu bitince tamamen gizlenir.
  function close() {
    ask.classList.remove("open");
    bd.classList.remove("on");
    document.body.classList.remove("fd-lock");
    setTimeout(function () { if (!ask.classList.contains("open")) bd.hidden = true; }, 300);
    try { barB.focus({ preventScroll: true }); } catch (e) {}
  }

  x.addEventListener("click", close);
  bd.addEventListener("click", close);
  barB.addEventListener("click", open);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && ask.classList.contains("open")) close(); });
  // Sayfadaki herhangi bir "#iletisim" linki telefonda kaydırmak yerine çekmeceyi açsın.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#iletisim"]');
    if (!a || !mob()) return;
    e.preventDefault();                            // linkin normal davranışını (kaydırma) durdur
    open();
  });
  // Telefon yan çevrilip ekran genişlerse çekmeceyi sıfırla.
  window.addEventListener("resize", function () {
    if (!mob()) { ask.classList.remove("open"); bd.hidden = true; bd.classList.remove("on"); document.body.classList.remove("fd-lock"); }
  });

  // Alt çubuktaki yazı: seçilen motor kodu (yoksa "Henüz seçmediniz").
  // MutationObserver → panelde seçilen motor değişince (HTML değişince) sync() kendiliğinden çalışır.
  function sync() { var c = selEl && selEl.querySelector(".fd-selcode"); barT.textContent = c ? c.textContent : "Henüz seçmediniz"; }
  if (selEl && window.MutationObserver) new MutationObserver(sync).observe(selEl, { childList: true });
  sync();

  // Alt çubuk yalnızca: motor kodları bölümü ekrandayken + telefonda + çekmece kapalıyken görünür.
  var vis = false;
  function upd() {
    var on = vis && mob() && !ask.classList.contains("open");
    bar.classList.toggle("show", on);
    document.body.classList.toggle("has-bar", on);   // CSS yüzen WhatsApp düğmesini çubuğun üstüne çıkarır
  }
  if (fin && window.IntersectionObserver) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; upd(); }, { threshold: 0.05 }).observe(fin);
  window.addEventListener("resize", upd);
  setInterval(upd, 400);                           // emniyet: her 0,4 saniyede bir de kontrol et
})();

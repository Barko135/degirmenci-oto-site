// =====================================================================
// SİTE AYARI + 3B MOTOR BÖLÜMÜNÜN KAYDIRMA KONTROLÜ + PARÇA SOR MESAJI
// ---------------------------------------------------------------------
// Bu dosyada üç şey var:
//   1. WA_NUMBER: sitedeki bütün WhatsApp linklerinin gittiği numara (tek yerden değişir).
//   2. Kaydırma kontrolü: kullanıcı 3B motor bölümünde aşağı kaydırdıkça hangi katmanın
//      anlatılacağını hesaplar (0'dan 4'e, 5 katman) ve ekrandaki her şeyi ona göre günceller.
//      Modelin kendisini js/motor-3d.js çizer; bu dosya ona "şu katmanı göster" der.
//   3. Parça sor formu: forma yazılanları toplayıp WhatsApp mesajı linkini hazırlar.
// =====================================================================

// Kendi WhatsApp numaranızı ülke koduyla, boşluksuz yazın. Örnek: 905551234567
// "var" ile fonksiyon dışında tanımlandığı için GLOBAL'dir: diğer dosyalar da kullanır.
var WA_NUMBER = "905366187888";

(function () {
  // ---------------- 2. KAYDIRMA KONTROLÜ ----------------
  var sec = document.querySelector(".eng");                            // bölümün kendisi
  var layers = [].slice.call(document.querySelectorAll(".ly"));        // yedek SVG çizimdeki katmanlar
  var items = [].slice.call(document.querySelectorAll(".stages li"));  // soldaki katman listesi
  var guides = document.querySelector(".guides");
  var meter = document.querySelector(".meter i");                      // ilerleme çubuğu
  // Kullanıcı işletim sisteminde "hareketi azalt" seçtiyse animasyon yerine her şeyi sabit göster.
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var GAP = 50, ticking = false;

  // Son çizilen durum. Değişmediyse boşuna yeniden çizmeyiz (telefonda akıcılık için önemli).
  var lastE = -1, lastIdx = -1;
  // 3B model yüklenince motor-3d.js bunu çağırır: "hafızayı sil, şimdiki durumu baştan çiz".
  window.__engForce = function () { lastE = -1; lastIdx = -1; render(); };

  // Kaydırma konumuna göre ekranı güncelle.
  //   e   = 0…1 arası ilerleme (0: bölümün başı, 1: sonu)
  //   idx = 0…4 arası, şu an anlatılan katmanın numarası
  function render() {
    ticking = false;
    var rc = sec.getBoundingClientRect();
    if (lastE >= 0 && (rc.bottom < -50 || rc.top > window.innerHeight + 50)) return;  // ekranda değilken 3D'yi yeniden çizme
    var e = 1, idx = 4;
    sec.classList.toggle("static", reduce.matches);
    if (!reduce.matches) {
      var span = sec.offsetHeight - window.innerHeight;     // bölümde kaydırılabilecek toplam mesafe
      var p = Math.min(1, Math.max(0, -rc.top / span));      // ne kadarı kaydırıldı (0…1)
      e = Math.min(1, Math.max(0, (p - 0.06) / 0.88));       // baştaki ve sondaki %6'lık boşluk hariç
      idx = Math.min(4, Math.floor(e * 5));                  // 5 eşit dilim → 0,1,2,3,4
    }
    if (Math.abs(e - lastE) < 0.002 && idx === lastIdx) return;   // neredeyse hiç değişmediyse dur
    // Yedek SVG çizimde katmanları birbirinden ayır (patlatılmış görünüm) ve seçili olanı parlat.
    layers.forEach(function (g, i) {
      g.style.transform = "translateY(" + (e * GAP * i) + "px)";
      g.classList.toggle("on", !reduce.matches && i === idx);
    });
    lastE = e; lastIdx = idx;
    items.forEach(function (li, i) { li.classList.toggle("on", i === idx); });
    guides.style.opacity = e;
    meter.style.width = (e * 100) + "%";
    ui(e, idx);
    sec.classList.toggle("started", e > 0.04);
    if (window.__eng3d) window.__eng3d.update(e, idx, reduce.matches);   // 3B model yüklüyse ona da haber ver
  }

  // Alttaki ‹ • • • › kontrolleri ve "Kaydırın" ipucu
  var cur = 0, dots = [].slice.call(document.querySelectorAll(".eng-ctrl .dots button"));
  var count = document.querySelector(".eng-ctrl .count"), cue = document.querySelector(".eng-cue");
  var prevB = document.querySelector(".eng-prev"), nextB = document.querySelector(".eng-next");
  function ui(e, idx) {
    cur = idx;
    dots.forEach(function (b, i) { b.classList.toggle("on", i === idx); });
    if (count) count.textContent = (idx + 1) + " / 5";
    if (prevB) prevB.disabled = idx <= 0;          // ilk katmandaysa ‹ pasif
    if (nextB) nextB.disabled = idx >= 4;          // son katmandaysa › pasif
    if (cue) {
      // İpucu yalnızca başta ve sonda görünür
      cue.classList.toggle("show", !reduce.matches && (e < 0.04 || e > 0.96));
      cue.firstElementChild.textContent = e < 0.04 ? "Kaydırın, motor parçalarına ayrılsın" : "Devam etmek için kaydırın";
    }
  }
  // i. katmana git: sayfayı o katmanın dilimine denk gelen yere kaydır (render'daki hesabın tersi).
  function go(i) {
    i = Math.max(0, Math.min(4, i));
    if (reduce.matches) { items[i].scrollIntoView({ block: "center" }); return; }
    var top = sec.getBoundingClientRect().top + window.pageYOffset, span = sec.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (0.06 + ((i + 0.5) / 5) * 0.88) * span, behavior: "smooth" });
  }
  dots.forEach(function (b, i) { b.addEventListener("click", function () { go(i); }); });
  if (prevB) prevB.addEventListener("click", function () { go(cur - 1); });
  if (nextB) nextB.addEventListener("click", function () { go(cur + 1); });
  [].forEach.call(document.querySelectorAll(".eng-tag"), function (t) { t.addEventListener("click", function () { go(parseInt(t.getAttribute("data-i"), 10)); }); });

  // Kaydırma olayı saniyede onlarca kez gelir. requestAnimationFrame ile ekran başına en fazla
  // bir kez çizeriz ("ticking" bayrağı: zaten bir çizim sırada mı?).
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(render); } }
  window.addEventListener("scroll", onScroll, { passive: true });   // passive → tarayıcı kaydırmayı beklemeden yapar
  window.addEventListener("resize", onScroll);

  // Logodaki dönen pervane (SVG animasyonu): "hareketi azalt" açıksa durdur.
  var lgs = [].slice.call(document.querySelectorAll("svg.logo, svg.logo-sm"));
  function motion() { lgs.forEach(function (s) { if (reduce.matches) s.pauseAnimations(); else s.unpauseAnimations(); }); }
  motion();
  if (reduce.addEventListener) reduce.addEventListener("change", motion);
  render();

  // ---------------- 3. PARÇA SOR MESAJI ----------------
  // Formdaki her değişiklikte "WhatsApp'tan gönder" düğmesinin (#wa) linki yeniden hazırlanır.
  // Mesaj satır satır kurulur; \n = yeni satır. Boş bırakılan alanlar mesaja girmez.
  var vin = document.getElementById("vin"), part = document.getElementById("part"), wa = document.getElementById("wa");
  function link() {
    var msg = "Merhaba, Mercedes’im için parça arıyorum.";
    if (window.__fdSel) msg += "\nMotor: " + window.__fdSel;            // seçilen motor (js/motor-bulucu.js yazar)
    if (part.value.trim()) msg += "\nParça: " + part.value.trim();
    var pn = document.getElementById("partno"), cm = document.getElementById("carm"), cy = document.getElementById("cary");
    if (pn && pn.value.trim()) msg += "\nOEM no: " + pn.value.trim().toUpperCase();
    if (cm && cy && (cm.value.trim() || cy.value.trim())) msg += "\nAraç: " + [cm.value.trim(), cy.value.trim()].filter(Boolean).join(" ");
    if (vin.value.trim()) msg += "\nŞasi no: " + vin.value.trim().toUpperCase();
    if (window.__fdExtra) msg += window.__fdExtra();                    // ek seçenekler (js/parca-sor-secenekler.js)
    wa.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
  }
  vin.addEventListener("input", link);
  part.addEventListener("input", link);
  ["partno", "carm", "cary"].forEach(function (id) { var el = document.getElementById(id); if (el) el.addEventListener("input", link); });
  link();
  // 3B bölümündeki "Bu parçayı sor" düğmeleri (data-part="Silindir kapağı" gibi) parça alanını doldurur.
  [].forEach.call(document.querySelectorAll("[data-part]"), function (a) { a.addEventListener("click", function () { part.value = a.getAttribute("data-part"); part.dispatchEvent(new Event("input")); }); });
})();

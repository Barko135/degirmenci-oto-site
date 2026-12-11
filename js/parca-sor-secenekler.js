// =====================================================================
// PARÇA SOR FORMUNUN SEÇENEK ÇİPLERİ
// ---------------------------------------------------------------------
// Formdaki çip düğmelerini JS ile üretir ve seçimleri WhatsApp mesajına ekler:
//   #fdQuick → hızlı parça seçimi (Turbo, Enjektör, …): tıklanınca "Parça" alanına yazılır
//   #stCond, #stDel, #ftyp, #fpay → tekli seçim (aynı grupta yalnızca biri seçili olabilir)
//   #fopt → çoklu seçim (Fotoğrafım var, Montaj da istiyorum, …)
// window.__fdExtra fonksiyonu bu seçimleri mesaj satırlarına çevirir; js/motor-ve-mesaj.js çağırır.
// =====================================================================
(function () {
  var cond = "", del = "", typ = "", pay = "", opts = [];   // şu anki seçimler
  var part = document.getElementById("part");
  if (!part) return;
  function $(id) { return document.getElementById(id); }   // kısayol: $("qty") = document.getElementById("qty")
  // esc: metni HTML içine güvenle yazmak için özel karakterleri kaçır (< → &lt; …).
  // Böylece bir metin yanlışlıkla HTML etiketi gibi yorumlanmaz.
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // sync: "Parça" alanında input olayı tetikle → WhatsApp linki yeniden hazırlanır.
  function sync() { part.dispatchEvent(new Event("input")); }

  // ---- Hızlı parça çipleri ----
  var QUICK = ["Silindir kapağı", "Piston seti", "Turbo", "Enjektör", "Yağ pompası", "Krank mili", "Zincir seti", "Conta takımı"];
  // Her isim için bir <button class="chip"> üret, hepsini birleştirip kutunun içine yaz.
  $("fdQuick").innerHTML = QUICK.map(function (q) { return '<button type="button" class="chip" aria-pressed="false" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join("");
  // Tek dinleyici bütün çipleri yönetir (olay yetkilendirme / event delegation):
  // tıklanan yerden en yakın .chip'i bulur.
  $("fdQuick").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".chip") : null;
    if (!b) return;
    part.value = b.getAttribute("data-q");
    sync();
    [].forEach.call($("fdQuick").children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
  });
  // Kullanıcı "Parça" alanına elle yazarsa: yazdığı bir çiple aynıysa o çip seçili görünsün.
  part.addEventListener("input", function () { [].forEach.call($("fdQuick").children, function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-q") === part.value ? "true" : "false"); }); });

  // ---- Tekli seçim çipleri ----
  // single(kutu id, seçenekler, seçilince çağrılacak fonksiyon). Seçili çipe tekrar basınca seçim kalkar.
  function single(id, items, set) {
    var el = $(id);
    el.innerHTML = items.map(function (c) { return '<button type="button" class="chip" aria-pressed="false" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join("");
    el.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".chip") : null;
      if (!b) return;
      var on = b.getAttribute("aria-pressed") !== "true";
      [].forEach.call(el.children, function (x) { x.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", on ? "true" : "false");
      set(on ? b.getAttribute("data-c") : "");
      sync();
    });
  }
  single("stCond", ["Sıfır", "Çıkma", "Fark etmez"], function (v) { cond = v; });
  single("stDel", ["Bugün", "Bu hafta", "Henüz belli değil"], function (v) { del = v; });
  single("ftyp", ["Orijinal (OEM)", "Muadil (ithal)", "Fark etmez"], function (v) { typ = v; });
  single("fpay", ["Nakit", "Havale / EFT", "Kart"], function (v) { pay = v; });

  // ---- Birden çok seçilebilen ek seçenekler: [çip etiketi, WhatsApp satırı] ----
  (function () {
    var el = $("fopt");
    el.innerHTML = [["Fotoğrafım var", "Fotoğraf: var (WhatsApp’ta ekleyeceğim)"], ["Eski parça takası", "Eski parça: takas istiyorum"], ["Montaj da istiyorum", "Montaj: istiyorum"], ["Garanti bilgisi", "Garanti: bilgi istiyorum"]]
      .map(function (c) { return '<button type="button" class="chip" aria-pressed="false" data-m="' + esc(c[1]) + '">' + esc(c[0]) + '</button>'; }).join("");
    el.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".chip") : null;
      if (!b) return;
      var m = b.getAttribute("data-m"), on = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      opts = opts.filter(function (x) { return x !== m; });   // önce listeden çıkar…
      if (on) opts.push(m);                                    // …seçildiyse yeniden ekle
      sync();
    });
  })();
  $("qty").addEventListener("input", sync);   // adet alanı

  // Mesaja eklenecek satırları üretir. Hiç seçim yoksa boş metin döner.
  window.__fdExtra = function () {
    var l = [], q = parseInt($("qty").value, 10);
    if (q > 1) l.push("Adet: " + q);
    if (cond) l.push("Parça durumu: " + cond);
    if (del) l.push("Geliş zamanı: " + del);
    if (typ) l.push("Parça türü: " + typ);
    if (pay) l.push("Ödeme: " + pay);
    opts.forEach(function (o) { l.push(o); });
    return l.length ? "\n" + l.join("\n") : "";
  };
  sync();
})();

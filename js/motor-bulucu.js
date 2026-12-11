// =====================================================================
// MOTOR KODU BULUCU (#aileler bölümü)
// ---------------------------------------------------------------------
// Mercedes motor kodlarının listesini kart olarak gösterir. Kullanıcı:
//   - arama kutusuna yazarak (#fdq),
//   - yakıt (Dizel/Benzin) ve silindir düzeni (4 Sıralı, V6, …) çipleriyle filtreleyebilir,
//   - bir karta tıklayarak motoru seçer → "Parça sor" panelinde ve WhatsApp mesajında görünür.
// İlk 12 kart gösterilir, "Daha fazla göster" ile 12'şer artar.
// =====================================================================
(function () {
  // Motor listesi: [kod, yakıt, hacim, düzen, uyumlu model aileleri]. Yeni motor eklemek için listeye bir satır ekleyin.
  var E = [
    ["OM601", "Dizel", "2.0 L", "4 Sıralı", "190, 200 D"], ["OM602", "Dizel", "2.5 L", "5 Sıralı", "190, E 250 D, G-Serisi"],
    ["OM603", "Dizel", "3.0 L", "6 Sıralı", "E 300 D, S 300 SD"], ["OM604", "Dizel", "2.2 L", "4 Sıralı", "C 220 D"],
    ["OM605", "Dizel", "2.5 L", "5 Sıralı", "C 250 D, E 250 D"], ["OM606", "Dizel", "3.0 L", "6 Sıralı", "C 300 TD, E 300 D"],
    ["OM611", "Dizel", "2.2 L", "4 Sıralı", "C, E CDI, Sprinter"], ["OM612", "Dizel", "2.7 L", "5 Sıralı", "C, E, ML, Sprinter"],
    ["OM613", "Dizel", "3.2 L", "6 Sıralı", "E 320 CDI, S 320 CDI"], ["OM646", "Dizel", "2.1 L", "4 Sıralı", "C, E, Vito, Sprinter"],
    ["OM642", "Dizel", "3.0 L", "V6", "E, S, ML/GLE, GL/GLS, Sprinter"], ["OM651", "Dizel", "2.1 L", "4 Sıralı", "C, E, GLC, Vito, Sprinter"],
    ["OM654", "Dizel", "2.0 L", "4 Sıralı", "C, E, GLC, GLE"], ["OM656", "Dizel", "2.9 L", "6 Sıralı", "S, E, GLE, G"],
    ["OM628", "Dizel", "4.0 L", "V8", "S 400 CDI"], ["M102", "Benzin", "2.3 L", "4 Sıralı", "190 E, 230 E"],
    ["M103", "Benzin", "3.0 L", "6 Sıralı", "300 E, 300 CE"], ["M104", "Benzin", "2.8–3.2 L", "6 Sıralı", "C, E, SL"],
    ["M111", "Benzin", "2.0–2.3 L", "4 Sıralı", "C, E, CLK, SLK"], ["M112", "Benzin", "2.4–3.7 L", "V6", "C, E, ML, SLK, CLK"],
    ["M113", "Benzin", "4.3–5.5 L", "V8", "E, S, ML, CLK, G"], ["M119", "Benzin", "4.2–5.6 L", "V8", "S, SL, E 500"],
    ["M120", "Benzin", "6.0 L", "V12", "S 600, SL 600"], ["M137", "Benzin", "5.8 L", "V12", "S 600, CL 600"],
    ["M270", "Benzin", "1.6–2.0 L", "4 Sıralı", "A, B, CLA, GLA"], ["M271", "Benzin", "1.8 L", "4 Sıralı", "C, E, CLK, SLK"],
    ["M272", "Benzin", "2.5–3.5 L", "V6", "C, E, S, ML, SLK"], ["M273", "Benzin", "4.7–5.5 L", "V8", "S, E, ML, CLS"],
    ["M274", "Benzin", "2.0 L", "4 Sıralı", "C, E, GLC, SLC"], ["M276", "Benzin", "3.0–3.5 L", "V6", "C, E, S, CLS, GLE"],
    ["M278", "Benzin", "4.7 L", "V8", "S, E, CLS, GLE"], ["M256", "Benzin", "3.0 L", "6 Sıralı", "S, E, CLS, GLE"],
    ["M260", "Benzin", "2.0 L", "4 Sıralı", "A, B, CLA, GLA"], ["M264", "Benzin", "2.0 L", "4 Sıralı", "C, E, GLC"], ["M254", "Benzin", "1.5–2.0 L", "4 Sıralı", "C, E, GLC"],
    ["M282", "Benzin", "1.4 L", "4 Sıralı", "A, B, CLA"], ["M133", "Benzin", "2.0 L", "4 Sıralı", "A 45, CLA 45, GLA 45 AMG"],
    ["M139", "Benzin", "2.0 L", "4 Sıralı", "A 45, CLA 45 AMG"], ["M177", "Benzin", "4.0 L", "V8", "C 63, E 63, G 63, GT AMG"],
    ["M178", "Benzin", "4.0 L", "V8", "AMG GT"]];
  var LAYS = ["4 Sıralı", "5 Sıralı", "6 Sıralı", "V6", "V8", "V12"], STEP = 12;   // STEP: bir seferde gösterilen kart sayısı

  // Sayfadaki öğeler
  var list = document.getElementById("fdList");
  if (!list) return;
  var qEl = document.getElementById("fdq"), fuelEl = document.getElementById("fdFuel"), layEl = document.getElementById("fdLay");
  var cntEl = document.getElementById("fdCount"), resetB = document.getElementById("fdReset"), moreB = document.getElementById("fdMore");
  var selEl = document.getElementById("fdSel"), partEl = document.getElementById("part"), panel = document.getElementById("iletisim");

  // Durum (state): şu anki filtreler, kaç kart gösterildiği ve seçili motorun sırası (-1 = seçim yok)
  var fuel = "Tümü", lay = "Tümü", query = "", shown = STEP, sel = -1;

  // HTML'e güvenle yazmak için özel karakterleri kaçır (bkz. parca-sor-secenekler.js)
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // Aramayı kolaylaştırmak için metni sadeleştir: aksanları ve ı→i, küçük harf, boşluk/tire/nokta yok.
  // Böylece "om 651", "OM-651", "om651" hepsi aynı sonucu bulur.
  function norm(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").toLowerCase().replace(/[\s\-._,–]/g, ""); }
  // Bir filtre kutusunun çiplerini çiz; şu an seçili olan (cur) aria-pressed="true" olur.
  function chips(el, items, cur, key) {
    el.innerHTML = items.map(function (c) { return '<button type="button" class="chip" aria-pressed="' + (c === cur) + '" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join("");
  }
  // Filtrelere uyan motorları döndür. Her birinin listedeki sırası (i) da saklanır, seçim için lazım.
  function filtered() {
    var nq = norm(query);
    return E.map(function (e, i) { return { e: e, i: i }; }).filter(function (o) {
      var e = o.e;
      return (fuel === "Tümü" || e[1] === fuel) && (lay === "Tümü" || e[3] === lay) && (!nq || norm(e.join(" ")).indexOf(nq) >= 0);
    });
  }
  // Ekrana çiz: çipler, kartlar, sayaç, "Daha fazla göster" ve "Filtreleri temizle" düğmeleri.
  // Bu dosyadaki yaklaşım basit: durum değişince her şeyi baştan çiz.
  function render() {
    var f = filtered(), part = f.slice(0, shown);
    chips(fuelEl, ["Tümü", "Dizel", "Benzin"], fuel);
    chips(layEl, ["Tümü"].concat(LAYS), lay);
    list.innerHTML = part.length ? part.map(function (o) {
      var e = o.e;
      return '<li><button type="button" class="fd-card" data-i="' + o.i + '" aria-pressed="' + (o.i === sel) + '"><span class="fd-code">' + esc(e[0]) + '</span><span class="fd-fuel">' + esc(e[1]) + '</span><span class="fd-spec">' + esc(e[2]) + ' · ' + esc(e[3]) + '</span><span class="fd-models">' + esc(e[4]) + '</span></button></li>';
    }).join("") : '<li class="fd-empty-list">Aradığınız kodla eşleşen motor yok. Şasi numaranızı yazın, motor kodunu biz bulalım.</li>';
    cntEl.textContent = f.length + " motor" + (f.length > part.length ? " · " + part.length + " tanesi gösteriliyor" : "");
    var left = f.length - part.length;
    moreB.hidden = left <= 0;
    moreB.textContent = "Daha fazla göster (" + Math.min(STEP, left) + " motor daha)";
    resetB.hidden = !(fuel !== "Tümü" || lay !== "Tümü" || query);
  }
  // Sağdaki panelde seçili motorun özetini göster ve WhatsApp mesajı için window.__fdSel'e yaz.
  function paintSel() {
    if (sel < 0) {
      selEl.innerHTML = '<div class="fd-empty"><b>Motorunuzu seçin</b><span>Soldan bir motor kodu seçin ya da doğrudan şasi numaranızı yazın.</span></div>';
      window.__fdSel = "";
    } else {
      var e = E[sel];
      selEl.innerHTML = '<div class="fd-selcode">' + esc(e[0]) + '</div><div class="fd-selspec">' + esc(e[2]) + ' · ' + esc(e[3]) + ' · ' + esc(e[1]) + '</div><div class="fd-selmod">' + esc(e[4]) + '</div><button type="button" class="fd-clear">Seçimi kaldır</button>';
      window.__fdSel = e[0] + " (" + e[2] + ", " + e[3] + ", " + e[1] + ")";   // örn. "OM651 (2.1 L, 4 Sıralı, Dizel)"
    }
    if (partEl) partEl.dispatchEvent(new Event("input"));   // WhatsApp linkini güncelle
  }
  function reflow() { shown = STEP; render(); }   // filtre değişince listeyi baştan (12 kartla) göster

  // ---- Olaylar ----
  fuelEl.addEventListener("click", function (ev) { var b = ev.target.closest(".chip"); if (!b) return; fuel = b.getAttribute("data-c"); reflow(); });
  layEl.addEventListener("click", function (ev) { var b = ev.target.closest(".chip"); if (!b) return; lay = b.getAttribute("data-c"); reflow(); });
  qEl.addEventListener("input", function () { query = qEl.value; reflow(); });
  resetB.addEventListener("click", function () { fuel = "Tümü"; lay = "Tümü"; query = ""; qEl.value = ""; reflow(); });
  moreB.addEventListener("click", function () { shown += STEP; render(); });
  // Karta tıklayınca seç; seçili karta yeniden tıklayınca seçimi kaldır.
  list.addEventListener("click", function (ev) {
    var b = ev.target.closest(".fd-card");
    if (!b) return;
    var i = parseInt(b.getAttribute("data-i"), 10);
    sel = (sel === i) ? -1 : i;
    render();
    paintSel();
  });
  selEl.addEventListener("click", function (ev) { if (ev.target.closest(".fd-clear")) { sel = -1; render(); paintSel(); } });

  render();
  paintSel();
})();

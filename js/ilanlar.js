// =====================================================================
// İLANLAR BÖLÜMÜ (#ilanlar): sahibinden mağazasındaki ilanları kart olarak gösterir
// ---------------------------------------------------------------------
// İki grup var:
//   m = Motorlar       → js/motor-ilanlari.js dosyasındaki MOTOR_ILANLARI dizisi (sayfayla birlikte gelir)
//   p = Yedek parçalar → assets/parcalar.json (500+ ilan; sayfa açıldıktan sonra boş bir anda indirilir)
// Kullanıcı sekme, kategori çipi ve arama kutusuyla filtreler; render() kartları baştan çizer.
//
// İki görünüm (css/ilanlar.css ile aynı sınır, 600px):
//   600px ve üstü → sayfalı vitrin: show() ve goPage(), oklar / sürükleme / klavye okları ile sayfa değişir
//   599px ve altı → yana kaydırılan karusel: frame() her kaydırmada ortadaki kartı bulur;
//                   kartlar 20'şer eklenir (appendMore), yoksa 500 kart telefonu donduruyordu
//
// Not: bu dosya diğerlerinden önce yazıldı; bazı değişken adları kısa:
//   SRC = şu anki grubun ilanları, cur = seçili çip, pg/per/pages = sayfa no / sayfa başına kart / sayfa sayısı,
//   bi = mobilde ortadaki kartın sırası, gm = "ekran 600px ve üstü mü?" sorgusu
// =====================================================================
(function(){
  // Mağaza bağlantısı (sahibinden.com mağaza sayfası). Boşsa "Tüm ilanlarımız" düğmesi gizli kalır.
  var STORE = "https://degirmenciotomotivyedekparca.sahibinden.com/";
  // İlanlar: t=başlık, cat=tür, code=motor kodu, fit=uyumlu modeller, cond=durum, price=fiyat, no=ilan no, url=ilan bağlantısı, img=görsel
  var LISTINGS = MOTOR_ILANLARI;
  var rail = document.getElementById("adsRail"), track = document.getElementById("adsTrack");
  if (!rail || !track) return;
  var chipsEl = document.querySelector(".chips"), prev = document.getElementById("adsPrev"), next = document.getElementById("adsNext");
  var cnt = document.getElementById("adsCount"), prog = document.getElementById("adsProg"), all = document.getElementById("adsAll");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)"), gm = window.matchMedia("(min-width:600px)"), cur = "Tümü", cards = [], bi = 0, tick = false;
  var mq4 = window.matchMedia("(min-width:1100px)"), mq3 = window.matchMedia("(min-width:900px)"), pg = 0, per = 2, pages = 1;
  // Ekran genişliğine göre bir sayfada kaç kart: 1100px+ → 4, 900px+ → 3, diğer → 2
  function perPage(){ return mq4.matches ? 4 : mq3.matches ? 3 : 2; }
  // Fotoğrafı olmayan (ya da yüklenemeyen) ilanlarda gösterilen motor çizimi
  var ICON = '<svg viewBox="0 0 140 90" fill="none" stroke="#C9CCD2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="22" y="28" width="96" height="44" rx="8"/><rect x="34" y="14" width="72" height="14" rx="5"/><circle cx="46" cy="50" r="9"/><circle cx="70" cy="50" r="9"/><circle cx="94" cy="50" r="9"/><path d="M22 60H8M118 60h14"/><circle cx="8" cy="60" r="3"/><circle cx="132" cy="60" r="3"/></svg>';
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  // Bu ilanı soran hazır WhatsApp mesajının linki
  function wa(l){
    var m = "Merhaba, sahibinden’deki “" + l.t + "” ilanı hakkında bilgi almak istiyorum." + (l.no ? " İlan no: " + l.no : "");
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(m);
  }
  if (STORE && all) { all.href = STORE; all.hidden = false; }
  // Gruplar: m = motorlar (LISTINGS, sayfada), p = yedek parçalar (assets/parcalar.json, sekme açılınca yüklenir)
  var PREFIX = "https://www.sahibinden.com/ilan/yedek-parca-aksesuar-donanim-tuning-otomotiv-ekipmanlari-yedek-parca-";
  var PCATS = ["Turbo ve hava", "Şanzıman ve aktarma", "Kaporta ve iç donanım", "Krank, eksantrik, piston", "Yağlama ve soğutma", "Silindir kapağı ve blok", "Elektrik ve klima", "Yakıt ve enjeksiyon", "Diğer parçalar"];
  var group = "m", SRC = LISTINGS, PARTS = null, query = "";
  var segM = document.getElementById("adsSegM"), segP = document.getElementById("adsSegP"), qEl = document.getElementById("adsQ");
  var emptyEl = document.getElementById("adsEmpty"), emptyWa = document.getElementById("adsEmptyWa");
  document.getElementById("adsNM").textContent = LISTINGS.length;
  // sahibinden fotoğraf adresi ilan numarasının son 6 hanesinden üretilir:
  //   ilan 1345744752 → .../photos/74/47/52/x5_1345744752<ek>.avif
  function img6(n, s){ var d = n.slice(-6); return "https://i0.shbdn.com/photos/" + d.slice(0, 2) + "/" + d.slice(2, 4) + "/" + d.slice(4) + "/x5_" + n + s + ".avif"; }
  // parcalar.json dosyayı küçük tutmak için tek harfli anahtarlar kullanır (c, t, k, …);
  // expand() bunları motor ilanlarıyla aynı uzun adlara çevirir. Böylece kart çizen kod iki grup için de aynıdır.
  function expand(p){ return { cat: p.c, t: p.t, code: p.k, pno: p.p, fit: p.f, cond: p.d, price: p.r + " ₺", no: p.n, url: PREFIX + p.u + "-" + p.n + "/detay", img: img6(p.n, p.s), part: true }; }
  // Yedek parça ilanlarını bir kez indir; sonraki çağrılarda hafızadakini (PARTS) ver.
  // Promise: "ileride gelecek sonuç". .then(…) sonuç gelince çalışır.
  function loadParts(){
    if (PARTS) return Promise.resolve(PARTS);
    return fetch("assets/parcalar.json?v=2ac9898").then(function(r){ if (!r.ok) throw 0; return r.json(); })
      .then(function(a){ PARTS = a.map(expand); return PARTS; });
  }
  // Arama için metni sadeleştir (küçük harf, aksansız, boşluk/nokta/tire yok) ve ilan eşleşiyor mu bak.
  // Başlık, motor kodu, parça no, uyumlu modeller, kategori ve ilan no içinde aranır.
  function norm(s){ return String(s || "").toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[\s.\-_,/()]/g, ""); }
  function match(l){ if (!query) return true; var q = norm(query); return norm(l.t + " " + l.code + " " + (l.pno || "") + " " + l.fit + " " + l.cat + " " + (l.no || "")).indexOf(q) >= 0; }
  // Kategori çiplerini çiz: yalnızca aramaya uyan ilanı olan kategoriler, yanlarında adetleriyle.
  function buildChips(){
    var order = group === "p" ? PCATS : ["Sıfır sandık motor", "Komple motor", "Çıkma dolu motor"];
    var counts = {}; SRC.forEach(function(l){ if (match(l)) counts[l.cat] = (counts[l.cat] || 0) + 1; });
    var total = 0; Object.keys(counts).forEach(function(k){ total += counts[k]; });
    var cats = ["Tümü"].concat(order.filter(function(c){ return counts[c]; }));
    if (cats.indexOf(cur) < 0) cur = "Tümü";
    chipsEl.innerHTML = cats.map(function(c){ var n = c === "Tümü" ? total : counts[c]; return '<button type="button" class="chip" aria-pressed="' + (c === cur) + '" data-c="' + esc(c) + '">' + esc(c) + ' <small>' + n + '</small></button>'; }).join("");
  }
  // Motorlar / Yedek parçalar sekmesi değişince. Parçalar henüz inmediyse kısa bir "yükleniyor" görünümü.
  function setGroup(g){
    if (g === group) return;
    group = g; cur = "Tümü";
    segM.setAttribute("aria-selected", g === "m"); segP.setAttribute("aria-selected", g === "p");
    rail.closest(".ads").classList.toggle("is-parts", g === "p");
    if (g === "m") { SRC = LISTINGS; buildChips(); render(0, true); return; }
    rail.classList.add("loading");
    loadParts().then(function(p){ SRC = p; document.getElementById("adsNP").textContent = p.length; rail.classList.remove("loading"); if (group === "p") { buildChips(); render(0, true); } })
      .catch(function(){ rail.classList.remove("loading"); SRC = []; buildChips(); render(0, false); });
  }
  segM.addEventListener("click", function(){ setGroup("m"); });
  segP.addEventListener("click", function(){ setGroup("p"); });
  [segM, segP].forEach(function(b, i){ b.addEventListener("keydown", function(e){ if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); var o = i ? segM : segP; o.focus(); o.click(); } }); });
  // Arama: her tuşta değil, yazmaya 160ms ara verilince çiz (debounce) → hızlı yazarken kasmaz.
  var qt = 0;
  qEl.addEventListener("input", function(){ clearTimeout(qt); qt = setTimeout(function(){ query = qEl.value.trim(); buildChips(); render(0, true); }, 160); });
  // Tarayıcı boşta kalınca parça ilanlarını arka planda indir; sekmedeki adet sayısı dolsun.
  (window.requestIdleCallback || function(f){ setTimeout(f, 1500); })(function(){ loadParts().then(function(p){ document.getElementById("adsNP").textContent = p.length; }).catch(function(){}); });
  buildChips();
  chipsEl.addEventListener("click", function(e){
    var b = e.target.closest ? e.target.closest(".chip") : null; if (!b) return;
    cur = b.getAttribute("data-c");
    [].forEach.call(chipsEl.children, function(x){ x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    render(0, true);
  });
  // Tek bir ilan kartının HTML'i. Parça ilanında "Parça no / Motor-şanzıman", motor ilanında
  // "Motor kodu / Uyumlu modeller" satırları yazılır. Bütün metinler esc() ile güvenli hale getirilir.
  function cardHTML(l){
    var spec = l.part
      ? '<dt>Parça no</dt><dd>' + esc(l.pno || "—") + '</dd><dt>Motor / şanzıman</dt><dd>' + esc(l.code || "—") + '</dd><dt>Durum</dt><dd>' + esc(l.cond || "—") + '</dd>'
      : '<dt>Motor kodu</dt><dd>' + esc(l.code || "—") + '</dd><dt>Uyumlu modeller</dt><dd>' + esc(l.fit || "—") + '</dd><dt>Durum</dt><dd>' + esc(l.cond || "—") + '</dd>';
    if (l.no) spec += '<dt>İlan no</dt><dd class="ad-no">' + esc(l.no) + '</dd>';
    return '<li class="ad"><article class="ad-in"><div class="ad-img">' + (l.img ? '<img src="' + esc(l.img) + '" alt="' + esc(l.t) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : ICON) +
      '<span class="ad-tag">' + esc(l.cat) + '</span>' + (l.sample ? '<span class="ad-tag ad-sample">Örnek</span>' : '') + '</div>' +
      '<div class="ad-body"><h3 class="ad-title">' + esc(l.t) + '</h3><dl class="ad-spec">' + spec + '</dl>' +
      '<div class="ad-price">' + (l.price ? esc(l.price) : '<small>Fiyat için yazın</small>') + '</div><div class="ad-cta">' +
      (l.url ? '<a class="s" href="' + esc(l.url) + '" target="_blank" rel="noopener" aria-label="İlanı sahibinden.com’da gör" title="İlanı sahibinden.com’da gör"><span class="shb">sahibinden.com</span></a>' : "") +
      '<a class="p" href="' + esc(wa(l)) + '" target="_blank" rel="noopener" aria-label="Bu ilanı WhatsApp’tan sor" title="Bu ilanı WhatsApp’tan sor">WhatsApp</a></div></div><span class="ad-sheen"></span></article></li>';
  }
  // Filtrelere uyan ilanları baştan çiz. first = hangi ilanın sayfası açılsın, anim = kartlar animasyonla mı gelsin.
  // Sonuç yoksa "bulunamadı" kutusu ve "WhatsApp'tan sor" düğmesi görünür.
  function render(first, anim){
    var list = SRC.filter(function(l){ return (cur === "Tümü" || l.cat === cur) && match(l); });
    emptyEl.hidden = list.length > 0; rail.hidden = list.length === 0;
    if (!list.length) emptyWa.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent("Merhaba, sitenizde bulamadım: " + (query || "parça") + ". Stokta var mı?");
    var grid = gm.matches;
    rail.setAttribute("aria-label", grid ? "İlan listesi, sayfalar halinde. Sayfa değiştirmek için sağ ve sol ok tuşları" : "İlan listesi, sağa sola kaydırın");
    prev.setAttribute("aria-label", grid ? "Önceki sayfa" : "Önceki ilan"); next.setAttribute("aria-label", grid ? "Sonraki sayfa" : "Sonraki ilan");
    mobList = list; tilted = [];
    track.innerHTML = (grid ? list : list.slice(0, MOB_STEP)).map(cardHTML).join("");
    cards = [].slice.call(track.children);
    wire(cards);
    rail.scrollLeft = 0;
    if (grid) {
      per = perPage(); pages = Math.max(1, Math.ceil(cards.length / per));
      pg = Math.min(pages - 1, Math.floor((first || 0) / per)); show(!!anim);
    } else {
      track.style.removeProperty("--p"); cards.forEach(function(c){ c.removeAttribute("inert"); }); frame();
    }
  }
  // Mobilde kartlar 20'ser eklenir (500+ kart birden telefonu donduruyordu)
  var MOB_STEP = 20, mobList = [], tilted = [], fine = window.matchMedia("(hover:hover) and (pointer:fine)");
  // Yeni eklenen kartlara davranış bağla: fotoğraf yüklenemezse çizim göster; farede imleci takip eden parlaklık.
  function wire(list){
    list.forEach(function(c){
      var im = c.querySelector(".ad-img img");
      if (im) im.addEventListener("error", function(){ im.insertAdjacentHTML("afterend", ICON); im.remove(); }, { once: true });
      if (!fine.matches) return;
      var inn = c.firstChild;
      inn.addEventListener("pointermove", function(e){ var r = inn.getBoundingClientRect(); inn.style.setProperty("--mx", (e.clientX - r.left) + "px"); inn.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    });
  }
  function appendMore(){
    var from = cards.length; if (from >= mobList.length) return;
    track.insertAdjacentHTML("beforeend", mobList.slice(from, from + MOB_STEP).map(cardHTML).join(""));
    var added = [].slice.call(track.children, from); cards = cards.concat(added); wire(added);
  }
  // ---- 600px ve üstü: sayfalı vitrin ----
  // show(): şeridi pg. sayfaya kaydır (CSS --p değişkeni), görünmeyen kartları "inert" yap
  // (klavye ve ekran okuyucu onlara gitmesin), sıradaki sayfanın fotoğraflarını önceden yükle.
  function show(anim){
    track.style.setProperty("--p", pg);
    var lo = pg * per, hi = lo + per;
    cards.forEach(function(c, i){
      var on = i >= lo && i < hi;
      if (on) c.removeAttribute("inert"); else c.setAttribute("inert", "");
      c.classList.remove("ad-enter");
      if (on && i >= lo && anim && !reduce.matches) { c.style.setProperty("--i", i - lo); void c.offsetWidth; c.classList.add("ad-enter"); }
      if (i >= lo && i < hi + per) { var im = c.querySelector("img"); if (im && im.loading !== "eager") im.loading = "eager"; }
    });
    cnt.textContent = cards.length ? (pg + 1) + " / " + pages : "0 / 0";
    prog.style.width = (cards.length ? (pg + 1) / pages * 100 : 0) + "%";
    prev.disabled = pg <= 0; next.disabled = pg >= pages - 1;
  }
  function goPage(p){
    p = Math.max(0, Math.min(pages - 1, p)); if (p === pg) return;
    pg = p; show(true);
  }
  // ---- 599px ve altı: telefon karuseli ----
  // frame(): kaydırma konumundan ortadaki kartı (best) hesapla. Ortadaki tam boy, yanındakiler
  // biraz küçük ve soluk. Akıcılık için yalnızca ortadaki ±2 karta dokunulur.
  // Sona 4 kart kala sıradaki 20 kart eklenir.
  function frame(){
    tick = false;
    if (gm.matches) return;
    if (!cards.length) { cnt.textContent = "0 / 0"; return; }
    var c0 = cards[0], w = c0.offsetWidth || 1, step = cards[1] ? cards[1].offsetLeft - c0.offsetLeft : w;
    var mid = rail.scrollLeft + rail.clientWidth / 2, base = track.offsetLeft + c0.offsetLeft + w / 2;
    var pos = (mid - base) / step, best = Math.max(0, Math.min(cards.length - 1, Math.round(pos)));
    tilted.forEach(function(c){ c.style.transform = ""; c.style.opacity = ""; c.classList.remove("on"); });
    tilted = [];
    for (var i = Math.max(0, best - 2); i <= Math.min(cards.length - 1, best + 2); i++) {
      var c = cards[i], a = Math.min(Math.abs(i - pos), 2);
      if (!reduce.matches) { c.style.transform = "scale(" + (1 - a * 0.06) + ")"; c.style.opacity = String(1 - a * 0.3); }
      tilted.push(c);
    }
    cards[best].classList.add("on");
    bi = best;
    if (best >= cards.length - 4) appendMore();
    var total = mobList.length || cards.length;
    cnt.textContent = (best + 1) + " / " + total;
    prog.style.width = (total > 1 ? best / (total - 1) * 100 : 100) + "%";
    prev.disabled = best <= 0; next.disabled = best >= total - 1;
  }
  function goTo(i){
    if (gm.matches) return;
    i = Math.max(0, Math.min(cards.length - 1, i)); var c = cards[i]; if (!c) return;
    rail.scrollTo({ left: c.offsetLeft, behavior: reduce.matches ? "auto" : "smooth" });
  }
  rail.addEventListener("scroll", function(){ if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  var rt = 0;
  window.addEventListener("resize", function(){
    frame(); clearTimeout(rt);
    rt = setTimeout(function(){ if (gm.matches && perPage() !== per) render(pg * per, false); }, 150);
  });
  prev.addEventListener("click", function(){ if (gm.matches) goPage(pg - 1); else goTo(bi - 1); });
  next.addEventListener("click", function(){ if (gm.matches) goPage(pg + 1); else goTo(bi + 1); });
  rail.addEventListener("keydown", function(e){
    var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
    e.preventDefault(); if (gm.matches) goPage(pg + d); else goTo(bi + d);
  });
  // ---- Fareyle / parmakla sürükleyerek sayfa değiştirme (600px ve üstü) ----
  // 6 pikselden az hareket tıklama sayılır. 50 pikselden fazla sürüklenirse sayfa değişir.
  // Sürüklemenin sonunda gelen "click" yutulur; yoksa bırakınca altındaki karta tıklanmış olurdu.
  var sx = 0, down = false, moved = false, dragged = false, pid = 0;
  rail.addEventListener("dragstart", function(e){ if (gm.matches) e.preventDefault(); });
  rail.addEventListener("pointerdown", function(e){
    if (!gm.matches || (e.pointerType === "mouse" && e.button !== 0)) return;
    down = true; moved = false; sx = e.clientX; pid = e.pointerId;
  });
  rail.addEventListener("pointermove", function(e){
    if (!down || e.pointerId !== pid) return;
    var dx = e.clientX - sx;
    if (!moved) { if (Math.abs(dx) < 6) return; moved = true; rail.classList.add("drag"); try { rail.setPointerCapture(pid); } catch (_) {} }
    track.style.setProperty("--dx", dx + "px");
  });
  function endDrag(e){
    if (!down || e.pointerId !== pid) return;
    down = false;
    if (!moved) return;
    var dx = e.type === "pointercancel" ? 0 : e.clientX - sx;
    moved = false; dragged = true; setTimeout(function(){ dragged = false; }, 60);
    rail.classList.remove("drag"); track.style.removeProperty("--dx");
    if (dx <= -50) goPage(pg + 1); else if (dx >= 50) goPage(pg - 1);
  }
  rail.addEventListener("pointerup", endDrag); rail.addEventListener("pointercancel", endDrag);
  rail.addEventListener("click", function(e){ if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);
  // Ekran 600px sınırını geçerse (telefon yan çevrildi vb.) diğer görünüme geçip baştan çiz.
  var gmChange = function(){ render(0, false); };
  if (gm.addEventListener) gm.addEventListener("change", gmChange); else if (gm.addListener) gm.addListener(gmChange);
  render(0, false);
})();

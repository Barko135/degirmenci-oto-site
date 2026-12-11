// =====================================================================
// AÇIK / KAPALI DURUMU
// ---------------------------------------------------------------------
// Dükkân Pazartesi–Cumartesi 08:00–19:00 arası açık. Sayfa açıldığında Türkiye saatine bakar ve:
//   - giriş bölümündeki rozete (#hstatus) "Şu an açık" / "Şu an kapalı" yazar,
//   - konum kartındaki satıra (#ostatus) kapanış/açılış saatini yazar.
// Ziyaretçinin telefonu başka bir saat dilimindeyse bile Türkiye saati kullanılır.
// =====================================================================
(function () {
  var el = document.getElementById("ostatus");
  if (!el) return;

  // Şu anki gün ve dakikayı Türkiye saatine göre döndürür.
  // Örnek: Salı 14:30 → { day: "Tue", min: 870 }  (14 × 60 + 30 = 870)
  function now() {
    var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    var o = {};
    p.forEach(function (x) { o[x.type] = x.value; });   // parçaları {weekday:"Tue", hour:"14", minute:"30"} nesnesine topla
    return { day: o.weekday, min: parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10) };
  }

  // 480. dakika = 08:00, 1140. dakika = 19:00. Pazar ("Sun") kapalı.
  var t = now(), open = t.day !== "Sun" && t.min >= 480 && t.min < 1140;
  el.textContent = open ? "Şu an açık · Kapanış 19:00" : "Şu an kapalı · Açılış 08:00";
  el.className = open ? "open" : "closed";              // CSS: .open yeşil, .closed soluk

  var h = document.getElementById("hstatus");
  if (h) {
    h.textContent = open ? "Şu an açık" : "Şu an kapalı";
    h.parentNode.classList.toggle("closed", !open);     // kapalıysa rozetin noktası griye döner
  }
})();

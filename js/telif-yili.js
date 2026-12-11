// =====================================================================
// TELİF YILI: alt bilgideki "© 2026 Değirmenci…" satırındaki yılı her yıl kendiliğinden günceller.
// ---------------------------------------------------------------------
// İlk JS dersi: (function(){ … })();  kalıbı
//   Bir fonksiyon yazıp hemen çalıştırırız. Neden? İçeride tanımlanan değişkenler (burada "y")
//   dışarı sızmasın, başka dosyalardaki aynı isimli değişkenlerle karışmasın diye.
//   Bu projedeki neredeyse bütün JS dosyaları bu kalıpla başlar.
// =====================================================================
(function () {
  var y = document.getElementById("ftYear");      // HTML'de id="ftYear" olan <span>
  if (y) y.textContent = new Date().getFullYear(); // içine bu yılı yaz (örn. 2026)
})();

// =====================================================================
// TASARIMCI E-POSTA LİNKİ: alt bilgideki "BarkingSoft" yazısı
// ---------------------------------------------------------------------
// Siteleri gezen spam botları sayfada "ad@site.com" kalıbını arar. Adresi HTML'e düz yazmıyoruz:
// iki parça halinde ve TERS yazılı duruyor (data-k = kullanıcı adı, data-a = alan adı).
// Biri linke tıklayınca burada düzeltip birleştiriyor ve e-posta uygulamasını açıyoruz.
// İnsan için fark yok; botların çoğu adresi göremez.
// =====================================================================
(function () {
  var a = document.getElementById("ftMail");
  if (!a) return;
  var ters = function (s) { return s.split("").reverse().join(""); };   // "moc.liamg" → "gmail.com"
  a.addEventListener("click", function (e) {
    e.preventDefault();                                                  // href="#" sayfanın başına zıplamasın
    location.href = "mailto:" + ters(a.dataset.k) + "@" + ters(a.dataset.a) +
      "?subject=" + encodeURIComponent("Web sitesi hakkında") +
      "&body=" + encodeURIComponent("Merhaba, Değirmenci Motorlu Araçlar’ın sitesini gördüm, web sitesi yaptırmak istiyorum.");
  });
})();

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

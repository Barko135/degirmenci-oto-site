// =====================================================================
// YÜZEN WHATSAPP DÜĞMESİNİN LİNKİ (sağ alttaki yeşil düğme, id="waf")
// ---------------------------------------------------------------------
// WhatsApp linki şu biçimdedir:  https://wa.me/<numara>?text=<hazır mesaj>
// encodeURIComponent → Türkçe harfleri ve boşlukları linkte kullanılabilir hale getirir
// (örn. boşluk → %20). WA_NUMBER, js/motor-ve-mesaj.js dosyasının başında tanımlıdır.
// =====================================================================
(function () {
  var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent("Merhaba, Mercedes’im için parça arıyorum.");
  ["waf"].forEach(function (id) { var a = document.getElementById(id); if (a) a.href = url; });
})();

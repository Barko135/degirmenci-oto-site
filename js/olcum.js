/* =====================================================================
   REKLAM ÖLÇÜMÜ (Google Ads) + ÇEREZ İZNİ
   ---------------------------------------------------------------------
   Ne işe yarar: Google reklamından gelen kaç kişinin WhatsApp'a veya telefona
   bastığını sayar. Böylece hangi reklamın iş getirdiği görülür.

   AÇMAK İÇİN: aşağıdaki AYAR kutusunu doldurun. Üç değeri Google Ads verir:
     Hedefler → Dönüşümler → (dönüşüm) → Etiket kurulumu
       send_to: 'AW-123456789/AbCdEf'   →   id: "AW-123456789",  whatsapp: "AbCdEf"
   id BOŞKEN hiçbir şey çalışmaz: izin kutusu çıkmaz, Google'dan kod yüklenmez.

   Sıra (id doluyken):
     1. Ziyaretçiye izin kutusu gösterilir (Kabul et / Reddet).
     2. Google'ın kodu YALNIZCA "Kabul et" denirse yüklenir. Öncesinde Google'a bilgi gitmez.
     3. Seçim hatırlanır; alt bilgideki "Çerez tercihi" ile sonradan değiştirilebilir.
   Telefon numarası, şasi numarası veya mesaj metni Google'a GÖNDERİLMEZ; yalnızca "basıldı" bilgisi gider.
   ===================================================================== */
(function () {
  var AYAR = {
    id: "",          // "AW-..." (boş = ölçüm kapalı)
    whatsapp: "",    // WhatsApp tıklaması dönüşümünün etiketi
    telefon: ""      // telefon tıklaması dönüşümünün etiketi
  };
  var ALAN = "degirmencimotorluaraclar.com";   // yalnızca canlı sitede sayar; test linki reklamı şişirmesin
  var KEY = "dg-olcum-izni";                   // tarayıcı hafızasındaki ad; değeri "evet" ya da "hayir"

  if (!AYAR.id || location.hostname !== ALAN) return;

  // localStorage gizli sekmede hata verebilir (tema.js'teki gibi try/catch).
  function oku() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function yaz(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  /* ---- Google kodu ---- */
  var acik = false;
  function gtag() { window.dataLayer.push(arguments); }   // Google'ın istediği biçim: arguments nesnesi olmalı
  function baslat() {
    if (acik) return;
    acik = true;
    window.dataLayer = window.dataLayer || [];
    // Yalnızca ölçüme izin verilir; kişiye özel reklam (yeniden pazarlama) kapalı kalır.
    gtag("consent", "default", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "denied", analytics_storage: "denied" });
    gtag("js", new Date());
    gtag("config", AYAR.id);
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(AYAR.id);
    document.head.appendChild(s);
  }

  /* ---- Tıklamaları say ----
     Tek dinleyici bütün sayfayı dinler; sonradan eklenen ilan kartları da sayılır.
     defaultPrevented → link aslında açılmadıysa (ör. ilanlar kaydırılırken) sayma. */
  document.addEventListener("click", function (e) {
    if (!acik || e.defaultPrevented || !e.target.closest) return;
    var a = e.target.closest("a[href]");
    if (!a) return;
    var h = a.getAttribute("href");
    var etiket = h.indexOf("https://wa.me/") === 0 ? AYAR.whatsapp : h.indexOf("tel:") === 0 ? AYAR.telefon : "";
    if (etiket) gtag("event", "conversion", { send_to: AYAR.id + "/" + etiket });
  });

  /* ---- İzin kutusu ---- */
  var kutu = null;
  function kapat() { if (kutu) { kutu.remove(); kutu = null; } }
  function sor() {
    if (kutu) return;
    kutu = document.createElement("section");
    kutu.className = "cerez";
    kutu.setAttribute("aria-label", "Çerez izni");
    kutu.innerHTML = '<p>Google reklamlarımızın işe yarayıp yaramadığını ölçmek için Google çerezi kullanmak istiyoruz. Kabul etmezseniz site aynı şekilde çalışır.</p>' +
      '<div><button type="button" data-izin="hayir">Reddet</button><button type="button" data-izin="evet">Kabul et</button></div>';
    kutu.addEventListener("click", function (e) {
      var b = e.target.closest("[data-izin]");
      if (!b) return;
      var v = b.dataset.izin;
      yaz(v);
      kapat();
      if (v === "evet") baslat();
      else if (acik) {
        // İzin geri alındı: Google'ın bıraktığı çerezleri sil, kodsuz sayfa için yenile.
        document.cookie.split(";").forEach(function (c) {
          var ad = c.split("=")[0].trim();
          if (ad.indexOf("_gcl") === 0) ["", ";domain=." + ALAN].forEach(function (d) { document.cookie = ad + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/" + d; });
        });
        location.reload();
      }
    });
    document.body.appendChild(kutu);
  }

  // Alt bilgiye "Çerez tercihi" düğmesi: verilen karar buradan değiştirilir.
  var alt = document.querySelector(".ft-bottom");
  if (alt) {
    var p = document.createElement("p"), d = document.createElement("button");
    p.className = "ft-copy";
    d.type = "button"; d.className = "cerez-ac"; d.textContent = "Çerez tercihi";
    d.addEventListener("click", sor);
    p.appendChild(d); alt.appendChild(p);
  }

  var karar = oku();
  if (karar === "evet") baslat();
  else if (karar !== "hayir") sor();
})();

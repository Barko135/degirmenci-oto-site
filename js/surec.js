// =====================================================================
// "NASIL ÇALIŞIYORUZ" BÖLÜMÜNÜN GİRİŞ ANİMASYONU
// ---------------------------------------------------------------------
// Bölüm ekrana girince ona "in" sınıfı eklenir; CSS (surec.css) bu sınıfı görünce
// üç kartı sırayla belirtir ve şasi numarası kutucuklarını doldurur.
// IntersectionObserver: "şu öğe ekranda görünüyor mu?" sorusunu tarayıcıya soran araç.
//   threshold: .2 → öğenin %20'si göründüğünde haber ver.
// =====================================================================
(function () {
  var s = document.querySelector(".sw");
  if (!s) return;
  // Çok eski tarayıcıda bu araç yoksa animasyonsuz, direkt göster.
  if (!("IntersectionObserver" in window)) { s.classList.add("in"); return; }
  var io = new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) { s.classList.add("in"); io.disconnect(); }   // bir kez yeter, sonra izlemeyi bırak
  }, { threshold: .2 });
  io.observe(s);
})();

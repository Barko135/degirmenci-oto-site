// =====================================================================
// PARÇA SOR PANELİNDEKİ SEKMELER ("Parça sor" / "Nasıl çalışır")
// ---------------------------------------------------------------------
// HTML'de her sekme düğmesi role="tab" taşır ve aria-controls ile kendi içerik kutusunu gösterir.
// Tıklanan sekmenin içeriği görünür, diğerleri gizlenir (hidden).
// Klavyeyle ← → okları da sekmeler arasında gezdirir (erişilebilirlik kuralı).
// =====================================================================
(function () {
  // querySelectorAll bir "NodeList" verir; [].slice.call(...) onu normal diziye çevirir (forEach vb. için).
  var tabs = [].slice.call(document.querySelectorAll(".fd-tabs [role=tab]"));

  // i. sekmeyi seç, diğerlerini kapat.
  function show(i) {
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute("aria-selected", on ? "true" : "false");   // CSS seçili sekmeyi buna göre boyar
      t.tabIndex = on ? 0 : -1;                                // Tab tuşu yalnızca seçili sekmeye gelsin
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }

  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () {
      show(i);
      // Sekmeler yana kayan bir şeritteyse tıklanan sekmeyi ortala.
      var c = t.parentNode;
      if (c.scrollTo) c.scrollTo({ left: t.offsetLeft - (c.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
    });
    t.addEventListener("keydown", function (e) {
      // → bir sonraki sekme, ← bir önceki (sondan başa / baştan sona döner). % = bölümden kalan.
      var n = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i + tabs.length - 1) % tabs.length : -1;
      if (n >= 0) { e.preventDefault(); show(n); tabs[n].focus(); }
    });
  });
})();

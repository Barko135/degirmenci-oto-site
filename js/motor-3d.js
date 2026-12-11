// =====================================================================
// 3B MOTOR MODELİ (three.js ile)
// ---------------------------------------------------------------------
// three.js: tarayıcıda WebGL ile 3B çizim yapan hazır bir kütüphane. Sayfa açılırken YÜKLENMEZ;
// kullanıcı motor bölümüne yaklaşınca indirilir (sayfa hızlı açılsın diye "tembel yükleme").
//
// Akış:
//   1. load()  → three.js'i ve assets/engine.bin model dosyasını indir
//   2. boot()  → sahneyi, kamerayı, ışıkları kur; modeli 5 katman (Group) olarak ekle
//   3. update(e, idx) → kaydırma kontrolü (js/motor-ve-mesaj.js) her kaydırmada bunu çağırır:
//        e   = 0…1 ilerleme → katmanlar birbirinden ayrılır, model döner, kamera uzaklaşır
//        idx = seçili katman → o katman hafifçe parlar, yanındaki etiket ve ok vurgulanır
// Model dosyası yüklenemezse buildEngine() basit kutu ve silindirlerle temsili bir motor çizer.
// =====================================================================
(function () {

// ---- Yedek model: dosya yoksa geometrik şekillerle çizilen temsili motor ----
// Her katman bir T.Group; içinde Mesh'ler (şekil + malzeme) var. T = three.js kütüphanesi.
function buildEngine(T) {
  var layers = [], STEEL = 0xc2c6cc, BRONZE = 0x9aa0a8, DARK = 0x232428;   // renkler (0x… = onaltılık renk kodu)
  // Malzeme: renk, metaliklik (m) ve pürüzlülük (r). emissive = seçilince parlaması için ışık rengi.
  function mat(c, m, r) { return new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r, emissive: 0xcfd4de, emissiveIntensity: 0 }); }
  function layer() { var g = new T.Group(); g.userData.mats = []; layers.push(g); return g; }
  // Katmana bir şekil ekle ve malzemesini katmanın listesine kaydet (sonradan parlatmak için).
  function add(g, geo, m, x, y, z) { var me = new T.Mesh(geo, m); me.position.set(x || 0, y || 0, z || 0); g.add(me); if (g.userData.mats.indexOf(m) < 0) g.userData.mats.push(m); return me; }
  // Köşeleri yuvarlatılmış kutu: 2B yuvarlak dikdörtgen çizip derinlik verir (extrude).
  function rbox(w, h, d, r) {
    var x = -w / 2, y = -h / 2, s = new T.Shape();
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    var g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: r * .5, bevelSize: r * .5, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, -d / 2);
    return g;
  }
  function cylX(r, l, seg) { var g = new T.CylinderGeometry(r, r, l, seg || 32); g.rotateZ(Math.PI / 2); return g; }   // yatay silindir
  function ringX(r, t) { var g = new T.TorusGeometry(r, t, 10, 48); g.rotateY(Math.PI / 2); return g; }              // yatay halka
  var xs = [0, 1, 2, 3, 4, 5].map(function (i) { return (i - 2.5) * .85; });   // 6 silindirin x konumları
  var steel, bronze, dark;
  // 0 subap kapağı
  var L = layer(); steel = mat(STEEL, 1, .3); bronze = mat(BRONZE, 1, .3);
  add(L, rbox(5, .45, 1.8, .16), steel, 0, 2.92, 0);
  [-.6, -.3, 0, .3, .6].forEach(function (z) { add(L, new T.BoxGeometry(4.2, .06, .1), steel, 0, 3.17, z); });
  xs.forEach(function (x) { [-.78, .78].forEach(function (z) { add(L, new T.CylinderGeometry(.07, .07, .08, 12), bronze, x, 3.15, z); }); });
  // 1 silindir kapağı
  L = layer(); steel = mat(STEEL, 1, .3); bronze = mat(BRONZE, 1, .28);
  add(L, rbox(5.5, .7, 2.3, .12), steel, 0, 2.35, 0);
  xs.forEach(function (x) { add(L, new T.CylinderGeometry(.22, .22, .3, 24), bronze, x, 2.78, .45); add(L, new T.CylinderGeometry(.12, .12, .4, 16), steel, x, 2.78, -.5); });
  // 2 motor bloğu + pistonlar
  L = layer(); steel = mat(STEEL, 1, .32); bronze = mat(BRONZE, 1, .28); dark = mat(DARK, .6, .6);
  add(L, rbox(5.6, 1.5, 2.4, .14), steel, 0, 1.25, 0);
  [.8, 1.02, 1.24, 1.46, 1.68].forEach(function (y) { add(L, new T.BoxGeometry(5.3, .05, .06), steel, 0, y, 1.22); });
  xs.forEach(function (x) {
    var ring = new T.TorusGeometry(.36, .05, 10, 40); ring.rotateX(Math.PI / 2); add(L, ring, bronze, x, 2.0, 0);
    var disc = new T.CircleGeometry(.34, 32); disc.rotateX(-Math.PI / 2); add(L, disc, dark, x, 2.005, 0);
    add(L, new T.CylinderGeometry(.3, .3, .45, 28), steel, x, 1.95, 0);
    [2.1, 2.04].forEach(function (y) { var rg = new T.TorusGeometry(.3, .015, 6, 32); rg.rotateX(Math.PI / 2); add(L, rg, dark, x, y, 0); });
  });
  // 3 krank mili, kasnak, volan
  L = layer(); steel = mat(STEEL, 1, .3); bronze = mat(BRONZE, 1, .28); dark = mat(DARK, .6, .55);
  add(L, cylX(.13, 6.4, 20), bronze, 0, .9, 0);
  xs.forEach(function (x) { add(L, cylX(.46, .14, 28), bronze, x, .78, 0); });
  add(L, cylX(.8, .55, 48), steel, -3.5, .9, 0); add(L, cylX(.25, .75, 24), bronze, -3.5, .9, 0);
  [-3.35, -3.5, -3.65].forEach(function (x) { add(L, ringX(.8, .045), dark, x, .9, 0); });
  add(L, cylX(.95, .32, 56), bronze, 3.45, .9, 0); add(L, ringX(.95, .05), steel, 3.45, .9, 0);
  // 4 karter ve yağ pompası
  L = layer(); steel = mat(STEEL, 1, .34); bronze = mat(BRONZE, 1, .28); dark = mat(DARK, .6, .55);
  var sh = new T.Shape(); sh.moveTo(-1.2, .5); sh.lineTo(1.2, .5); sh.lineTo(.85, -.45); sh.lineTo(-.85, -.45); sh.lineTo(-1.2, .5);
  var pg = new T.ExtrudeGeometry(sh, { depth: 5.4, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }); pg.translate(0, 0, -2.7); pg.rotateY(Math.PI / 2);
  add(L, pg, steel, 0, 0, 0); add(L, rbox(5.7, .12, 2.6, .05), steel, 0, .53, 0);
  add(L, new T.CylinderGeometry(.12, .12, .12, 6), bronze, 0, -.52, 0);
  var can = new T.CylinderGeometry(.3, .3, .8, 28); can.rotateX(Math.PI / 2); add(L, can, dark, 1.6, .1, 1.35);
  var cap = new T.CylinderGeometry(.32, .32, .1, 28); cap.rotateX(Math.PI / 2); add(L, cap, bronze, 1.6, .1, 1.78);
  return layers;
}

// ---- Gerçek model: assets/engine.bin dosyasını okur ----
// Dosya biçimi (bu proje için özel, kaynak GLB'den üretildi):
//   [4 bayt: başlık uzunluğu][JSON başlık: her katmanın (band) köşe ve üçgen sayısı]
//   sonra her katman için sırayla: köşe konumları (float32), üçgenler (uint32), normaller (int8), renkler (uint8)
// "(… + 3) & ~3" → sayıyı 4'ün katına yuvarlar (veriler 4 baytlık sınırlara hizalı).
function buildModel(T, buf) {
  var u8 = new Uint8Array(buf);
  var hl = new DataView(buf).getUint32(0, true), hdr = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + hl))), o = 4 + hl, out = [];
  hdr.bands.forEach(function (b) {
    var pos = new Float32Array(buf, o, b.nv * 3); o += b.nv * 12;
    var idx = new Uint32Array(buf, o, b.nf * 3); o += b.nf * 12;
    var nor = new Int8Array(buf, o, b.nv * 3); o += (b.nv * 3 + 3) & ~3;
    var col = new Uint8Array(buf, o, b.nv * 3); o += (b.nv * 3 + 3) & ~3;
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3, true));
    g.setAttribute('color', new T.BufferAttribute(col, 3, true)); g.setIndex(new T.BufferAttribute(idx, 1));
    var m = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, metalness: .95, roughness: .36, side: T.DoubleSide, emissive: 0xcfd4de, emissiveIntensity: 0 });
    var L = new T.Group(); L.userData.mats = [m]; L.add(new T.Mesh(g, m)); out.push(L);
  });
  return out;
}
// Tarayıcı konsolundan deneme yapabilmek için dışarı açılmış (sitede kullanılmıyor)
window.__eng3dModel = buildModel;
window.__eng3dBuild = buildEngine;

var cv = document.querySelector && document.querySelector('.eng-gl'), sec = document.querySelector && document.querySelector('.eng');
if (!cv || !sec) return;

// ---- Sahneyi kur ve modeli göster (three.js ve model indikten sonra çalışır) ----
function boot(buf) {
if (!window.THREE) return;
var T = window.THREE, r;
// Dokunmatik cihaz mı? (telefon/tablet) → daha hafif ayarlar: kenar yumuşatma yok, düşük güç modu.
var COARSE = window.matchMedia('(pointer:coarse)').matches;
// Çizici (renderer). WebGL desteklenmiyorsa hata verir; o zaman sessizce vazgeç (yedek SVG çizim görünür kalır).
try { r = new T.WebGLRenderer({ canvas: cv, antialias: !COARSE, alpha: true, powerPreference: COARSE ? 'low-power' : 'default' }); } catch (e) { return; }
r.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.matchMedia("(pointer:coarse)").matches ? 1.25 : 2)); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
var scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 100);   // 32° görüş açılı kamera
// Metal yansımaları için sahte bir "stüdyo ortamı": küçük bir tuvale koyu geçiş + birkaç beyaz ışık paneli çizilir.
var c = document.createElement('canvas'); c.width = 512; c.height = 256; var g = c.getContext('2d');
var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#2C2E33'); gr.addColorStop(.5, '#0C0C0E'); gr.addColorStop(1, '#1A1B1E'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
[[30, 40, 170, 60, '#F4F7FF'], [290, 30, 130, 50, '#DFE6F5'], [190, 120, 90, 30, '#ffffff'], [420, 100, 70, 80, '#C9CCD2'], [100, 150, 60, 50, '#E8EEFC']].forEach(function (b) { g.fillStyle = b[4]; g.fillRect(b[0], b[1], b[2], b[3]); });
var tex = new T.CanvasTexture(c); tex.mapping = T.EquirectangularReflectionMapping; tex.encoding = T.sRGBEncoding;
if (!COARSE) { try { scene.environment = new T.PMREMGenerator(r).fromEquirectangular(tex).texture; } catch (e) {} }   // telefonda bu ağır işlem atlanır
// Işıklar: ana ışık (key), arkadan kontur ışığı (rim) ve genel dolgu ışığı (ambient)
var key = new T.DirectionalLight(0xffffff, 1.2); key.position.set(4, 7, 5); scene.add(key);
var rim = new T.DirectionalLight(0xcfd4de, 1.4); rim.position.set(-6, 2, -4); scene.add(rim);
scene.add(new T.AmbientLight(0xffffff, .25));
// Modeli oluştur: önce gerçek dosya, olmazsa yedek model. cy = kameranın baktığı yükseklik, G = katman ayrılma mesafesi.
var cy = 1.4, G = 1.1, layers = null;
try { if (buf) { layers = buildModel(T, buf); cy = 0; G = 1.0; } } catch (e) { layers = null; }
if (!layers) layers = buildEngine(T);
var root = new T.Group(); scene.add(root); layers.forEach(function (l) { root.add(l); });
// Etiketlerden parçalara giden oklar: modelin üstüne bir SVG katmanı (.eng-ar) eklenir.
var stage = cv.parentNode, tags = [].slice.call(sec.querySelectorAll('.eng-tag')), NS = 'http://www.w3.org/2000/svg';
var ov = document.createElementNS(NS, 'svg'); ov.setAttribute('class', 'eng-ar'); ov.setAttribute('aria-hidden', 'true');
var inner = '<defs><marker id="ah0" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="rgba(200,204,212,.65)"/></marker><marker id="ah1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" fill="#FFFFFF"/></marker></defs>';
layers.forEach(function () { inner += '<g class="ar"><line/><circle class="ring" r="6"/></g>'; });   // her katman için bir ok + halka
ov.innerHTML = inner; stage.insertBefore(ov, stage.querySelector('.eng-tags'));
var gs = [].slice.call(ov.querySelectorAll('g.ar'));
root.updateMatrixWorld(true);
var cents = layers.map(function (l) { return new T.Box3().setFromObject(l).getCenter(new T.Vector3()); });   // her katmanın merkez noktası
var st = { e: 0, idx: 0, rm: false }, yaw = 0;   // st: şu anki durum; yaw: kullanıcının sürükleyerek verdiği dönüş
function draw() { r.render(scene, cam); }

// Etiketleri ve okları yerleştir: her katmanın 3B merkezini ekrandaki 2B noktaya çevir (project),
// etiketleri sağ tarafa üst üste binmeyecek şekilde (en az "gap" piksel arayla) diz.
function place() {
  var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  var gap = w < 520 ? 30 : 36, ys = [], pts = [];
  layers.forEach(function (l, i) { var v = cents[i].clone(); v.y += l.position.y; root.localToWorld(v); v.project(cam); pts.push({ x: (v.x * .5 + .5) * w, y: (-v.y * .5 + .5) * h }); });
  pts.forEach(function (p, i) { var y = Math.min(h - 22, Math.max(22, p.y)); if (i && y < ys[i - 1] + gap) y = ys[i - 1] + gap; ys.push(y); });
  var over = ys[ys.length - 1] - (h - 22); if (over > 0) ys = ys.map(function (y) { return y - over; });   // alttan taşarsa hepsini yukarı kaydır
  tags.forEach(function (t, i) {
    if (!gs[i]) return;
    var on = st.rm || i === st.idx; t.classList.toggle('on', on); gs[i].classList.toggle('on', on);
    t.style.top = ys[i] + 'px';
    var ln = gs[i].firstChild, ring = gs[i].lastChild;
    ln.setAttribute('x1', w - 14 - t.offsetWidth); ln.setAttribute('y1', ys[i]); ln.setAttribute('x2', pts[i].x); ln.setAttribute('y2', pts[i].y);
    ring.setAttribute('cx', pts[i].x); ring.setAttribute('cy', pts[i].y);
  });
}
// Durumu modele uygula: katmanları ayır, seçili katmanı parlat, modeli döndür, kamerayı konumla, çiz.
function apply() {
  var e = st.e, rm = st.rm, off = cv.clientWidth < 520 ? .45 : .9;
  layers.forEach(function (l, i) { l.position.y = (2 - i) * G * e; l.userData.mats.forEach(function (m) { m.emissiveIntensity = (!rm && i === st.idx) ? .3 : 0; }); });
  root.rotation.y = (rm ? .6 : -.6 + e * Math.PI * 2) + yaw; root.rotation.x = .1;   // kaydırma boyunca bir tam tur (2π)
  var d = 9.6 + e * 5.7; cam.position.set(off, cy + d * .28, d); cam.lookAt(off, cy, 0);   // katmanlar ayrıldıkça kamera geri çekilir
  root.updateMatrixWorld(true); draw(); place();
}
function size() { var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); apply(); }
function update(e, idx, rm) { st.e = e; st.idx = idx; st.rm = rm; apply(); }

// Sürükleyerek döndürme. touchAction 'pan-y' → dikey kaydırma sayfaya kalsın, yatay hareket modele.
// Yatay hareket 8 pikseli geçip dikeyden büyükse sürükleme başlar.
cv.style.touchAction = 'pan-y'; var drag = null;
cv.addEventListener('pointerdown', function (ev) { drag = { x: ev.clientX, y: ev.clientY, yaw: yaw, on: false }; });
cv.addEventListener('pointermove', function (ev) {
  if (!drag) return; var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
  if (!drag.on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { drag.on = true; try { cv.setPointerCapture(ev.pointerId); } catch (x) {} sec.classList.add('dragged'); }
  if (drag.on) { yaw = drag.yaw + dx * .012; apply(); }
});
function endDrag() { drag = null; }
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
sec.classList.add('gl'); size();   // .gl → CSS yedek SVG'yi gizler, 3B sahneyi gösterir
if (window.ResizeObserver) new ResizeObserver(size).observe(cv); else window.addEventListener('resize', size);
window.__eng3d = { update: update };   // kaydırma kontrolü bundan sonra modeli güncelleyebilir
if (window.__engForce) window.__engForce(); else window.dispatchEvent(new Event('scroll'));
}

// ---- Tembel yükleme: bölüm ekrana yaklaşınca bir kez indir ----
var started = false;
function load() {
  if (started) return; started = true;
  // Model dosyası ve three.js aynı anda iner. Model inemezse null döner (yedek model kullanılır).
  var model = fetch('assets/engine.bin?v=2ac9898').then(function (x) { if (!x.ok) throw 0; return x.arrayBuffer(); }).catch(function () { return null; });
  var s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.onload = function () { model.then(boot); };
  document.head.appendChild(s);
}
// rootMargin: bölüm ekrana girmeden ne kadar önce yüklemeye başlansın (masaüstü 1,5 ekran, telefon 0,4 ekran önce)
if ('IntersectionObserver' in window) {
  var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: (window.matchMedia('(pointer:coarse)').matches ? '40% 0px' : '150% 0px') });
  io.observe(sec);
} else load();
})();

/* =========================================================
   Kitchen Quest VR — I Am The Chef: HOTDOG (phone, landscape)
   - The phone's back camera shows YOUR real stove.
   - Point at your burner once, so the game knows where it is.
   - Glass panels like the Unity prototype: INGREDIENT / SAUCE / UTENSIL.
   - Point at an item and hold still → a 3D version follows your finger →
     bring it to the pan and hold still to put it down.
     (Touch the screen works too: tap, or drag and let go.)
   Hand tracking: MediaPipe. Mouse / touch drag works too.
   ========================================================= */
import * as THREE from 'three';

/* ---------------- DATA (from Kitchen Quest) ---------------- */
const IMG = 'assets/img/';
const CATEGORIES = {
  carbs:   { name: 'Carbs',   img: IMG + 'carbs.png',   desc: 'Carbs are nutrients that give your body energy. Found in bread, fruits, and pasta, they fuel your daily activities!' },
  protein: { name: 'Protein', img: IMG + 'protein.png', desc: 'Protein helps build and repair your body, like muscles and bones. Found in meat, beans, and eggs, it keeps you strong!' },
  fiber:   { name: 'Fiber',   img: IMG + 'fiber.png',   desc: 'Fiber keeps your tummy happy and digestion smooth. Found in fruits, veggies, and whole grains, it helps you stay healthy!' },
  fat:     { name: 'Fat',     img: IMG + 'fat.png',     desc: 'Fat gives your body energy and protects organs. Found in nuts, cheese, and avocados, it helps you stay healthy!' },
};
const ITEMS = {
  bun:      { name: 'Brioche Bun', img: 'po.png',        tab: 'ingredient', cat: 'carbs',   desc: 'Sweet bread made with flour, eggs, butter, milk, and a touch of sugar.' },
  sausage:  { name: 'Sausage',     img: 'regou.png',     tab: 'ingredient', cat: 'protein', desc: 'Made from ground meat like beef or pork, seasoned with spices.' },
  egg:      { name: 'Egg',         img: 'egg.svg',       tab: 'ingredient', cat: 'protein', desc: 'Full of protein! Crack it gently on the edge of the pan.' },
  lettuce:  { name: 'Lettuce',     img: 'yezi.png',      tab: 'ingredient', cat: 'fiber',   desc: 'Green vegetable adding vitamins and fiber.' },
  dressing: { name: 'Salad Dressing', img: 'dressing.png', tab: 'ingredient', cat: 'fat',   desc: 'Choose different flavors for your taste. Each flavor has different fats and calories.' },
  salt:     { name: 'Salt',        img: 'salt.png',      tab: 'sauce', desc: 'Salt is a mineral that makes food taste better and helps our bodies stay healthy.' },
  soy:      { name: 'Soy Sauce',   img: 'soy-sauce.png', tab: 'sauce', desc: 'Soy sauce is a salty, brown liquid. It could add a savory flavor to foods.' },
  oil:      { name: 'Olive Oil',   img: 'olive-oil.png', tab: 'sauce', desc: 'Olive oil is a healthy oil made from pressed olives. It is good for the heart.' },
  pepper:   { name: 'Pepper',      img: 'pepper.png',    tab: 'sauce', desc: 'Pepper is a spice made from dried peppercorns that adds a spicy, warm flavor to food.' },
  vinegar:  { name: 'Vinegar',     img: 'vinegar.png',   tab: 'sauce', desc: 'Vinegar has a strong sour taste. This sour flavor can make food taste fresh.' },
  pan:      { name: 'Pan',         img: 'pan.png',       tab: 'utensil', desc: 'A flat pan for frying. Always keep the handle turned inward!' },
  plate:    { name: 'Plate',       img: 'plate.png',     tab: 'utensil', desc: 'Where your finished dish goes.' },
  spatula:  { name: 'Spatula',     img: 'spatula.svg',   tab: 'utensil', desc: 'Lifts and flips hot food so your fingers stay safe.' },
  knife:    { name: 'Knife',       img: 'knife.png',     tab: 'utensil', desc: 'Sharp! Only use it with a grown-up and on a cutting board.' },
  lid:      { name: 'Pot Lid',     img: 'guogai.png',    tab: 'utensil', desc: 'Covers a pot to keep heat in and stop splashes.' },
};
const NEEDS = [   // right panel, like the prototype
  { id: 'bun',     name: 'Bread',   img: 'po.png',    time: 2, cal: 120 },
  { id: 'sausage', name: 'Sausage', img: 'regou.png', time: 5, cal: 160 },
  { id: 'lettuce', name: 'Lettuce', img: 'yezi.png',  time: 1, cal: 10 },
];
const SAFETY = {
  stove:   { title: 'Hot stove!', text: 'The stove gets very hot! Ask a grown-up to turn on the fire. Never touch the pan or the flame, and never leave the stove alone.' },
  hotfood: { title: 'Still hot!', text: 'The sausage is still hot. Use a spatula, never your fingers, and let it cool a little before eating.' },
};
// target: where you let go — 'burner', 'pan' or 'plate'. how: 'drop' | 'pour' (hold) | 'shake'
const STEPS = [
  { text: 'Put the pan on the stove',       item: 'pan',     target: 'burner', how: 'drop',  hint: 'Open UTENSIL and choose the PAN.' },
  { text: 'Pour a little olive oil',        item: 'oil',     target: 'pan',    how: 'pour',  hint: 'Oil lives in the SAUCE tab.' },
  { text: 'Put the sausage in the pan',     item: 'sausage', target: 'pan',    how: 'drop',  hint: 'Sausage is a PROTEIN. Look in INGREDIENT → PROTEIN!' },
  { text: 'Turn the knob: fire on',         item: 'knob',    danger: 'stove',                hint: 'Point at the knob next to the pan.' },
  { text: 'Shake a little pepper',          item: 'pepper',  target: 'pan',    how: 'shake', hint: 'A warm, spicy powder… find it in SAUCE.' },
  { text: 'Turn the knob: fire off',        item: 'knob',                                    hint: 'Always turn the fire off! Point at the knob.' },
  { text: 'Put a plate next to the pan',    item: 'plate',   target: 'free',   how: 'drop',  hint: 'Look in UTENSIL for something to serve on.' },
  { text: 'Put the bun on the plate',       item: 'bun',     target: 'plate',  how: 'drop',  hint: 'Buns are CARBS. Look in INGREDIENT → CARBS!' },
  { text: 'Use the spatula: sausage → bun', item: 'spatula', target: 'pan',    how: 'drop',  hint: "Don't use fingers, the sausage is hot! Find a tool in UTENSIL.", danger: 'hotfood' },
  { text: 'Add a lettuce leaf',             item: 'lettuce', target: 'plate',  how: 'drop',  hint: 'Lettuce is FIBER. Look in INGREDIENT → FIBER!' },
];
const PRAISE = ['Great!', 'Excellent!', 'Nice job!', 'Yummy!', 'Super chef!'];
const COOK_SECONDS = 6;
const LIFT = .1;                      // m above the stove while you hold something
let stoveH = +localStorage.getItem('kq-h') || .8;   // m from phone down to the stove top (no depth sensor on the web); Smaller/Bigger changes it
const PLATE_SPOT = new THREE.Vector3(-.17, 0, .19);   // front-left of the pan, so the side panels never cover it
const KNOB_SPOT = new THREE.Vector3(.17, .01, .15);

/* ---------------- DOM helpers + sound ---------------- */
const $ = id => document.getElementById(id);
function say(text, mood = 'bounce') { $('say').textContent = text; const g = $('guide'); g.classList.remove('bounce', 'no'); void g.offsetWidth; g.classList.add(mood); }
let ac = null, sizzle = null;
function audio() { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; }
function tone(f, dur = .15, type = 'sine', vol = .15, when = 0) {
  const a = audio(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
}
const sfx = {
  tap: () => tone(700, .05, 'sine', .07), grab: () => tone(520, .08, 'sine', .09),
  good: () => { tone(660, .12); tone(880, .18, 'sine', .15, .1); }, bad: () => tone(160, .22, 'square', .07),
  click: () => tone(1200, .04, 'square', .06), shake: () => tone(3000 + Math.random() * 2000, .04, 'triangle', .03),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'triangle', .14, i * .12)),
  sizzleOn() {
    const a = audio(), len = a.sampleRate * 2, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .02 ? 1 : .35);
    const src = a.createBufferSource(), hp = a.createBiquadFilter(), g = a.createGain();
    src.buffer = buf; src.loop = true; hp.type = 'highpass'; hp.frequency.value = 2500; g.gain.value = .12; src.connect(hp).connect(g).connect(a.destination); src.start(); sizzle = src;
  },
  sizzleOff() { if (sizzle) { sizzle.stop(); sizzle = null; } },
};

/* ---------------- panels ---------------- */
let tab = 'ingredient', cat = null;
function row(attrs, img, name, desc) { return `<div class="row" ${attrs}><img src="${img}" alt=""><div><b>${name}</b><span>${desc}</span></div></div>`; }
function renderList() {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.pick === 'tab:' + tab));
  const back = document.querySelector('#left .back'), head = document.querySelector('#left header');
  head.classList.toggle('backable', !!cat); cat ? head.setAttribute('data-pick', 'back') : head.removeAttribute('data-pick');
  let html = '';
  if (tab === 'ingredient' && !cat) {
    $('leftTitle').textContent = 'INGREDIENT'; back.style.visibility = 'hidden';
    for (const [id, c] of Object.entries(CATEGORIES)) html += row(`data-pick="cat:${id}"`, c.img, c.name.toUpperCase(), c.desc);
  } else {
    $('leftTitle').textContent = tab === 'ingredient' ? CATEGORIES[cat].name.toUpperCase() : tab.toUpperCase();
    back.style.visibility = tab === 'ingredient' ? 'visible' : 'hidden';
    for (const [id, it] of Object.entries(ITEMS)) {
      if (it.tab !== tab || (tab === 'ingredient' && it.cat !== cat)) continue;
      html += row(`data-pick="item:${id}" data-id="${id}"`, IMG + it.img, it.name, it.desc);
    }
  }
  $('list').innerHTML = html; $('list').scrollTop = 0;
  hintTab();
}
function renderNeeds() {
  $('needList').innerHTML = NEEDS.map(n => `<div class="row ${done.has(n.id) ? 'got' : ''}"><img src="${IMG + n.img}" alt=""><div><b>${n.name}</b><span>Cooking Time: ${n.time} Minute${n.time > 1 ? 's' : ''}<br>Calorie: ${n.cal} C</span></div></div>`).join('');
}
const done = new Set();
function hintTab() {   // the tab you need next glows
  const s = STEPS[step]; const need = s && ITEMS[s.item]?.tab;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('hint', !!need && t.dataset.pick === 'tab:' + need && need !== tab));
}
function showStep() {
  const s = STEPS[step];
  $('stepNum').textContent = s ? `${step + 1}/${STEPS.length}` : '✓';
  $('stepText').textContent = s ? s.text : 'Hotdog is ready!';
  hintTab();
}

/* pinch / click on a panel element */
function pickDom(el) {
  const v = el.dataset.pick; sfx.tap();
  if (v.startsWith('tab:')) { tab = v.slice(4); cat = null; renderList(); }
  else if (v.startsWith('cat:')) { cat = v.slice(4); renderList(); }
  else if (v === 'back') { cat = null; renderList(); }
  else if (v.startsWith('item:')) return takeItem(v.slice(5), el);
  else if (v === 'ok') closeSafety();
  else if (v === 'again') location.reload();
  else if (v.startsWith('size:')) resizeKitchen(v.endsWith('+') ? 1 / 1.2 : 1.2);
  else if (v === 'recenter') { placing = true; say(`Point at (or tap) the middle of your burner${hand.source === 'hand' ? ' and hold still' : ''}.`); }
}

/* ---------------- three.js scene ---------------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .02, 50); scene.add(camera);
scene.add(new THREE.HemisphereLight(0xffffff, 0x9a9aa2, 2));
const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(.5, 2, 1); scene.add(sun);
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, ...o });
function mesh(p, geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; }
const lathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

// the "kitchen" is anchored on your real burner (origin = burner centre, stove top)
const kitchen = new THREE.Group(); kitchen.visible = false; scene.add(kitchen);
const shadowMat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .25, depthWrite: false });
const shadow = r => { const s = new THREE.Mesh(new THREE.CircleGeometry(r, 28), shadowMat.clone()); s.rotation.x = -Math.PI / 2; s.position.y = .001; return s; };

// where things go: a glowing ring
const targetRing = mesh(kitchen, new THREE.RingGeometry(.1, .112, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf08a3c, transparent: true, opacity: .9, depthWrite: false }), 0, .003, 0);
const plateRing = mesh(kitchen, new THREE.RingGeometry(.085, .095, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false }), PLATE_SPOT.x, .003, PLATE_SPOT.z);
plateRing.visible = false;

// flames on your real burner
const flames = new THREE.Group(); flames.visible = false; kitchen.add(flames);
for (let i = 0; i < 16; i++) {
  const a = i / 16 * Math.PI * 2;
  mesh(flames, new THREE.ConeGeometry(.008, .024, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x3d8bff : 0x6fb1ff, transparent: true, opacity: .9 }), Math.cos(a) * .112, .012, Math.sin(a) * .112).userData.ph = Math.random() * 6;
}

// knob (pinch to turn the fire on/off)
const knob = new THREE.Group(); knob.position.copy(KNOB_SPOT); kitchen.add(knob); knob.visible = false;
mesh(knob, new THREE.CylinderGeometry(.026, .03, .022, 32), std(0xe9e9ee, { metalness: .6, roughness: .25 }), 0, .011, 0);
const knobMark = mesh(knob, new THREE.BoxGeometry(.008, .006, .034), std(0xf08a3c), 0, .024, 0);
knob.add(shadow(.034));
knob.userData = { id: 'knob', center: .015 };

/* 3D models for things you take out of the panels */
const MODELS = {
  pan: g => {
    mesh(g, lathe([[0, 0], [.085, 0], [.095, .006], [.105, .035], [.1, .036], [.09, .008], [0, .008]], 48), std(0x26262a, { roughness: .35, metalness: .4, side: THREE.DoubleSide }));
    mesh(g, new THREE.BoxGeometry(.16, .012, .024), std(0x1c1c1f, { roughness: .4 }), .185, .03, 0).rotation.z = .12;
    const oil = mesh(g, new THREE.CircleGeometry(.08, 40), std(0xf2c94c, { transparent: true, opacity: .55, roughness: .05 }), 0, .0095, 0);
    oil.rotation.x = -Math.PI / 2; oil.visible = false; g.userData.oil = oil;
  },
  oil: g => {
    mesh(g, lathe([[0, 0], [.028, 0], [.03, .008], [.03, .08], [.013, .12], [.011, .14], [0, .14]]), std(0xf2c230, { transparent: true, opacity: .85, roughness: .1 }));
    mesh(g, new THREE.CylinderGeometry(.012, .012, .02, 16), std(0x5a3a1c), 0, .148, 0);
  },
  sausage: g => {
    const s = mesh(g, new THREE.CapsuleGeometry(.014, .085, 8, 16), std(0xd8705f, { roughness: .45 }), 0, .015, 0); s.rotation.z = Math.PI / 2; g.userData.body = s;
    g.userData.cuts = [];
    for (let i = -2; i <= 2; i++) { const c = mesh(g, new THREE.BoxGeometry(.003, .004, .02), std(0x5a2416), i * .018, .029, 0); c.rotation.y = .5; c.visible = false; g.userData.cuts.push(c); }
  },
  pepper: g => {
    mesh(g, lathe([[0, 0], [.02, 0], [.021, .06], [.019, .064], [0, .064]]), std(0xf4f4f4, { transparent: true, opacity: .9, roughness: .15 }));
    mesh(g, lathe([[0, .01], [.017, .01], [.017, .045], [0, .045]]), std(0x9a7a3a));
    mesh(g, lathe([[0, .062], [.021, .062], [.02, .078], [.011, .088], [0, .09]]), std(0xf0f0f0, { metalness: .2 }));
  },
  plate: g => { mesh(g, lathe([[0, 0], [.06, 0], [.065, .006], [.095, .014], [.093, .016], [.06, .008], [0, .008]], 48), std(0xf3ede4, { roughness: .3, side: THREE.DoubleSide })); },
  bun: g => {
    for (const z of [-.017, .017]) { const b = mesh(g, new THREE.CapsuleGeometry(.018, .09, 8, 16), std(0xe9b062, { roughness: .7 }), 0, .016, z); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, .8); }
  },
  spatula: g => {
    mesh(g, new THREE.BoxGeometry(.07, .003, .055), std(0xcfd3d8, { metalness: .7, roughness: .3 }), 0, .002, 0);
    mesh(g, new THREE.BoxGeometry(.13, .01, .016), std(0x2b2b2e), .1, .012, 0).rotation.z = .25;
  },
  lettuce: g => {
    const l = mesh(g, new THREE.SphereGeometry(.045, 20, 10), std(0x74c043, { roughness: .6, side: THREE.DoubleSide }), 0, .006, 0); l.scale.set(1.35, .14, .7);
    const p = l.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sin(p.getX(i) * 140) * .006); l.geometry.computeVertexNormals();
  },
};
const CENTER = { oil: .07, pepper: .045, pan: .02, sausage: .015, bun: .016, plate: .01, spatula: .01, lettuce: .006 };
function makeModel(id) {
  const g = new THREE.Group(); MODELS[id](g); g.userData = { ...g.userData, id, center: CENTER[id] || .02 };
  const sh = shadow(id === 'pan' ? .1 : id === 'plate' ? .095 : .035); g.userData.shadow = sh; kitchen.add(sh);
  kitchen.add(g); return g;
}
let pan = null, sausage = null, plate = null, bun = null;

/* particles */
const parts = [];
function spawn(color, size, pos, vel, life, gravity = 2.5) { const m = new THREE.Mesh(new THREE.SphereGeometry(size, 6, 4), new THREE.MeshBasicMaterial({ color })); m.position.copy(pos); kitchen.add(m); parts.push({ m, vel, life, gravity }); }
function updateParts(dt) { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; p.vel.y -= p.gravity * dt; p.m.position.addScaledVector(p.vel, dt); if (p.life <= 0 || p.m.position.y < -.02) { kitchen.remove(p.m); p.m.geometry.dispose(); parts.splice(i, 1); } } }
const rnd = (a, b) => a + Math.random() * (b - a);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------------- camera: gyroscope + real camera field of view ---------------- */
let orient = null, screenAngle = 0;
const zee = V(0, 0, 1), euler = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.sqrt(.5), 0, 0, Math.sqrt(.5));
addEventListener('deviceorientation', e => { if (e.alpha !== null) orient = e; });
const readScreen = () => { screenAngle = screen.orientation?.angle ?? window.orientation ?? 0; };
addEventListener('orientationchange', readScreen); screen.orientation?.addEventListener?.('change', readScreen); readScreen();
function applyOrientation() {
  if (orient) {
    const r = THREE.MathUtils.degToRad;
    euler.set(r(orient.beta), r(orient.alpha), -r(orient.gamma), 'YXZ');
    camera.quaternion.setFromEuler(euler).multiply(q1).multiply(q0.setFromAxisAngle(zee, -r(screenAngle)));
  } else camera.rotation.set(-.95, 0, 0, 'YXZ');            // computer test: looking down at a stove
}
function fitCamera() {      // phone back cameras see about 66° across
  camera.aspect = innerWidth / innerHeight;
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(33)) / Math.max(camera.aspect, 1)));
  camera.updateProjectionMatrix();
}

/* put the kitchen on the burner you pinched */
function anchorAt(x, y) {
  camera.updateMatrixWorld();
  ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1), camera);
  const stoveTop = new THREE.Plane(V(0, 1, 0), stoveH);                   // y = -stoveH
  const hit = V(0, 0, 0);
  if (!ray.ray.intersectPlane(stoveTop, hit)) { hit.copy(camera.position).add(V(0, -stoveH, -stoveH * .8)); }
  kitchen.position.copy(hit);
  const f = V(0, 0, -1).applyQuaternion(camera.quaternion); f.y = 0; if (f.lengthSq() < 1e-4) f.set(0, 0, -1); f.normalize();
  kitchen.rotation.y = Math.atan2(-f.x, -f.z);
  kitchen.visible = true;
}

/* Smaller / Bigger: slide the whole kitchen farther or closer along your view, so the pan matches your real burner */
function resizeKitchen(f) {
  if (!kitchen.visible) return;
  const p = screenOf(kitchen);
  stoveH = THREE.MathUtils.clamp(stoveH * f, .3, 2); localStorage.setItem('kq-h', stoveH.toFixed(3));
  const rot = kitchen.rotation.y; anchorAt(p.x, p.y); kitchen.rotation.y = rot;
}

/* ---------------- the hand (MediaPipe or mouse/touch) ---------------- */
const hand = { x: innerWidth / 2, y: innerHeight / 2, pinch: false, seen: false, source: null };
let held = null, heldStep = -1, lastY = 0, shakeDir = 0, shakes = 0, pourT = 0, overT = 0;
let placing = true;        // first: show the game your burner
const ray = new THREE.Raycaster();

function screenOf(obj) { const p = V(0, obj.userData.center || 0, 0); obj.localToWorld(p); p.project(camera); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }
function handAt(h) {           // where the hand points, h metres above the stove top (kitchen coords)
  ray.setFromCamera(new THREE.Vector2(hand.x / innerWidth * 2 - 1, -(hand.y / innerHeight) * 2 + 1), camera);
  const p = V(0, h, 0); kitchen.localToWorld(p);
  const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(V(0, 1, 0), p), hit = V(0, 0, 0);
  return ray.ray.intersectPlane(pl, hit) ? kitchen.worldToLocal(hit) : null;
}
const spotOf = t => t === 'plate' ? (plate ? plate.position : PLATE_SPOT) : V(0, 0, 0);
const near = (p, t) => p && Math.hypot(p.x - spotOf(t).x, p.z - spotOf(t).z) < (t === 'plate' ? .12 : .13);
const handOver = t => near(held?.position, t) || near(handAt(.02), t);

const MAGNET = 46;   // px: a button this close to your finger still counts (fingers are big!)
function domUnder(x, y, r = MAGNET) {
  const hit = document.elementFromPoint(x, y)?.closest?.('[data-pick]'); if (hit || !r) return hit;
  let best = null, bd = r;
  for (const el of document.querySelectorAll('[data-pick]')) {
    if (!el.offsetParent && el.tagName !== 'HEADER') continue;
    const b = el.getBoundingClientRect(); if (!b.width) continue;
    const dx = Math.max(b.left - x, 0, x - b.right), dy = Math.max(b.top - y, 0, y - b.bottom), d = Math.hypot(dx, dy);
    const top = document.elementFromPoint(Math.min(Math.max(x, b.left + 2), b.right - 2), Math.min(Math.max(y, b.top + 2), b.bottom - 2));
    if (d < bd && top && el.contains(top)) { bd = d; best = el; }   // only buttons you can actually see
  }
  return best;
}
const overPanel = (x, y) => !!document.elementFromPoint(x, y)?.closest?.('.panel, #tabs, .card');
function pinchStart() {
  if (placing) { const d = domUnder(hand.x, hand.y); if (d) return pickDom(d); anchorAt(hand.x, hand.y); placing = false; sfx.good(); afterPlaced(); return; }
  const el = domUnder(hand.x, hand.y);
  if (el) return pickDom(el);
  if (busy) return;
  if (knob.visible && Math.hypot(screenOf(knob).x - hand.x, screenOf(knob).y - hand.y) < 70) return turnKnob();
}
function takeItem(id, el) {
  if (busy) return;
  const s = STEPS[step];
  if (!s || s.item !== id) { sfx.bad(); el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); say(s ? (s.item === 'knob' ? 'Not now! ' + s.hint : s.hint) : 'All done!', 'no'); return; }
  held = makeModel(id); heldStep = step; shakes = 0; pourT = 0; lastY = hand.y; shakeDir = 0;
  const p = handAt(LIFT); held.position.copy(p || V(0, LIFT, 0));
  sfx.grab(); el.classList.add('sel');
  const put = hand.source === 'hand' ? 'hold still there' : 'let go';
  say(s.how === 'pour' ? 'Hold the bottle over the pan to pour!' : s.how === 'shake' ? 'Hold it over the pan and shake your hand!' : s.target === 'free' ? `Bring it next to the pan and ${put}.` : `Now bring it to the ${s.target === 'burner' ? 'burner' : s.target} and ${put}.`);
}
function pinchMove(dt) {
  if (!held) return;
  const p = handAt(LIFT); if (p) held.position.lerp(p, Math.min(1, dt * 18));
  const s = STEPS[heldStep];
  if (s.how === 'pour') {
    const over = handOver('pan');
    held.rotation.z = THREE.MathUtils.lerp(held.rotation.z, over ? 1.9 : 0, dt * 6);
    if (over && held.rotation.z > 1.5) {
      for (let i = 0; i < 2; i++) spawn(0xf2c94c, .004, held.position.clone().add(V(-.07, -.03, 0)), V(rnd(-.03, .03), -.3, rnd(-.03, .03)), .5, 3);
      pourT += dt; if (pourT > 1.3) return succeed();
    }
  }
  if (s.how === 'shake') {
    if (handOver('pan')) overT = performance.now();
    const over = performance.now() - overT < 500, dy = hand.y - lastY;
    if (Math.abs(dy) > 6) {
      const dir = Math.sign(dy);
      if (dir !== shakeDir && over) {
        shakes++; sfx.shake();
        for (let i = 0; i < 8; i++) spawn(0x3b2a1a, .0022, held.position.clone().add(V(rnd(-.01, .01), -.01, rnd(-.01, .01))), V(rnd(-.05, .05), -.2, rnd(-.05, .05)), 1.2, 2);
        if (shakes === 3) say('Shake, shake… a little more!');
        if (shakes >= 8) return succeed();
      }
      shakeDir = dir; lastY = hand.y;
    }
    held.rotation.z = Math.PI + Math.sin(performance.now() / 60) * .2;      // upside down to shake
  }
}
function pinchEnd() {
  if (!held) return;
  const s = STEPS[heldStep];
  const p = handAt(LIFT); if (p) held.position.copy(p);
  if (s.target === 'free') { if (!handOver('pan')) return succeed(); say('Not on the pan! Put the plate next to it.', 'no'); return removeHeld(); }
  if (s.how === 'drop' && handOver(s.target)) return succeed();
  if ((s.how === 'pour' && pourT > .4) || (s.how === 'shake' && shakes >= 4)) return succeed();   // poured / shook enough before letting go
  // not there: it goes back to the panel
  say(s.how === 'drop' ? `Almost! Pick it again and let go right over the ${s.target === 'burner' ? 'burner (orange ring)' : s.target}.` : s.how === 'pour' ? 'Hold the bottle over the pan a bit longer.' : 'Shake it over the pan!', 'no');
  removeHeld();
}
function removeHeld() { if (!held) return; kitchen.remove(held.userData.shadow); kitchen.remove(held); held = null; document.querySelectorAll('.row.sel').forEach(r => r.classList.remove('sel')); }

/* ---------------- steps ---------------- */
let step = 0, busy = false, cooking = 0, moving = null;
const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
function enterStep() {
  showStep();
  const s = STEPS[step]; if (!s) return finish();
  targetRing.visible = s.target === 'burner' || s.target === 'pan';
  plateRing.visible = false;
  if (s.danger) { busy = true; $('sTitle').textContent = SAFETY[s.danger].title; $('sText').textContent = SAFETY[s.danger].text; $('safety').classList.remove('hide'); }
}
function closeSafety() { $('safety').classList.add('hide'); busy = false; say(STEPS[step].danger === 'stove' ? 'Stand back a little, then point at the knob.' : 'Open UTENSIL and take the SPATULA.'); }
function next() { step++; enterStep(); }

function succeed() {
  const s = STEPS[heldStep], id = s.item, o = held; held = null; sfx.good();
  document.querySelectorAll('.row.sel').forEach(r => r.classList.remove('sel'));
  o.rotation.set(0, 0, 0);
  if (id === 'pan') { o.position.set(0, 0, 0); pan = o; knob.visible = true; say(`${praise()} The pan is on your stove.`); }
  if (id === 'oil') { pan.userData.oil.visible = true; kitchen.remove(o.userData.shadow); kitchen.remove(o); say(`${praise()} Just a little oil.`); }
  if (id === 'sausage') { o.position.set(0, .009, 0); sausage = o; o.userData.shadow.visible = false; done.add('sausage'); renderNeeds(); say(`${praise()} Sausage is PROTEIN!`); }
  if (id === 'pepper') { kitchen.remove(o.userData.shadow); kitchen.remove(o); say(`${praise()} Smells good!`); }
  if (id === 'plate') { o.position.y = 0; plate = o; plateRing.visible = false; say(`${praise()} The plate is ready.`); }   // stays where you put it
  if (id === 'bun') { o.position.copy(plate.position).add(V(0, .012, 0)); bun = o; o.userData.shadow.visible = false; done.add('bun'); renderNeeds(); say(`${praise()} Buns are CARBS!`); }
  if (id === 'spatula') {   // lift the hot sausage into the bun
    busy = true; o.userData.shadow.visible = false; moving = { t: 0, spatula: o, from: sausage.position.clone(), to: plate.position.clone().add(V(0, .03, 0)) };
    say('Slide it gently…'); return;
  }
  if (id === 'lettuce') { o.position.copy(plate.position).add(V(0, .022, .028)); o.rotation.y = .1; o.userData.shadow.visible = false; done.add('lettuce'); renderNeeds(); say(`${praise()} Lettuce is FIBER!`); }
  next();
}
function turnKnob() {
  const s = STEPS[step];
  if (!s || s.item !== 'knob') { sfx.bad(); say(flames.visible ? 'Not yet! Finish this step first.' : 'Not yet! The pan needs oil and food first.', 'no'); return; }
  sfx.click();
  if (!flames.visible) {
    knob.rotation.y = -Math.PI / 2; flames.visible = true; sfx.sizzleOn(); busy = true; cooking = .0001;
    say("Sizzle! Hot oil can jump. That's why we stand back.");
  } else {
    knob.rotation.y = 0; flames.visible = false; sfx.sizzleOff(); say(`${praise()} Always turn the fire off.`); next();
  }
}
function finish() {
  targetRing.visible = false; sfx.win(); say('You did it, chef! 🌭');
  const colors = [0xf08a3c, 0x9fc6c9, 0xffd166, 0xef476f, 0x06d6a0];
  for (let i = 0; i < 90; i++) spawn(colors[i % 5], .006, (plate ? plate.position : PLATE_SPOT).clone().add(V(0, .08, 0)), V(rnd(-.5, .5), rnd(.8, 1.4), rnd(-.5, .5)), 2.5, 2);
  setTimeout(() => $('done').classList.remove('hide'), 1400);
}
function afterPlaced() {
  $('place').classList.remove('hide');
  say("Great, that's your burner! Pan ring too big or small? Use Smaller / Bigger. Then open UTENSIL and choose the PAN.");
  enterStep();
}

/* ---------------- input: mouse / touch act like a hand ---------------- */
addEventListener('pointerdown', e => {
  if (!started) return;      // a touch on the screen always works, even while hand tracking is on
  Object.assign(hand, { x: e.clientX, y: e.clientY, pinch: true, seen: true, source: 'pointer' }); pinchStart();
});
addEventListener('pointermove', e => { if (hand.source === 'hand') return; Object.assign(hand, { x: e.clientX, y: e.clientY, seen: true, source: 'pointer' }); });
addEventListener('pointerup', () => { if (hand.source !== 'pointer') return; hand.pinch = false; pinchEnd(); });

/* ---------------- hand tracking ---------------- */
const video = $('cam'), hc = $('hand'), hx = hc.getContext('2d');
let landmarker = null, lastVideoTime = -1, lostFor = 0, lastP = null;
async function loadHands() {
  try {
    const { FilesetResolver, HandLandmarker } = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
    const files = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
    const opts = d => ({ baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate: d }, runningMode: 'VIDEO', numHands: 1, minHandDetectionConfidence: .3, minHandPresenceConfidence: .3, minTrackingConfidence: .3 });
    try { landmarker = await HandLandmarker.createFromOptions(files, opts('GPU')); } catch (e) { landmarker = await HandLandmarker.createFromOptions(files, opts('CPU')); }
    $('chip').textContent = '☝️ Show one finger to the camera';
  } catch (e) { console.warn(e); $('chip').textContent = 'Hand tracking not available: use your finger on the screen'; }
}
function toScreen(lm) { const vw = video.videoWidth, vh = video.videoHeight, s = Math.max(innerWidth / vw, innerHeight / vh); return { x: lm.x * vw * s + (innerWidth - vw * s) / 2, y: lm.y * vh * s + (innerHeight - vh * s) / 2 }; }
const BONES = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
function trackHands(dt) {
  if (!landmarker || video.readyState < 2 || video.currentTime === lastVideoTime) return;
  lastVideoTime = video.currentTime;
  const lms = landmarker.detectForVideo(video, performance.now()).landmarks?.[0];
  if (!lms) {
    lostFor += dt;
    if (lostFor > .3 && hand.source === 'hand') { hand.seen = false; lastP = null; }   // keep holding things: no accidental drops
    $('chip').classList.remove('on'); $('chip').textContent = '☝️ Show one finger to the camera'; return;
  }
  lostFor = 0;
  if (hand.source === 'pointer' && hand.pinch) return;      // a finger is dragging on the screen right now
  const P = lastP = lms.map(toScreen), tip = P[8], first = hand.source !== 'hand' || !hand.seen;
  hand.source = 'hand'; hand.seen = true; hand.pinch = false;
  // a far-away (small) hand jitters more on screen, so smooth it a bit more
  const size = Math.hypot(P[0].x - P[9].x, P[0].y - P[9].y), k = size < 60 ? .3 : .45;
  hand.x = first ? tip.x : THREE.MathUtils.lerp(hand.x, tip.x, k); hand.y = first ? tip.y : THREE.MathUtils.lerp(hand.y, tip.y, k);
  $('chip').classList.add('on'); $('chip').textContent = held ? '☝️ Holding: move it and hold still to put it down' : '☝️ Point and hold to choose';
}

/* point-and-hold: keep your fingertip on something for a moment to choose it */
const DWELL = { dom: .65, knob: .75, drop: .7, burner: 1, cancel: 1 };
let dw = { key: null, t: 0, x: 0, y: 0, need: 1 }, lockKey = null;
function dwellUpdate(dt) {
  if (hand.source !== 'hand' || !hand.seen) { dw.key = null; dw.t = 0; return; }
  let key = null, el = null, kind = null;
  const panel = overPanel(hand.x, hand.y);
  if (placing) { el = domUnder(hand.x, hand.y); if (el) kind = 'dom'; else kind = 'burner'; }
  else if (held) {
    const s = STEPS[heldStep];
    if (!panel) held.userData.left = true;
    if (panel && held.userData.left) kind = 'cancel';
    else if (s.how === 'drop' && !panel && (s.target === 'free' ? !handOver('pan') : handOver(s.target))) kind = 'drop';
  } else {
    el = domUnder(hand.x, hand.y);
    if (el) kind = 'dom';
    else if (!busy && knob.visible && Math.hypot(screenOf(knob).x - hand.x, screenOf(knob).y - hand.y) < 80) kind = 'knob';
  }
  if (kind) key = kind === 'dom' ? 'dom:' + el.dataset.pick : kind;
  if (key !== lockKey) lockKey = null;
  const moved = Math.hypot(hand.x - dw.x, hand.y - dw.y) > (kind === 'dom' ? 60 : 32);
  if (key !== dw.key || (moved && kind !== 'dom')) dw = { key, t: 0, x: hand.x, y: hand.y, need: DWELL[kind] || 1 };
  if (!key || key === lockKey) { dw.t = 0; return; }
  dw.t += dt;
  if (dw.t < dw.need) return;
  lockKey = key.startsWith('dom:size') ? null : key; dw.t = 0;   // fire once (size buttons repeat), then wait until you point somewhere else
  if (kind === 'dom') pickDom(el);
  else if (kind === 'knob') turnKnob();
  else if (kind === 'drop') pinchEnd();
  else if (kind === 'cancel') { say('OK, put it back. Choose again!'); removeHeld(); }
  else if (kind === 'burner') { anchorAt(hand.x, hand.y); placing = false; sfx.good(); afterPlaced(); }
}
function drawHand() {
  hx.clearRect(0, 0, hc.width, hc.height);
  if (hand.source !== 'hand' || !hand.seen || !lastP) return;
  const P = lastP;
  hx.lineWidth = 3; hx.strokeStyle = 'rgba(255,255,255,.6)'; hx.beginPath(); for (const [a, b] of BONES) { hx.moveTo(P[a].x, P[a].y); hx.lineTo(P[b].x, P[b].y); } hx.stroke();
  // cursor + a ring that fills while you hold still
  hx.fillStyle = '#fff'; hx.beginPath(); hx.arc(hand.x, hand.y, 7, 0, 7); hx.fill();
  hx.lineWidth = 5; hx.strokeStyle = 'rgba(255,255,255,.55)'; hx.beginPath(); hx.arc(hand.x, hand.y, 20, 0, 7); hx.stroke();
  if (dw.key && dw.key !== lockKey && dw.t > 0) {
    hx.strokeStyle = '#f08a3c'; hx.beginPath(); hx.arc(hand.x, hand.y, 20, -Math.PI / 2, -Math.PI / 2 + Math.min(dw.t / dw.need, 1) * Math.PI * 2); hx.stroke();
  }
}

/* hover: highlight what the hand is pointing at in the panels */
let hoverEl = null;
function updateHover() {
  const el = hand.seen && hand.source === 'hand' && !held ? domUnder(hand.x, hand.y) : null;
  if (el !== hoverEl) { hoverEl?.classList.remove('hover'); el?.classList.add('hover'); hoverEl = el; }
}

/* ---------------- start ---------------- */
let started = false;
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (isIOS && !navigator.standalone) $('homeTip').classList.remove('hide');
$('go').onclick = async () => {
  audio();
  if (typeof DeviceOrientationEvent?.requestPermission === 'function') { try { await DeviceOrientationEvent.requestPermission(); } catch (e) {} }
  // full screen + landscape lock where the phone allows it (Android); never wait for it
  try { document.documentElement.requestFullscreen?.()?.then(() => screen.orientation?.lock?.('landscape'))?.catch(() => {}); } catch (e) {}
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    video.srcObject = stream; video.style.display = 'block'; loadHands();
  } catch (e) {
    document.body.style.background = 'url(assets/stove-test.jpg) center / cover, #777';
    $('chip').textContent = 'No camera here: use the mouse';
  }
  $('start').remove(); started = true;
  renderList(); renderNeeds(); showStep();
  say('Point your phone at your stove. Then point your finger at (or tap) the burner you will use.');
};
function resize() { fitCamera(); renderer.setSize(innerWidth, innerHeight); hc.width = innerWidth; hc.height = innerHeight; }
addEventListener('resize', resize); resize();
renderList();

/* ---------------- loop ---------------- */
const clock = new THREE.Clock();
renderer.setAnimationLoop(t => {
  const dt = Math.min(clock.getDelta(), .1);
  applyOrientation(); trackHands(dt); updateHover(); dwellUpdate(dt); drawHand();
  if (kitchen.visible) {
    if (hand.pinch || (held && hand.source === 'hand')) pinchMove(dt);
    targetRing.scale.setScalar(1 + Math.sin(t / 200) * .04);
    for (const c of kitchen.children) if (c.userData.shadow && c.userData.shadow.visible) {
      const sh = c.userData.shadow; sh.position.x = c.position.x; sh.position.z = c.position.z;
      const h = Math.max(0, c.position.y); sh.material.opacity = .25 * Math.max(.2, 1 - h * 6); sh.scale.setScalar(1 + h * 2);
    }
    if (cooking > 0) {
      cooking += dt; const k = Math.min(cooking / COOK_SECONDS, 1);
      sausage.userData.body.material.color.lerpColors(new THREE.Color(0xd8705f), new THREE.Color(0x9a3a22), k);
      if (k > .5) sausage.userData.cuts.forEach(c => c.visible = true);
      sausage.rotation.y = Math.sin(t / 300) * .05;
      if (Math.random() < dt * 14) spawn(0xffd54a, .0035, V(rnd(-.05, .05), .03, rnd(-.05, .05)), V(rnd(-.25, .25), rnd(.4, .8), rnd(-.25, .25)), 1);
      if (k >= 1) { cooking = 0; busy = false; say('The sausage is cooked! Now open SAUCE and shake a little PEPPER.'); next(); }
    }
    if (flames.visible) for (const f of flames.children) f.scale.y = 1 + Math.sin(t / 60 + f.userData.ph) * .35;
    if (moving) {
      moving.t += dt / 1.2; const k = Math.min(moving.t, 1);
      sausage.position.lerpVectors(moving.from, moving.to, k); sausage.position.y += Math.sin(k * Math.PI) * .1;
      moving.spatula.position.copy(sausage.position).add(V(0, -.014, 0));
      if (k >= 1) { kitchen.remove(moving.spatula); moving = null; busy = false; say('Perfect landing!'); next(); }
    }
    updateParts(dt);
  }
  renderer.render(scene, camera);
});

window.KQ = { hand, get step() { return step; }, get held() { return held; }, kitchen, camera, knob, THREE,
  tick(dt) { applyOrientation(); kitchen.updateMatrixWorld(true); camera.updateMatrixWorld(); updateHover(); dwellUpdate(dt); if (held && hand.source === 'hand') pinchMove(dt); } };   // test helper: run one frame by hand

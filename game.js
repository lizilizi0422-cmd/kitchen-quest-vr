/* =========================================================
   Kitchen Quest VR — I Am The Chef (phone, landscape)
   - The phone's back camera shows YOUR real stove.
   - Choose a dish (HOTDOG / VEGE-SALAD / SANDWICH), point at your burner once.
   - Glass panels like the Unity prototype: INGREDIENT / SAUCE / UTENSIL.
   - Point at an item and hold still → a 3D version follows your finger →
     bring it where it goes and hold still to put it down.
     (Touch the screen works too: tap, or drag and let go.)
   Hand tracking: MediaPipe.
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
  bread:    { name: 'Bread',       img: 'carbs.png',     tab: 'ingredient', cat: 'carbs',   desc: 'Soft sliced bread, perfect for sandwiches.' },
  sausage:  { name: 'Sausage',     img: 'regou.png',     tab: 'ingredient', cat: 'protein', desc: 'Made from ground meat like beef or pork, seasoned with spices.' },
  egg:      { name: 'Egg',         img: 'egg.svg',       tab: 'ingredient', cat: 'protein', desc: 'Full of protein! Crack it gently into the pan.' },
  lettuce:  { name: 'Lettuce',     img: 'yezi.png',      tab: 'ingredient', cat: 'fiber',   desc: 'Green vegetable adding vitamins and fiber.' },
  greens:   { name: 'Bok Choy',    img: 'fiber.png',     tab: 'ingredient', cat: 'fiber',   desc: 'Crunchy leafy greens full of fiber and vitamins.' },
  dressing: { name: 'Salad Dressing', img: 'dressing.png', tab: 'ingredient', cat: 'fat',   desc: 'Choose different flavors for your taste. Each flavor has different fats and calories.' },
  salt:     { name: 'Salt',        img: 'salt.png',      tab: 'sauce', desc: 'Salt is a mineral that makes food taste better. Just a pinch is enough!' },
  pepper:   { name: 'Pepper',      img: 'pepper.png',    tab: 'sauce', desc: 'Pepper is a spice made from dried peppercorns that adds a spicy, warm flavor to food.' },
  oil:      { name: 'Olive Oil',   img: 'olive-oil.png', tab: 'sauce', group: 'fat', desc: 'Olive oil is a healthy oil made from pressed olives. It is good for the heart.' },
  vinegar:  { name: 'Vinegar',     img: 'vinegar.png',   tab: 'sauce', desc: 'Vinegar has a strong sour taste. This sour flavor can make food taste fresh.' },
  soy:      { name: 'Soy Sauce',   img: 'soy-sauce.png', tab: 'sauce', desc: 'Soy sauce is a salty, brown liquid. It adds a savory flavor to foods.' },
  water:    { name: 'Water',       img: 'bottle.png',    tab: 'sauce', desc: 'Clean water for washing fruits and veggies before cooking.' },
  pan:      { name: 'Pan',         img: 'pan.png',       tab: 'utensil', desc: 'A flat pan for frying. Always keep the handle turned inward!' },
  plate:    { name: 'Plate',       img: 'plate.png',     tab: 'utensil', desc: 'Where your finished dish goes.' },
  board:    { name: 'Cutting Board', img: 'board.svg',   tab: 'utensil', desc: 'A safe, flat place for cutting food.' },
  spatula:  { name: 'Spatula',     img: 'spatula.svg',   tab: 'utensil', desc: 'Lifts and flips hot food so your fingers stay safe.' },
  knife:    { name: 'Knife',       img: 'knife.png',     tab: 'utensil', desc: 'Sharp! Only use it with a grown-up and on a cutting board.' },
  lid:      { name: 'Pot Lid',     img: 'guogai.png',    tab: 'utensil', desc: 'Covers a pot to keep heat in and stop splashes.' },
};
const SAFETY = {
  stove:   { title: 'Hot stove!',   text: 'The stove gets very hot! Ask a grown-up to turn on the fire. Never touch the pan or the flame, and never leave the stove alone.', after: 'Stand back a little, then point at the knob.' },
  oil:     { title: 'Hot oil!',     text: 'Hot oil can splash! Stand back a little, keep your face away from the pan, and let a grown-up help you.', after: 'Stand back, then point at the knob.' },
  hotfood: { title: 'Still hot!',   text: 'Food from the pan is still hot. Use a spatula, never your fingers, and let it cool a little before eating.', after: 'Open UTENSIL and take the SPATULA.' },
  knife:   { title: 'Sharp knife!', text: 'Knives are sharp! Ask a grown-up to help. Hold the handle, keep your fingers away from the blade, and always cut on a cutting board.', after: 'Open UTENSIL and take the KNIFE.' },
};
/* steps — target: where it goes ('burner' | 'pan' | 'plate' | 'board' | 'free')
   how: 'drop' | 'pour' (hold over) | 'shake' | 'chop' | 'knob'.  carry: the spatula moves that food to the plate. */
const RECIPES = [
  { id: 'hotdog', name: 'HOTDOG', cal: '250-300 Calorie', img: 'hotdog.png', steps: [
    { text: 'Put the pan on the stove',       item: 'pan',      target: 'burner', how: 'drop',  hint: 'Open UTENSIL and choose the PAN.' },
    { text: 'Pour a little olive oil',        item: 'oil',      target: 'pan',    how: 'pour',  hint: 'Oil lives in the SAUCE tab.' },
    { text: 'Put the sausage in the pan',     item: 'sausage',  target: 'pan',    how: 'drop',  hint: 'Sausage is a PROTEIN. Look in INGREDIENT → PROTEIN!' },
    { text: 'Turn on the fire',               item: 'knob', on: true, danger: 'stove', cooked: 'The sausage is cooked! Now open SAUCE and shake a little PEPPER.', hint: 'Point at the knob next to the pan.' },
    { text: 'Shake a little pepper',          item: 'pepper',   target: 'pan',    how: 'shake', hint: 'A warm, spicy powder… find it in SAUCE.' },
    { text: 'Turn off the fire',              item: 'knob', on: false,            hint: 'Always turn the fire off! Point at the knob.' },
    { text: 'Put a plate next to the pan',    item: 'plate',    target: 'free',   how: 'drop',  hint: 'Look in UTENSIL for something to serve on.' },
    { text: 'Put the bun on the plate',       item: 'bun',      target: 'plate',  how: 'drop',  hint: 'Buns are CARBS. Look in INGREDIENT → CARBS!' },
    { text: 'Spatula: sausage → bun',         item: 'spatula',  target: 'pan',    how: 'drop',  carry: 'sausage', danger: 'hotfood', hint: "Don't use fingers, the sausage is hot! Find a tool in UTENSIL." },
    { text: 'Add a lettuce leaf',             item: 'lettuce',  target: 'plate',  how: 'drop',  off: [0, .03], hint: 'Lettuce is FIBER. Look in INGREDIENT → FIBER!' },
    { text: 'Squeeze some salad dressing',    item: 'dressing', target: 'plate',  how: 'pour',  hint: 'Dressing is a FAT. Look in INGREDIENT → FAT!' },
  ] },
  { id: 'salad', name: 'VEGE-SALAD', cal: '50-100 Calorie', img: 'salad.png', steps: [
    { text: 'Put the cutting board down',     item: 'board',    target: 'free',   how: 'drop',  hint: 'Look in UTENSIL for a cutting board.' },
    { text: 'Put the lettuce on the board',   item: 'lettuce',  target: 'board',  how: 'drop',  hint: 'Lettuce is FIBER. Look in INGREDIENT → FIBER!' },
    { text: 'Rinse it with clean water',      item: 'water',    target: 'board',  how: 'pour',  hint: 'Always wash veggies first! Water is in the SAUCE tab.' },
    { text: 'Chop the lettuce',               item: 'knife',    target: 'board',  how: 'chop',  danger: 'knife', hint: 'We need something sharp. Check UTENSIL.' },
    { text: 'Put a plate next to the board',  item: 'plate',    target: 'free',   how: 'drop',  hint: 'Look in UTENSIL for something to serve on.' },
    { text: 'Spatula: lettuce → plate',       item: 'spatula',  target: 'board',  how: 'drop',  carry: 'lettuce', hint: 'Use a tool to move the lettuce. Check UTENSIL.' },
    { text: 'Add some bok choy',              item: 'greens',   target: 'plate',  how: 'drop',  off: [.02, -.01], hint: 'More FIBER! Look in INGREDIENT → FIBER.' },
    { text: 'Drizzle a little olive oil',     item: 'oil',      target: 'plate',  how: 'pour',  hint: 'Oil is in the SAUCE tab.' },
    { text: 'Add a splash of vinegar',        item: 'vinegar',  target: 'plate',  how: 'pour',  hint: 'Something sour… look in SAUCE.' },
    { text: 'Shake a tiny pinch of salt',     item: 'salt',     target: 'plate',  how: 'shake', hint: 'Salt is in the SAUCE tab.' },
  ] },
  { id: 'sandwich', name: 'SANDWICH', cal: '280-350 Calorie', img: 'sandwich.png', steps: [
    { text: 'Put the pan on the stove',       item: 'pan',      target: 'burner', how: 'drop',  hint: 'Which utensil do we fry in? Check UTENSIL.' },
    { text: 'Pour a little olive oil',        item: 'oil',      target: 'pan',    how: 'pour',  hint: 'Oil is in the SAUCE tab.' },
    { text: 'Crack the egg into the pan',     item: 'egg',      target: 'pan',    how: 'drop',  hint: 'Eggs are PROTEIN. Look in INGREDIENT → PROTEIN!' },
    { text: 'Turn on the fire',               item: 'knob', on: true, danger: 'oil', cooked: 'The egg is cooked! Now turn the fire off.', hint: 'Point at the knob next to the pan.' },
    { text: 'Turn off the fire',              item: 'knob', on: false,            hint: 'Always turn the fire off! Point at the knob.' },
    { text: 'Put a plate next to the pan',    item: 'plate',    target: 'free',   how: 'drop',  hint: 'Look in UTENSIL for something to serve on.' },
    { text: 'Put the bread on the plate',     item: 'bread',    target: 'plate',  how: 'drop',  hint: 'Bread is CARBS. Look in INGREDIENT → CARBS!' },
    { text: 'Add a lettuce leaf',             item: 'lettuce',  target: 'plate',  how: 'drop',  hint: 'Lettuce is FIBER. Look in INGREDIENT → FIBER!' },
    { text: 'Spatula: egg → sandwich',        item: 'spatula',  target: 'pan',    how: 'drop',  carry: 'egg', danger: 'hotfood', hint: 'The egg is hot! Find a tool in UTENSIL.' },
    { text: 'Shake a little salt',            item: 'salt',     target: 'plate',  how: 'shake', hint: 'Salt is in the SAUCE tab.' },
  ] },
];
const ADVANCED = [{ name: 'TOMATO & EGG', cal: '200-250 Calorie' }, { name: 'STEAK', cal: '400-500 Calorie' }, { name: 'PASTA', cal: '350-450 Calorie' }];
const PRAISE = ['Great!', 'Excellent!', 'Nice job!', 'Yummy!', 'Super chef!'];
const COOK_SECONDS = 6;
const LIFT = .1;                      // m above the stove while you hold something
let stoveH = +localStorage.getItem('kq-h2') || .5;   // m from phone down to the stove top (no depth sensor on the web); Smaller/Bigger changes it
const KNOB_SPOT = new THREE.Vector3(.17, .01, .15);
const ADD = { bun: .012, sausage: .016, lettuce: .008, bread: .014, egg: .008, greens: .012, chopped: .01 };   // how much each layer adds on the plate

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
  chop: () => tone(220, .06, 'square', .08),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'triangle', .14, i * .12)),
  sizzleOn() {
    if (sizzle) return;
    const a = audio(), len = a.sampleRate * 2, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .02 ? 1 : .35);
    const src = a.createBufferSource(), hp = a.createBiquadFilter(), g = a.createGain();
    src.buffer = buf; src.loop = true; hp.type = 'highpass'; hp.frequency.value = 2500; g.gain.value = .12; src.connect(hp).connect(g).connect(a.destination); src.start(); sizzle = src;
  },
  sizzleOff() { if (sizzle) { sizzle.stop(); sizzle = null; } },
};

/* ---------------- game state ---------------- */
let mode = 'start', R = RECIPES[0], STEPS = R.steps, step = 0, busy = false, cooking = 0, moving = null, startTime = 0;
let level = 'basic', tab = 'ingredient', cat = null;
const cooked = () => { try { return JSON.parse(localStorage.getItem('kq-done')) || []; } catch (e) { return []; } };
function setMode(m) { mode = m; document.body.classList.remove('mode-start', 'mode-menu', 'mode-cook', 'mode-done'); document.body.classList.add('mode-' + m); }

/* ---------------- menu: RECIPE CHOOSING ---------------- */
function renderMenu() {
  const doneList = cooked(), unlocked = RECIPES.every(r => doneList.includes(r.id));
  document.querySelectorAll('.lvl').forEach(b => b.classList.toggle('on', b.dataset.pick === 'level:' + level));
  $('lvlAdv').innerHTML = (unlocked ? '' : `<img class="lock" src="${IMG}lock.png" alt="">`) + 'ADVANCED';
  if (level === 'basic') {
    $('menuRow').innerHTML = RECIPES.map(r => `<div class="dishcard" data-pick="dish:${r.id}">${doneList.includes(r.id) ? '<span class="ok">✓</span>' : ''}
      <img class="food" src="${IMG + r.img}" alt=""><b>${r.name}</b><small>${r.cal}</small></div>`).join('');
    const n = RECIPES.filter(r => doneList.includes(r.id)).length;
    $('menuFoot').textContent = `Basic dishes cooked: ${n} / ${RECIPES.length}` + (unlocked ? ' — Advanced menu unlocked!' : ' · Point at a dish and hold still');
  } else {
    $('menuRow').innerHTML = ADVANCED.map(a => `<div class="dishcard locked" data-pick="soon"><div class="ph">${unlocked ? a.name : `<img src="${IMG}lock.png" alt="">`}</div>
      <b>${unlocked ? a.name : '???'}</b><small>${unlocked ? a.cal : 'Locked'}</small></div>`).join('');
    $('menuFoot').textContent = unlocked ? 'Advanced recipes are on the way — check back soon!' : 'Cook all 3 basic dishes to unlock the advanced menu!';
  }
}
function renderStartChips() {
  const d = cooked();
  $('startChips').innerHTML = RECIPES.map(r => `<span class="chip-dish"><img src="${IMG + r.img}" alt="">${r.name}${d.includes(r.id) ? ' <span class="tick">✓</span>' : ''}</span>`).join('');
}
function goMenu() {
  removeHeld(); sfx.sizzleOff(); busy = false; cooking = 0; $('safety').classList.add('hide');
  renderMenu(); setMode('menu');
}

/* ---------------- cooking panels ---------------- */
const recipeItems = () => new Set(STEPS.map(s => s.item));
function row(attrs, img, name, desc) { return `<div class="row" ${attrs}><img src="${img}" alt=""><div><b>${name}</b><span>${desc}</span></div></div>`; }
function renderList() {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.pick === 'tab:' + tab));
  let html = '';
  if (tab === 'ingredient') {
    $('leftTitle').textContent = 'INGREDIENT';
    for (const [id, c] of Object.entries(CATEGORIES)) html += row(`data-pick="cat:${id}"`, c.img, c.name, c.desc).replace('class="row"', `class="row${cat === id ? ' sel' : ''}"`);
  } else {
    $('leftTitle').textContent = tab.toUpperCase();
    for (const [id, it] of Object.entries(ITEMS)) if (it.tab === tab) html += row(`data-pick="item:${id}"`, IMG + it.img, it.name, it.desc);
  }
  $('list').innerHTML = html;
  renderPop(); hintTab();
}
function renderPop() {
  const show = tab === 'ingredient' && cat;
  $('catPop').classList.toggle('hide', !show); document.body.classList.toggle('pop-open', !!show); if (!show) return;
  const c = CATEGORIES[cat], used = recipeItems(), mine = Object.entries(ITEMS).filter(([, it]) => it.cat === cat);
  const need = mine.filter(([id]) => used.has(id)), other = mine.filter(([id]) => !used.has(id));
  $('popTitle').textContent = `The ${c.name} needed in ${R.name.toLowerCase()}`;
  let html = need.length ? need.map(([id, it]) => `<div class="need" data-pick="item:${id}"><img src="${IMG + it.img}" alt=""><b>${it.name}</b><span>${it.desc}</span></div>`).join('')
    : `<div class="need none">No ${c.name.toLowerCase()} in this dish!</div>`;
  if (other.length) html += `<div class="others">Other types of ${c.name}</div>` + other.map(([id, it]) => row(`data-pick="item:${id}"`, IMG + it.img, it.name, it.desc)).join('');
  $('popList').innerHTML = html;
}
function renderDish() {
  $('dishName').textContent = R.name; $('dishName').classList.toggle('long', R.name.length > 8); $('dishImg').src = IMG + R.img; $('dishCal').textContent = R.cal;
  $('stepList').innerHTML = STEPS.map((s, i) => `<li><span class="n">${i + 1}</span>${s.text}</li>`).join('');
}
function hintTab() {   // the tab you need next glows
  const s = STEPS[step]; const need = s && ITEMS[s.item]?.tab;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('hint', mode === 'cook' && !placing && !!need && t.dataset.pick === 'tab:' + need && need !== tab));
}
function showStep() {
  const s = STEPS[step];
  $('place').classList.toggle('hide', !(mode === 'cook' && (placing || (anchored && step === 0))));
  document.querySelector('#place [data-pick=recenter]').hidden = placing;
  $('stepNum').textContent = s ? `${step + 1}/${STEPS.length}` : '✓';
  $('stepText').textContent = placing ? 'Show me your burner' : s ? s.text : `${R.name} is ready!`;
  $('stepCount').textContent = `${Math.min(step, STEPS.length)}/${STEPS.length}`;
  $('dishBar').style.width = (step / STEPS.length * 100) + '%';
  [...$('stepList').children].forEach((li, i) => { li.classList.toggle('done', i < step); li.classList.toggle('cur', i === step); });
  const cur = $('stepList').children[step]; if (cur) $('stepList').scrollTop = cur.offsetTop - $('stepList').clientHeight / 2 + cur.clientHeight / 2;
  hintTab();
}
function showPraise(text) { const p = $('praise'); $('praiseText').textContent = text; p.classList.remove('hide'); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; clearTimeout(showPraise.t); showPraise.t = setTimeout(() => p.classList.add('hide'), 1200); }

/* point / click on a panel element */
function pickDom(el) {
  const v = el.dataset.pick; sfx.tap();
  if (v.startsWith('tab:')) { if (tab !== v.slice(4)) $('list').scrollTop = 0; tab = v.slice(4); cat = null; renderList(); }
  else if (v.startsWith('cat:')) { cat = cat === v.slice(4) ? null : v.slice(4); renderList(); }
  else if (v === 'back') { cat = null; renderList(); }
  else if (v.startsWith('item:')) return takeItem(v.slice(5), el);
  else if (v === 'ok') closeSafety();
  else if (v.startsWith('dish:')) startDish(v.slice(5));
  else if (v.startsWith('level:')) { level = v.slice(6); renderMenu(); }
  else if (v === 'soon') { sfx.bad(); el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); }
  else if (v === 'menu') goMenu();
  else if (v === 'again') startDish(R.id);
  else if (v.startsWith('size:')) resizeKitchen(v.endsWith('+') ? 1 / 1.12 : 1.12);
  else if (v === 'recenter') { placing = true; removeHeld(); showStep(); say(`Point at (or tap) the middle of your burner${hand.source === 'hand' ? ' and hold still' : ''}.`); }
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
const rnd = (a, b) => a + Math.random() * (b - a);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// the "kitchen" is anchored on your real burner (origin = burner centre, stove top)
const kitchen = new THREE.Group(); kitchen.visible = false; scene.add(kitchen);
const shadowMat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .25, depthWrite: false });
const shadow = r => { const s = new THREE.Mesh(new THREE.CircleGeometry(r, 28), shadowMat.clone()); s.rotation.x = -Math.PI / 2; s.position.y = .001; return s; };

// where things go: a glowing yellow ring
const targetRing = mesh(kitchen, new THREE.RingGeometry(.1, .112, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: .95, depthWrite: false }), 0, .003, 0);

// flames on your real burner
const flames = new THREE.Group(); flames.visible = false; kitchen.add(flames);
for (let i = 0; i < 16; i++) {
  const a = i / 16 * Math.PI * 2;
  mesh(flames, new THREE.ConeGeometry(.008, .024, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x3d8bff : 0x6fb1ff, transparent: true, opacity: .9 }), Math.cos(a) * .112, .012, Math.sin(a) * .112).userData.ph = Math.random() * 6;
}

// knob (point at it to turn the fire on/off)
const knob = new THREE.Group(); knob.position.copy(KNOB_SPOT); kitchen.add(knob); knob.visible = false;
mesh(knob, new THREE.CylinderGeometry(.026, .03, .022, 32), std(0xe9e9ee, { metalness: .6, roughness: .25 }), 0, .011, 0);
mesh(knob, new THREE.BoxGeometry(.008, .006, .034), std(0xf08a3c), 0, .024, 0);
knob.add(shadow(.034));
knob.userData = { id: 'knob', center: .015 };

/* 3D models */
const bottle = (g, body, cap, h = .14, r = .03) => {
  mesh(g, lathe([[0, 0], [r * .93, 0], [r, r * .27], [r, h * .57], [r * .43, h * .86], [r * .37, h], [0, h]]), body);
  mesh(g, new THREE.CylinderGeometry(r * .4, r * .4, .02, 16), cap, 0, h + .008, 0);
};
const shaker = (g, body, fill, cap) => {
  mesh(g, lathe([[0, 0], [.02, 0], [.021, .06], [.019, .064], [0, .064]]), body);
  mesh(g, lathe([[0, .01], [.017, .01], [.017, .045], [0, .045]]), fill);
  mesh(g, lathe([[0, .062], [.021, .062], [.02, .078], [.011, .088], [0, .09]]), cap);
};
const leafy = (g, color, n, spread, size = .03) => {
  for (let i = 0; i < n; i++) {
    const l = mesh(g, new THREE.SphereGeometry(size, 12, 8), std(color, { roughness: .6 }), rnd(-spread, spread), .004 + i * .0015, rnd(-spread, spread) * .8);
    l.scale.set(1.2, .18, .7); l.rotation.y = rnd(0, Math.PI);
  }
};
const MODELS = {
  pan: g => {
    mesh(g, lathe([[0, 0], [.085, 0], [.095, .006], [.105, .035], [.1, .036], [.09, .008], [0, .008]], 48), std(0x26262a, { roughness: .35, metalness: .4, side: THREE.DoubleSide }));
    mesh(g, new THREE.BoxGeometry(.16, .012, .024), std(0x1c1c1f, { roughness: .4 }), .185, .03, 0).rotation.z = .12;
    const oil = mesh(g, new THREE.CircleGeometry(.08, 40), std(0xf2c94c, { transparent: true, opacity: .55, roughness: .05 }), 0, .0095, 0);
    oil.rotation.x = -Math.PI / 2; oil.visible = false; g.userData.oil = oil;
  },
  oil: g => bottle(g, std(0xf2c230, { transparent: true, opacity: .85, roughness: .1 }), std(0x5a3a1c)),
  vinegar: g => bottle(g, std(0x5b2b17, { transparent: true, opacity: .9, roughness: .1 }), std(0xe8dccb), .13),
  water: g => bottle(g, std(0xbfe3ff, { transparent: true, opacity: .6, roughness: .05 }), std(0x2f7de1), .15),
  dressing: g => bottle(g, std(0xf4f1e8, { roughness: .3 }), std(0x2b5bd7), .12, .032),
  pepper: g => shaker(g, std(0xf4f4f4, { transparent: true, opacity: .9, roughness: .15 }), std(0x9a7a3a), std(0xf0f0f0, { metalness: .2 })),
  salt: g => shaker(g, std(0xf4f4f4, { transparent: true, opacity: .9, roughness: .15 }), std(0xffffff), std(0x9ccf4a)),
  sausage: g => {
    const s = mesh(g, new THREE.CapsuleGeometry(.014, .085, 8, 16), std(0xd8705f, { roughness: .45 }), 0, .015, 0); s.rotation.z = Math.PI / 2; g.userData.body = s;
    g.userData.cuts = [];
    for (let i = -2; i <= 2; i++) { const c = mesh(g, new THREE.BoxGeometry(.003, .004, .02), std(0x5a2416), i * .018, .029, 0); c.rotation.y = .5; c.visible = false; g.userData.cuts.push(c); }
    g.userData.cook = k => { s.material.color.lerpColors(new THREE.Color(0xd8705f), new THREE.Color(0x9a3a22), k); if (k > .5) g.userData.cuts.forEach(c => c.visible = true); };
  },
  egg: g => { const e = mesh(g, new THREE.SphereGeometry(.024, 24, 16), std(0xf3e3c8, { roughness: .5 }), 0, .03, 0); e.scale.set(1, 1.3, 1); },
  friedEgg: g => {
    const w = mesh(g, new THREE.CylinderGeometry(.048, .05, .004, 32), std(0xfafaf4, { transparent: true, opacity: .55, roughness: .2 }), 0, .002, 0);
    w.scale.set(1, 1, .82);
    const y = mesh(g, new THREE.SphereGeometry(.017, 20, 12), std(0xffb21e, { roughness: .2 }), .008, .006, 0); y.scale.y = .6;
    g.userData.cook = k => { w.material.opacity = .55 + k * .45; y.material.color.lerpColors(new THREE.Color(0xffb21e), new THREE.Color(0xf5a313), k); };
  },
  bread: g => {
    mesh(g, new THREE.BoxGeometry(.085, .012, .08), std(0xf1d39a, { roughness: .8 }), 0, .006, 0);
    mesh(g, new THREE.BoxGeometry(.089, .011, .084), std(0xb8783a, { roughness: .8 }), 0, .0055, 0);
  },
  plate: g => { mesh(g, lathe([[0, 0], [.06, 0], [.065, .006], [.095, .014], [.093, .016], [.06, .008], [0, .008]], 48), std(0xf3ede4, { roughness: .3, side: THREE.DoubleSide })); },
  board: g => {
    mesh(g, new THREE.BoxGeometry(.2, .014, .13), std(0xd09a5c, { roughness: .75 }), 0, .007, 0);
    mesh(g, new THREE.CylinderGeometry(.008, .008, .015, 16), std(0x7a5532), .085, .008, 0);
  },
  bun: g => {
    for (const z of [-.017, .017]) { const b = mesh(g, new THREE.CapsuleGeometry(.018, .09, 8, 16), std(0xe9b062, { roughness: .7 }), 0, .016, z); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, .8); }
  },
  spatula: g => {
    mesh(g, new THREE.BoxGeometry(.07, .003, .055), std(0xcfd3d8, { metalness: .7, roughness: .3 }), 0, .002, 0);
    mesh(g, new THREE.BoxGeometry(.13, .01, .016), std(0x2b2b2e), .1, .012, 0).rotation.z = .25;
  },
  knife: g => {
    mesh(g, new THREE.BoxGeometry(.1, .022, .003), std(0xdfe3e8, { metalness: .8, roughness: .2 }), 0, .016, 0);
    mesh(g, new THREE.BoxGeometry(.07, .02, .014), std(0x2b2b2e), .085, .02, 0);
  },
  lettuce: g => {
    const l = mesh(g, new THREE.SphereGeometry(.045, 20, 10), std(0x74c043, { roughness: .6, side: THREE.DoubleSide }), 0, .006, 0); l.scale.set(1.35, .14, .7);
    const p = l.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sin(p.getX(i) * 140) * .006); l.geometry.computeVertexNormals();
  },
  chopped: g => leafy(g, 0x74c043, 12, .035, .016),
  greens: g => {
    for (let i = 0; i < 4; i++) {
      const a = -.5 + i * .33, s = mesh(g, new THREE.SphereGeometry(.03, 14, 8), std(i % 2 ? 0x3f9a3a : 0x52b14a, { roughness: .6 }), Math.cos(a) * .02, .006 + i * .002, Math.sin(a) * .02);
      s.scale.set(1.5, .16, .55); s.rotation.y = a;
      const st = mesh(g, new THREE.CapsuleGeometry(.006, .03, 4, 8), std(0xeef5dc), Math.cos(a) * .045, .008, Math.sin(a) * .045); st.rotation.z = Math.PI / 2; st.rotation.y = a;
    }
  },
};
const CENTER = { oil: .07, vinegar: .07, water: .075, dressing: .06, pepper: .045, salt: .045, pan: .02, sausage: .015, bun: .016, plate: .01, board: .007, spatula: .01, knife: .016, lettuce: .006, egg: .03, bread: .006, greens: .008 };
const spawned = [];
function makeModel(id) {
  const g = new THREE.Group(); MODELS[id](g); g.userData = { ...g.userData, id, center: CENTER[id] || .02 };
  const sh = shadow(id === 'pan' ? .1 : id === 'plate' ? .095 : id === 'board' ? .1 : .035); g.userData.shadow = sh; kitchen.add(sh);
  kitchen.add(g); spawned.push(g); return g;
}
function drop(o) { if (!o) return; kitchen.remove(o.userData.shadow); kitchen.remove(o); }
let pan = null, plate = null, board = null, plateTop = 0, food = {}, inPan = [];

/* particles */
const parts = [];
function spawn(color, size, pos, vel, life, gravity = 2.5) { const m = new THREE.Mesh(new THREE.SphereGeometry(size, 6, 4), new THREE.MeshBasicMaterial({ color })); m.position.copy(pos); kitchen.add(m); parts.push({ m, vel, life, gravity }); }
function updateParts(dt) { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; p.vel.y -= p.gravity * dt; p.m.position.addScaledVector(p.vel, dt); if (p.life <= 0 || p.m.position.y < -.02) { kitchen.remove(p.m); p.m.geometry.dispose(); parts.splice(i, 1); } } }
function drizzle(color, n = 7) {   // little drops that stay on top of the food
  for (let i = 0; i < n; i++) { const d = mesh(kitchen, new THREE.SphereGeometry(.005, 8, 6), std(color, { roughness: .1 }), plate.position.x + rnd(-.035, .035), plate.position.y + plateTop + .012, plate.position.z + rnd(-.03, .03)); d.scale.y = .4; spawned.push(d); }
}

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

/* put the kitchen on the burner you pointed at */
const ray = new THREE.Raycaster();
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
  stoveH = THREE.MathUtils.clamp(stoveH * f, .35, 2); localStorage.setItem('kq-h2', stoveH.toFixed(3));
  const rot = kitchen.rotation.y; anchorAt(p.x, p.y); kitchen.rotation.y = rot;
}

/* ---------------- the hand (MediaPipe or mouse/touch) ---------------- */
const hand = { x: innerWidth / 2, y: innerHeight / 2, pinch: false, seen: false, source: null };
let held = null, heldStep = -1, lastY = 0, shakeDir = 0, shakes = 0, pourT = 0, overT = 0;
let placing = false, anchored = false;

function screenOf(obj) { const p = V(0, obj.userData.center || 0, 0); obj.localToWorld(p); p.project(camera); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }
function handAt(h) {           // where the hand points, h metres above the stove top (kitchen coords)
  ray.setFromCamera(new THREE.Vector2(hand.x / innerWidth * 2 - 1, -(hand.y / innerHeight) * 2 + 1), camera);
  const p = V(0, h, 0); kitchen.localToWorld(p);
  const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(V(0, 1, 0), p), hit = V(0, 0, 0);
  return ray.ray.intersectPlane(pl, hit) ? kitchen.worldToLocal(hit) : null;
}
const spotOf = t => t === 'plate' ? plate?.position : t === 'board' ? board?.position : V(0, 0, 0);
const near = (p, t, r = .13) => { const s = spotOf(t); return p && s && Math.hypot(p.x - s.x, p.z - s.z) < r; };
const handOver = t => near(held?.position, t) || near(handAt(.02), t);
function freeOk() {   // plate / board: anywhere, but not on the pan or on each other
  const p = held?.position; if (!p) return false;
  if (pan && near(p, 'pan', .17)) return 'pan';
  if (held.userData.id === 'plate' && board && near(p, 'board', .17)) return 'board';
  if (held.userData.id === 'board' && plate && near(p, 'plate', .17)) return 'plate';
  return true;
}

const MAGNET = 46;   // px: a button this close to your finger still counts (fingers are big!)
function domUnder(x, y, r = MAGNET) {
  const hit = document.elementFromPoint(x, y)?.closest?.('[data-pick]'); if (hit || !r) return hit;
  let best = null, bd = r;
  for (const el of document.querySelectorAll('[data-pick]')) {
    if (!el.offsetParent && el.tagName !== 'HEADER') continue;
    if (/^(size:|recenter)/.test(el.dataset.pick)) continue;   // setup buttons sit near the stove, so only a direct hit counts
    const b = el.getBoundingClientRect(); if (!b.width) continue;
    const dx = Math.max(b.left - x, 0, x - b.right), dy = Math.max(b.top - y, 0, y - b.bottom), d = Math.hypot(dx, dy);
    const top = document.elementFromPoint(Math.min(Math.max(x, b.left + 2), b.right - 2), Math.min(Math.max(y, b.top + 2), b.bottom - 2));
    if (d < bd && top && el.contains(top)) { bd = d; best = el; }   // only buttons you can actually see
  }
  return best;
}
const overPanel = (x, y) => !!document.elementFromPoint(x, y)?.closest?.('.panel, #tabs, .card');
function previewBurner() {   // while choosing the burner, the yellow ring sits where you point, at its real size
  if (mode !== 'cook' || !placing) return;
  const free = hand.seen && !domUnder(hand.x, hand.y, 0) && !overPanel(hand.x, hand.y);
  if (free) anchorAt(hand.x, hand.y); else if (!kitchen.visible) anchorAt(innerWidth / 2, innerHeight * .6);
  targetRing.visible = true; targetRing.position.set(0, .003, 0);
}
function placeBurner(x, y) {
  anchorAt(x, y); placing = false; sfx.good(); setRing();
  $('place').classList.remove('hide');
  if (anchored) { showStep(); say('Got it! Back to cooking.'); return; }
  anchored = true; showStep(); setRing();
  say("Great, that's your burner! Pan ring too big or small? Use Smaller / Bigger.");
  setTimeout(() => { if (mode === 'cook' && step === 0 && !held) say(STEPS[0].hint); }, 2600);
  enterStep();
}
function pinchStart() {
  const el = domUnder(hand.x, hand.y);
  if (mode !== 'cook') { if (el) pickDom(el); return; }
  if (placing) { if (el) return pickDom(el); return placeBurner(hand.x, hand.y); }
  if (el) return pickDom(el);
  if (busy) return;
  if (knob.visible && Math.hypot(screenOf(knob).x - hand.x, screenOf(knob).y - hand.y) < 70) return turnKnob();
}
function takeItem(id, el) {
  if (busy || placing) return;
  const s = STEPS[step];
  if (!s || s.item !== id) { sfx.bad(); el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); say(s ? (s.item === 'knob' ? 'Not now! ' + s.hint : s.hint) : 'All done!', 'no'); return; }
  removeHeld();
  held = makeModel(id); heldStep = step; shakes = 0; pourT = 0; lastY = hand.y; shakeDir = 0;
  const p = handAt(LIFT); held.position.copy(p || V(0, LIFT, 0));
  sfx.grab(); el.classList.add('sel');
  if (cat) { cat = null; renderList(); }   // close the pop-up so the stove is clear while you carry it
  const put = hand.source === 'hand' ? 'hold still there' : 'let go', where = { burner: 'burner (yellow ring)', pan: 'pan', plate: 'plate', board: 'cutting board' }[s.target];
  say(s.how === 'pour' ? `Hold it over the ${where} to pour!` : s.how === 'shake' ? `Hold it over the ${where} and shake your hand!` : s.how === 'chop' ? 'Hold the knife over the board and move your hand up and down to chop!'
    : s.carry ? `Bring the spatula to the ${where} and ${put}.` : s.target === 'free' ? `Put it next to the stove and ${put}.` : `Now bring it to the ${where} and ${put}.`);
}
function pinchMove(dt) {
  if (!held) return;
  const p = handAt(LIFT); if (p) held.position.lerp(p, Math.min(1, dt * 18));
  const s = STEPS[heldStep];
  if (s.how === 'pour') {
    const over = handOver(s.target);
    held.rotation.z = THREE.MathUtils.lerp(held.rotation.z, over ? 1.9 : 0, dt * 6);
    if (over && held.rotation.z > 1.5) {
      const col = { oil: 0xf2c94c, water: 0x8fd0ff, vinegar: 0x6b2a12, dressing: 0xfffbea }[s.item] || 0xffffff;
      for (let i = 0; i < 2; i++) spawn(col, .004, held.position.clone().add(V(-.07, -.03, 0)), V(rnd(-.03, .03), -.3, rnd(-.03, .03)), .5, 3);
      pourT += dt; if (pourT > 1.3) return succeed();
    }
  }
  if (s.how === 'shake' || s.how === 'chop') {
    const chop = s.how === 'chop';
    if (handOver(s.target)) overT = performance.now();
    const over = performance.now() - overT < 500, dy = hand.y - lastY;
    if (Math.abs(dy) > 6) {
      const dir = Math.sign(dy);
      if (dir !== shakeDir && over) {
        shakes++; chop ? sfx.chop() : sfx.shake();
        for (let i = 0; i < (chop ? 4 : 8); i++) spawn(chop ? 0x74c043 : s.item === 'salt' ? 0xffffff : 0x3b2a1a, chop ? .004 : .0022, held.position.clone().add(V(rnd(-.01, .01), -.01, rnd(-.01, .01))), V(rnd(-.08, .08), chop ? .2 : -.2, rnd(-.08, .08)), chop ? .5 : 1.2, 2);
        if (shakes === 3) say(chop ? 'Chop, chop… keep going!' : 'Shake, shake… a little more!');
        if (shakes >= 8) return succeed();
      }
      shakeDir = dir; lastY = hand.y;
    }
    held.rotation.z = chop ? Math.sin(performance.now() / 80) * .15 : Math.PI + Math.sin(performance.now() / 60) * .2;
  }
}
function pinchEnd() {
  if (!held) return;
  const s = STEPS[heldStep];
  const p = handAt(LIFT); if (p) held.position.copy(p);
  if (s.target === 'free') { const ok = freeOk(); if (ok === true) return succeed(); say(`Not on the ${ok === 'pan' ? 'pan' : ok === 'board' ? 'cutting board' : 'plate'}! Put it next to it.`, 'no'); return removeHeld(); }
  if (s.how === 'drop' && handOver(s.target)) return succeed();
  if ((s.how === 'pour' && pourT > .4) || ((s.how === 'shake' || s.how === 'chop') && shakes >= 4)) return succeed();   // did enough before letting go
  say(s.how === 'drop' ? `Almost! Pick it again and let go right over the ${s.target === 'burner' ? 'yellow ring' : s.target}.` : s.how === 'pour' ? 'Hold it over the food a bit longer.' : s.how === 'chop' ? 'Chop over the cutting board!' : 'Shake it over the food!', 'no');
  removeHeld();
}
function removeHeld() { if (!held) return; drop(held); held = null; document.querySelectorAll('.sel[data-pick^="item:"]').forEach(r => r.classList.remove('sel')); }

/* ---------------- steps ---------------- */
const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
function setRing() {
  const s = STEPS[step], t = s?.target;
  targetRing.visible = !!s && !placing && !!t && t !== 'free';
  if (!targetRing.visible) return;
  const sp = spotOf(t) || V(0, 0, 0); targetRing.position.set(sp.x, .003 + (t === 'board' ? .015 : t === 'plate' ? .016 : 0), sp.z);
}
function enterStep() {
  showStep(); setRing();
  const s = STEPS[step]; if (!s) return finish();
  if (s.danger) { busy = true; dangers.add(s.danger); $('sTitle').textContent = SAFETY[s.danger].title; $('sText').textContent = SAFETY[s.danger].text; $('safety').classList.remove('hide'); }
}
const dangers = new Set();
function closeSafety() { $('safety').classList.add('hide'); busy = false; const s = STEPS[step]; say(SAFETY[s.danger].after); }
function next() { step++; enterStep(); }
function onPlate(o, id, s) {
  const off = s?.off || [0, 0];
  o.position.copy(plate.position).add(V(off[0], plateTop, off[1])); plateTop += ADD[id] || .01; o.userData.shadow.visible = false;
}
function succeed() {
  const s = STEPS[heldStep], id = s.item; let o = held; held = null; sfx.good(); showPraise(praise());
  if (hand.source === 'hand') settleAt(1200);
  document.querySelectorAll('.sel[data-pick^="item:"]').forEach(r => r.classList.remove('sel'));
  o.rotation.set(0, 0, 0);
  const name = ITEMS[id].name;
  if (s.how === 'pour' || s.how === 'shake') {
    drop(o);
    if (id === 'oil' && s.target === 'pan') pan.userData.oil.visible = true;
    else if (s.target === 'plate') drizzle({ oil: 0xf2c94c, vinegar: 0x6b2a12, dressing: 0xfffbea, salt: 0xffffff, pepper: 0x3b2a1a }[id] || 0xffffff, s.how === 'shake' ? 14 : 7);
    say(`${praise()} ${id === 'water' ? 'Clean and fresh!' : 'Just a little is enough.'}`);
  } else if (s.how === 'chop') {
    drop(o); const c = makeModel('chopped'); c.position.copy(food.lettuce.position); c.userData.shadow.visible = false; drop(food.lettuce); food.lettuce = c; c.userData.add = 'chopped';
    say(`${praise()} Chopped into small pieces!`);
  } else if (id === 'pan') { o.position.set(0, 0, 0); pan = o; knob.visible = true; say(`${praise()} The pan is on your stove.`); }
  else if (id === 'plate') { o.position.y = 0; plate = o; plateTop = .008; say(`${praise()} The plate is ready.`); }
  else if (id === 'board') { o.position.y = 0; board = o; say(`${praise()} A safe place to cut.`); }
  else if (s.carry) {   // spatula: lift the food from the pan / board onto the plate
    busy = true; o.userData.shadow.visible = false; const f = food[s.carry];
    moving = { t: 0, spatula: o, f, from: f.position.clone(), to: plate.position.clone().add(V(0, plateTop, 0)), add: ADD[f.userData.add || s.carry] || .01 };
    inPan = inPan.filter(x => x !== f);
    say('Slide it gently…'); return;
  } else if (s.target === 'pan') {
    if (id === 'egg') { drop(o); o = makeModel('friedEgg'); }
    o.position.set(0, .009, 0); o.userData.shadow.visible = false; food[id] = o; inPan.push(o);
    say(`${praise()} ${name} is ${ITEMS[id].cat?.toUpperCase()}!`);
  } else if (s.target === 'board') { o.position.copy(board.position).add(V(0, .014, 0)); o.userData.shadow.visible = false; food[id] = o; say(`${praise()} ${name} is ${ITEMS[id].cat.toUpperCase()}!`); }
  else if (s.target === 'plate') { onPlate(o, id, s); food[id] = o; say(`${praise()} ${name} is ${ITEMS[id].cat.toUpperCase()}!`); }
  next();
}
function turnKnob() {
  const s = STEPS[step];
  if (!s || s.item !== 'knob') { sfx.bad(); say(flames.visible ? 'Not yet! Finish this step first.' : 'Not yet! The pan needs oil and food first.', 'no'); return; }
  sfx.click();
  if (s.on) {
    knob.rotation.y = -Math.PI / 2; flames.visible = true; sfx.sizzleOn(); busy = true; cooking = .0001;
    say("Sizzle! Hot oil can jump. That's why we stand back.");
  } else {
    knob.rotation.y = 0; flames.visible = false; sfx.sizzleOff(); showPraise(praise()); say(`${praise()} Always turn the fire off.`); next();
  }
}

/* ---------------- start a dish / finish ---------------- */
function resetScene() {
  removeHeld(); for (const o of spawned.splice(0)) drop(o);
  for (const p of parts.splice(0)) kitchen.remove(p.m);
  pan = plate = board = null; plateTop = 0; food = {}; inPan = []; moving = null; cooking = 0; busy = false;
  flames.visible = false; knob.visible = false; knob.rotation.y = 0; sfx.sizzleOff(); dangers.clear();
}
function startDish(id) {
  R = RECIPES.find(r => r.id === id) || RECIPES[0]; STEPS = R.steps; step = 0; tab = 'ingredient'; cat = null;
  resetScene(); renderDish(); setMode('cook'); $('list').scrollTop = 0; renderList();
  $('safety').classList.add('hide'); startTime = performance.now();
  if (!anchored) { placing = true; $('place').classList.add('hide'); showStep(); setRing(); say('Point at the burner you will use. Make the yellow ring as big as your real burner (Smaller / Bigger), then hold still on it.'); }
  else { placing = false; say(`Let's make a ${R.name.toLowerCase()}! ${STEPS[0].hint}`); enterStep(); }
}
function finish() {
  targetRing.visible = false; sfx.win(); say(`You did it, chef!`);
  const colors = [0xf08a3c, 0x9fc6c9, 0xffd166, 0xef476f, 0x06d6a0], c = plate ? plate.position : V(0, 0, 0);
  for (let i = 0; i < 90; i++) spawn(colors[i % 5], .006, c.clone().add(V(0, .08, 0)), V(rnd(-.5, .5), rnd(.8, 1.4), rnd(-.5, .5)), 2.5, 2);
  const d = cooked(); if (!d.includes(R.id)) { d.push(R.id); localStorage.setItem('kq-done', JSON.stringify(d)); }
  const secs = Math.round((performance.now() - startTime) / 1000);
  const groups = new Set(STEPS.map(s => ITEMS[s.item]?.cat || ITEMS[s.item]?.group).filter(Boolean));
  $('doneImg').src = IMG + R.img; $('doneName').textContent = R.name; $('doneCal').textContent = R.cal;
  $('doneStats').innerHTML = `<li><b>${STEPS.length}</b>steps</li><li><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>time</li><li><b>${groups.size}/4</b>food groups</li>`;
  $('doneSafety').innerHTML = [...dangers].map(k => `<span><img src="assets/firy.svg" alt="">${SAFETY[k].title}</span>`).join('');
  setTimeout(() => { setMode('done'); confettiBurst(); }, 1400);
}

/* 2D confetti for the EXCELLENT! screen */
const cc = $('confetti'), cx = cc.getContext('2d'); let confetti = [];
function confettiBurst() {
  const cols = ['#ffd84a', '#ff7a59', '#7dd3fc', '#86efac', '#f9a8d4', '#ffffff'];
  for (let i = 0; i < 160; i++) confetti.push({ x: innerWidth / 2 + rnd(-80, 80), y: innerHeight * .3, vx: rnd(-9, 9), vy: rnd(-14, -4), r: rnd(0, 6), vr: rnd(-.3, .3), c: cols[i % cols.length], s: rnd(5, 10) });
}
function drawConfetti() {
  cx.clearRect(0, 0, cc.width, cc.height); if (!confetti.length) return;
  for (const p of confetti) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); }
  confetti = confetti.filter(p => p.y < innerHeight + 20);
}

/* ---------------- input: mouse / touch act like a hand ---------------- */
let started = false;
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
let dw = { key: null, t: 0, x: 0, y: 0, need: 1 }, lockKey = null, settle = null;   // settle: after an action, pause choosing for a moment (or until the finger moves)
const settleAt = ms => { settle = { x: hand.x, y: hand.y, left: ms / 1000 }; };
function dwellUpdate(dt) {
  if (hand.source !== 'hand' || !hand.seen) { dw.key = null; dw.t = 0; return; }
  if (settle) { settle.left -= dt; if (Math.hypot(hand.x - settle.x, hand.y - settle.y) < 40 && settle.left > 0) { dw.t = 0; return; } settle = null; }
  let key = null, el = null, kind = null;
  const panel = overPanel(hand.x, hand.y);
  if (mode !== 'cook') { el = domUnder(hand.x, hand.y); if (el) kind = 'dom'; }
  else if (placing) { el = domUnder(hand.x, hand.y); kind = el ? 'dom' : 'burner'; }
  else if (held) {
    const s = STEPS[heldStep];
    if (!panel) held.userData.left = true;
    if (panel && held.userData.left) kind = 'cancel';
    else if (s.how === 'drop' && !panel && (s.target === 'free' ? freeOk() === true : handOver(s.target))) kind = 'drop';
  } else {
    el = domUnder(hand.x, hand.y);
    if (el) kind = 'dom';
    else if (!busy && knob.visible && Math.hypot(screenOf(knob).x - hand.x, screenOf(knob).y - hand.y) < 80) kind = 'knob';
  }
  if (kind) key = kind === 'dom' ? 'dom:' + el.dataset.pick : kind;
  if (key !== lockKey) lockKey = null;
  const moved = Math.hypot(hand.x - dw.x, hand.y - dw.y) > (kind === 'dom' ? 60 : 32);
  if (key !== dw.key || (moved && kind !== 'dom')) dw = { key, t: 0, x: hand.x, y: hand.y, need: DWELL[kind] || 1 };
  if (!key || key === lockKey || (scrolling && kind === 'dom')) { dw.t = 0; return; }
  dw.t += dt;
  if (dw.t < dw.need) return;
  lockKey = key.startsWith('dom:size') ? null : key; dw.t = 0;
  if (kind === 'drop' || kind === 'burner' || kind === 'cancel' || kind === 'knob') settleAt(1200);   // fire once (size buttons repeat), then wait until you point somewhere else
  if (kind === 'dom') pickDom(el);
  else if (kind === 'knob') turnKnob();
  else if (kind === 'drop') pinchEnd();
  else if (kind === 'cancel') { say('OK, put it back. Choose again!'); removeHeld(); }
  else if (kind === 'burner') placeBurner(hand.x, hand.y);
}
const oc = $('occ'), ox = oc.getContext('2d');
function drawOcclusion() {   // paint your real hand (from the camera) over the 3D pan, so it looks in front
  ox.clearRect(0, 0, oc.width, oc.height);
  if (hand.source !== 'hand' || !hand.seen || !lastP || mode !== 'cook' || !video.videoWidth) return;
  const P = lastP, w = Math.hypot(P[5].x - P[17].x, P[5].y - P[17].y) * .3 + 4;
  ox.save(); ox.lineCap = ox.lineJoin = 'round'; ox.strokeStyle = ox.fillStyle = '#000'; ox.lineWidth = w;
  ox.beginPath();
  for (const [a, b] of BONES) { if (held && a >= 6 && a <= 7) continue; ox.moveTo(P[a].x, P[a].y); ox.lineTo(P[b].x, P[b].y); }   // holding: leave the fingertip off so the item stays visible
  ox.stroke();
  ox.beginPath(); [0, 1, 5, 9, 13, 17].forEach((i, k) => k ? ox.lineTo(P[i].x, P[i].y) : ox.moveTo(P[i].x, P[i].y)); ox.closePath(); ox.fill(); ox.stroke();
  const ax = P[0].x - P[9].x, ay = P[0].y - P[9].y;   // wrist + arm
  ox.lineWidth = w * 2.2; ox.beginPath(); ox.moveTo(P[0].x, P[0].y); ox.lineTo(P[0].x + ax * 4, P[0].y + ay * 4); ox.stroke();
  ox.globalCompositeOperation = 'source-in';
  const vw = video.videoWidth, vh = video.videoHeight, s = Math.max(innerWidth / vw, innerHeight / vh);
  ox.drawImage(video, (innerWidth - vw * s) / 2, (innerHeight - vh * s) / 2, vw * s, vh * s);
  ox.restore();
}
function drawHand() {
  hx.clearRect(0, 0, hc.width, hc.height);
  if (hand.source !== 'hand' || !hand.seen || !lastP) return;
  const P = lastP;
  hx.lineWidth = 3; hx.strokeStyle = 'rgba(255,255,255,.6)'; hx.beginPath(); for (const [a, b] of BONES) { hx.moveTo(P[a].x, P[a].y); hx.lineTo(P[b].x, P[b].y); } hx.stroke();
  hx.fillStyle = '#fff'; hx.beginPath(); hx.arc(hand.x, hand.y, 7, 0, 7); hx.fill();
  hx.lineWidth = 5; hx.strokeStyle = 'rgba(255,255,255,.55)'; hx.beginPath(); hx.arc(hand.x, hand.y, 20, 0, 7); hx.stroke();
  if (dw.key && dw.key !== lockKey && dw.t > 0) {
    hx.strokeStyle = '#ffd84a'; hx.beginPath(); hx.arc(hand.x, hand.y, 20, -Math.PI / 2, -Math.PI / 2 + Math.min(dw.t / dw.need, 1) * Math.PI * 2); hx.stroke();
  }
}

/* point near the top or bottom of a long list and it scrolls (you can't swipe with a pointing finger) */
let scrolling = false;
function edgeScroll(dt) {
  if (scrolling) settleAt(500);   // a list just stopped at its end: wait a moment before choosing
  scrolling = false;
  if (hand.source !== 'hand' || !hand.seen || mode !== 'cook') return;
  for (const id of ['list', 'popList']) {
    const el = $(id); if (!el.offsetParent || el.scrollHeight <= el.clientHeight + 2) continue;
    const b = el.getBoundingClientRect(); if (hand.x < b.left || hand.x > b.right || hand.y < b.top - 20 || hand.y > b.bottom + 20) continue;
    const zone = Math.min(70, b.height * .2);
    const before = el.scrollTop;
    if (hand.y > b.bottom - zone) el.scrollTop += 260 * dt;
    else if (hand.y < b.top + zone) el.scrollTop -= 260 * dt;
    if (el.scrollTop !== before) scrolling = true;   // nothing gets chosen while the list moves
  }
}

/* hover: highlight what the hand is pointing at */
let hoverEl = null;
function updateHover() {
  const el = hand.seen && hand.source === 'hand' && !held ? domUnder(hand.x, hand.y) : null;
  if (el !== hoverEl) { hoverEl?.classList.remove('hover'); el?.classList.add('hover'); hoverEl = el; }
}

/* ---------------- start ---------------- */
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
  started = true; goMenu();
};
function resize() { fitCamera(); renderer.setSize(innerWidth, innerHeight); hc.width = cc.width = oc.width = innerWidth; hc.height = cc.height = oc.height = innerHeight; }
addEventListener('resize', resize); resize();
renderStartChips();

/* ---------------- loop ---------------- */
const clock = new THREE.Clock();
function update(dt, t) {
  if (!kitchen.visible) return;
  if (hand.pinch || (held && hand.source === 'hand')) pinchMove(dt);
  targetRing.scale.setScalar(1 + Math.sin(t / 200) * .04);
  for (const c of kitchen.children) if (c.userData.shadow && c.userData.shadow.visible) {
    const sh = c.userData.shadow; sh.position.x = c.position.x; sh.position.z = c.position.z;
    const h = Math.max(0, c.position.y); sh.material.opacity = .25 * Math.max(.2, 1 - h * 6); sh.scale.setScalar(1 + h * 2);
  }
  if (cooking > 0) {
    cooking += dt; const k = Math.min(cooking / COOK_SECONDS, 1);
    for (const f of inPan) { f.userData.cook?.(k); f.rotation.y = Math.sin(t / 300) * .05; }
    if (Math.random() < dt * 14) spawn(0xffd54a, .0035, V(rnd(-.05, .05), .03, rnd(-.05, .05)), V(rnd(-.25, .25), rnd(.4, .8), rnd(-.25, .25)), 1);
    if (k >= 1) { cooking = 0; busy = false; showPraise('Cooked!'); say(STEPS[step].cooked); next(); }
  }
  if (flames.visible) for (const f of flames.children) f.scale.y = 1 + Math.sin(t / 60 + f.userData.ph) * .35;
  if (moving) {
    moving.t += dt / 1.2; const k = Math.min(moving.t, 1), f = moving.f;
    f.position.lerpVectors(moving.from, moving.to, k); f.position.y += Math.sin(k * Math.PI) * .1;
    moving.spatula.position.copy(f.position).add(V(0, -.014, 0));
    if (k >= 1) { drop(moving.spatula); plateTop += moving.add; moving = null; busy = false; say('Perfect landing!'); next(); }
  }
  updateParts(dt);
}
renderer.setAnimationLoop(t => {
  const dt = Math.min(clock.getDelta(), .1);
  applyOrientation(); trackHands(dt); edgeScroll(dt); updateHover(); dwellUpdate(dt); previewBurner(); drawOcclusion(); drawHand(); drawConfetti();
  update(dt, t);
  renderer.render(scene, camera);
});

window.KQ = { hand, get step() { return step; }, get held() { return held; }, get mode() { return mode; }, get R() { return R; }, get placing() { return placing; },
  get busy() { return busy; }, get cooking() { return cooking; }, get moving() { return moving; }, get plate() { return plate; }, get board() { return board; },
  kitchen, camera, knob, THREE, startDish, pickDom, finish, ITEMS, get pan() { return pan; }, get dw() { return dw; }, get settle() { return settle; }, get lockKey() { return lockKey; },
  tick(dt) { applyOrientation(); kitchen.updateMatrixWorld(true); camera.updateMatrixWorld(); edgeScroll(dt); updateHover(); dwellUpdate(dt); previewBurner(); update(dt, performance.now()); } };   // test helper: run one frame by hand

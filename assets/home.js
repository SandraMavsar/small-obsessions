// Home page magic: moon phase, candle, whispers, tilting jars, a moth and five secrets.
(() => {
 const $ = id => document.getElementById(id);
 const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const finePointer = matchMedia('(hover: hover)').matches;
 const motionOK = !reduce;

 // ---------- Secrets, remembered between visits ----------
 const SECRETS = {
  eclipse: ['Turn the moon all the way round', 'An eclipse. The moon went all the way round.'],
  moth:    ['Catch the moth', 'You caught the moth. It was only looking for the light.'],
  hex:     ['Say the little word', 'Hex. The title will recover.'],
  weird:   ['Poke the weird word', 'Weirder than you thought.'],
  jar:     ['Shake the empty jar', 'Something rattled. Probably the next hobby.'],
 };
 const KEY = 'rabbitholes.secrets';
 let found = new Set();
 try { found = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) {}

 const toast = $('toast'); let toastT;
 function say(msg) {
  toast.textContent = msg; toast.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 3600);
 }
 function unlock(id) {
  if (found.has(id)) { say(SECRETS[id][1]); return; }
  found.add(id);
  try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch (e) {}
  say(`${SECRETS[id][1]} (${found.size} of ${Object.keys(SECRETS).length})`);
  renderDrawer();
 }
 function renderDrawer() {
  $('found').textContent = found.size;
  $('total').textContent = Object.keys(SECRETS).length;
  $('secretList').innerHTML = Object.entries(SECRETS).map(([id, [hint]]) =>
   `<li class="${found.has(id) ? 'got' : ''}">${found.has(id) ? hint : '? ? ?'}</li>`).join('');
 }

 // ---------- Stars ----------
 const sky = $('sky');
 for (let i = 0; i < 70; i++) {
  const s = document.createElement('span'); s.className = 'star';
  s.style.left = Math.random() * 100 + '%'; s.style.top = Math.random() * 100 + '%';
  s.style.setProperty('--d', (3 + Math.random() * 5) + 's');
  s.style.setProperty('--del', (-Math.random() * 6) + 's');
  if (Math.random() < .15) { s.style.width = s.style.height = '3px'; }
  sky.appendChild(s);
 }

 // ---------- Moon: tonight's real phase, click to turn ----------
 const SYNODIC = 29.530588853;
 const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
 const today = (((Date.now() - NEW_MOON) / 864e5) % SYNODIC + SYNODIC) % SYNODIC / SYNODIC;
 const NAMES = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
 const nameOf = p => NAMES[Math.round(p * 8) % 8];
 function drawMoon(p) {
  const r = 40, k = Math.abs(Math.cos(2 * Math.PI * p)) * r;
  const waxing = p < .5, crescent = p < .25 || p > .75;
  const outer = waxing ? 1 : 0;
  const inner = waxing ? (crescent ? 0 : 1) : (crescent ? 1 : 0);
  $('moonLit').setAttribute('d', `M0 ${-r} A${r} ${r} 0 0 ${outer} 0 ${r} A${k} ${r} 0 0 ${inner} 0 ${-r}Z`);
 }
 let phase = today, turns = 0;
 drawMoon(phase);
 $('phaseName').textContent = `${nameOf(today)} tonight`;
 $('moon').addEventListener('click', () => {
  turns++;
  phase = (phase + 1 / 8) % 1; drawMoon(phase);
  $('phaseName').textContent = turns < 8 ? `${nameOf(phase)}…` : `${nameOf(today)} tonight`;
  if (turns === 8) {
   document.body.classList.add('eclipse');
   unlock('eclipse');
   setTimeout(() => document.body.classList.remove('eclipse'), 6000);
   turns = 0;
  }
 });

 // ---------- Candle and whispers follow the pointer ----------
 const root = document.documentElement;
 const whispers = [...document.querySelectorAll('.whisper')];
 let px = innerWidth / 2, py = innerHeight / 3;
 addEventListener('pointermove', e => {
  px = e.clientX; py = e.clientY;
  root.style.setProperty('--x', px + 'px'); root.style.setProperty('--y', py + 'px');
  for (const w of whispers) {
   const b = w.getBoundingClientRect();
   const d = Math.hypot(b.left + b.width / 2 - px, b.top + b.height / 2 - py);
   w.style.opacity = Math.max(0, 1 - d / 160) * .85;
  }
 }, { passive: true });
 addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; }, { passive: true });

 // ---------- Jars tilt toward the pointer ----------
 if (finePointer && !reduce) {
  for (const c of document.querySelectorAll('.card')) {
   c.addEventListener('pointermove', e => {
    const b = c.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    c.style.setProperty('--ry', ((x - .5) * 10) + 'deg');
    c.style.setProperty('--rx', ((.5 - y) * 8) + 'deg');
    c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
   });
   c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  }
 }

 // ---------- The empty jar rattles; shake it three times ----------
 const jar = $('emptyJar'); let shakes = 0;
 const shake = () => {
  jar.classList.remove('rattle'); void jar.offsetWidth; jar.classList.add('rattle');
  if (++shakes === 3) { unlock('jar'); shakes = 0; }
 };
 jar.addEventListener('click', shake);
 jar.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shake(); } });

 // ---------- The weird word: click it three times ----------
 const weird = $('weird'); let pokes = 0;
 weird.addEventListener('click', () => {
  weird.classList.toggle('cursed');
  if (++pokes === 3) { unlock('weird'); pokes = 0; }
 });

 // ---------- Type h, e, x anywhere ----------
 let typed = '';
 const title = $('title'), RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
 addEventListener('keydown', e => {
  if (e.target.closest('input,textarea')) return;
  typed = (typed + e.key.toLowerCase()).slice(-3);
  if (typed !== 'hex') return;
  typed = '';
  const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  const original = nodes.map(n => n.textContent);
  let tick = 0;
  const iv = setInterval(() => {
   nodes.forEach((n, i) => {
    n.textContent = [...original[i]].map(ch => ch === ' ' || Math.random() > .5 - tick * .04 ? ch : RUNES[Math.random() * RUNES.length | 0]).join('');
   });
   if (++tick > 14) { clearInterval(iv); nodes.forEach((n, i) => n.textContent = original[i]); }
  }, 90);
  unlock('hex');
 });

 // ---------- A moth drifts toward the candle ----------
 const moth = $('moth');
 if (motionOK) {
  let mx = -60, my = innerHeight * .6, t = 0, flown = false;
  (function fly() {
   if (flown) return;
   t += .02;
   const tx = px + Math.cos(t * 1.7) * 70 + Math.sin(t * .6) * 40;
   const ty = py + Math.sin(t * 2.3) * 50 - 30;
   mx += (tx - mx) * .02; my += (ty - my) * .02;
   const tilt = Math.max(-25, Math.min(25, (tx - mx) * .3));
   moth.style.transform = `translate(${mx - 17}px,${my - 13}px) rotate(${tilt}deg)`;
   requestAnimationFrame(fly);
  })();
  moth.addEventListener('click', () => {
   flown = true; moth.classList.add('gone');
   moth.style.transform = `translate(${innerWidth + 80}px,${-80}px) rotate(40deg)`;
   unlock('moth');
  });
 } else {
  moth.hidden = true;
 }

 // ---------- The hidden drawer ----------
 const drawer = $('drawer'), btn = $('drawerBtn');
 renderDrawer();
 btn.addEventListener('click', () => {
  drawer.hidden = !drawer.hidden; btn.setAttribute('aria-expanded', String(!drawer.hidden));
 });
 $('closeDrawer').addEventListener('click', () => { drawer.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); });
})();

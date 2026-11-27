// The bookshelf: puts every book from books.js on a shelf, and opens a card when you pull a spine.
// You should not need to edit this file. Your books, ratings and notes live in books.js.
(() => {
 const $ = id => document.getElementById(id);
 const books = (window.BOOKS || []).filter(b => b && b.title).map((b, i) => ({
  title: String(b.title), author: String(b.author || ''), isbn: String(b.isbn || '').replace(/[^0-9Xx]/g, ''),
  finished: String(b.finished || ''), rating: typeof b.rating === 'number' ? b.rating : null,
  note: String(b.note || '').trim(), tags: Array.isArray(b.tags) ? b.tags : [], i
 }));

 // Cloth colours for the spines. Each book always gets the same colour, size and look.
 const CLOTH = [['#5c1f1c'], ['#7a2a26'], ['#2f3d2a'], ['#3f4b2c'], ['#1f2d3d'], ['#2b2440'], ['#4a2f1b'], ['#3b2a1e'],
  ['#14232a'], ['#5a3a1a'], ['#a8854a', 1], ['#d9c8a4', 1], ['#8c9a68', 1], ['#c9b48e', 1], ['#6b2e3e'], ['#232018']];
 const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

 const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
 const nice = d => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(d); if (!m) return '';
  return (m[3] ? +m[3] + ' ' : '') + MONTHS[+m[2] - 1] + ' ' + m[1]; };
 const slug = t => t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
 const year = b => (/^\d{4}/.exec(b.finished) || [''])[0];
 const surname = a => { const first = a.split(',')[0].trim().split(/\s+/); return first[first.length - 1] || '?'; };

 // Stats under the title
 const rated = books.filter(b => b.rating !== null);
 const avg = rated.length ? rated.reduce((a, b) => a + b.rating, 0) / rated.length : 0;
 const years = new Set(books.map(year).filter(Boolean));
 $('stats').innerHTML = `<b>${books.length}</b> books read · <b>${years.size}</b> years of shelves` +
  (rated.length ? ` · <b>${rated.length}</b> rated, <b>${avg.toFixed(1)}</b> stars on average` : '');

 // Grouping
 const GROUPS = {
  year: { key: b => year(b) || 'Undated',
   order: (a, b) => a === 'Undated' ? 1 : b === 'Undated' ? -1 : b.localeCompare(a),
   sort: (a, b) => b.finished.localeCompare(a.finished) || a.title.localeCompare(b.title),
   label: k => k === 'Undated' ? 'Read long ago' : k },
  rating: { key: b => b.rating === null ? 'none' : String(Math.floor(b.rating)),
   order: (a, b) => a === 'none' ? 1 : b === 'none' ? -1 : +b - +a,
   sort: (a, b) => b.rating - a.rating || a.title.localeCompare(b.title),
   label: k => k === 'none' ? 'Not rated' : k === '5' ? '★★★★★ Five stars' : `${'★'.repeat(+k)} ${['Zero','One','Two','Three','Four'][+k]} star${k === '1' ? '' : 's'} and up` },
  author: { key: b => surname(b.author).charAt(0).toUpperCase(),
   order: (a, b) => a.localeCompare(b),
   sort: (a, b) => surname(a.author).localeCompare(surname(b.author)) || a.author.localeCompare(b.author) || a.title.localeCompare(b.title),
   label: k => k }
 };

 let visible = [];
 function render() {
  const q = $('q').value.trim().toLowerCase(), only = $('noted').checked, g = GROUPS[$('by').value];
  const list = books.filter(b => (!only || b.note) && (!q || (b.title + ' ' + b.author).toLowerCase().includes(q)));
  const groups = new Map();
  for (const b of list) { const k = g.key(b); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(b); }
  const out = $('shelves'); out.textContent = ''; visible = [];
  if (!list.length) { out.innerHTML = '<p class="empty-shelf">No book on these shelves matches. Try fewer letters.</p>'; return; }
  for (const k of [...groups.keys()].sort(g.order)) {
   const shelf = document.createElement('section'); shelf.className = 'shelf';
   const items = groups.get(k).sort(g.sort);
   const plaque = document.createElement('h2'); plaque.className = 'plaque';
   plaque.innerHTML = `${g.label(k)}<small>· ${items.length} book${items.length === 1 ? '' : 's'}</small>`;
   const row = document.createElement('div'); row.className = 'case';
   arrange(row, items, k);
   shelf.append(plaque, row); out.append(shelf);
  }
 }

 // Each spine photo is looked for once per visit, so searching and re-sorting stay quick.
 const photos = new Map();
 const photo = title => { const k = slug(title); if (!photos.has(k)) { const i = new Image(); i.src = 'spines/' + k + '.jpg'; photos.set(k, i); } return photos.get(k); };

 // Mostly upright books, with now and then one leaning over or a few lying flat in a pile.
 // The same books always land the same way, so the shelf doesn't reshuffle on every visit.
 function arrange(row, items, shelfKey) {
  let i = 0, prev = 'start';
  while (i < items.length) {
   const r = hash(shelfKey + '|' + items[i].title), left = items.length - i;
   if (prev === 'up' && left >= 2 && r % 10 === 0) {          // a pile of 2 to 4 books
    const pile = document.createElement('div'); pile.className = 'pile';
    let stack = 0;
    for (let n = 2 + (r >>> 4) % 3; n > 0 && i < items.length; n--) {
     const b = items[i], box = document.createElement('div'); box.className = 'flat';
     const el = spine(b, visible.push(b) - 1, box, true), w = parseFloat(box.style.getPropertyValue('--w'));
     if (stack + w > 186) { visible.pop(); break; }
     stack += w; box.style.setProperty('--x', (hash(b.title) >>> 3) % 16 + 'px'); box.append(el);
     pile.prepend(box); i++;                                   // first book at the bottom
    }
    row.append(pile); prev = 'pile';
   } else if (prev === 'up' && r % 7 === 3) {                 // leaning on the book to its left
    const b = items[i++], el = spine(b, visible.push(b) - 1);
    lean(el, 'lean-l', r); row.append(el); prev = 'lean';
   } else if (prev !== 'lean-r' && left >= 2 && r % 11 === 5) { // leaning on the book to its right
    const b = items[i++], el = spine(b, visible.push(b) - 1);
    lean(el, 'lean-r', r); row.append(el); prev = 'lean-r';
   } else {
    const b = items[i++]; row.append(spine(b, visible.push(b) - 1)); prev = 'up';
   }
  }
 }
 function lean(el, side, r) {
  const deg = 7 + (r >>> 6) % 8, h = parseFloat(el.style.getPropertyValue('--h'));
  el.classList.add(side); el.style.setProperty('--a', deg + 'deg');
  el.style.setProperty('--m', Math.round(h * Math.sin(deg * Math.PI / 180)) + 2 + 'px');
 }

 function spine(b, pos, box, flat) {
  const h = hash(b.title + b.author), [c, light] = CLOTH[h % CLOTH.length];
  const el = document.createElement('button'); el.type = 'button'; box = box || el;
  el.className = 'spine' + (light ? ' light' : '') + (b.note ? ' noted' : '') + (b.rating >= 4.5 ? ' rated' : '') +
   ' v' + (h >>> 14) % 3 + ' f' + ((h >>> 17) % 5 === 0 ? 2 : (h >>> 17) % 5 === 1 ? 1 : 0);
  el.style.setProperty('--c', c);
  box.style.setProperty('--h', 140 + (h >>> 5) % 52 + 'px');
  box.style.setProperty('--w', Math.min(46, 24 + Math.round(b.title.length / 3) + (h >>> 11) % 8) + 'px');
  el.title = `${b.title}, ${b.author}`;
  el.setAttribute('aria-label', `${b.title} by ${b.author}${b.rating !== null ? `, ${b.rating} stars` : ''}`);
  const t = document.createElement('span'); t.textContent = b.title; el.append(t);
  // Your own spine photo, if there is one in reading/spines/ (named like the-night-circus.jpg)
  const img = photo(b.title), show = () => {
   if (!img.naturalHeight) return;
   const hgt = parseFloat(box.style.getPropertyValue('--h'));
   box.style.setProperty('--w', Math.max(16, Math.min(flat ? 46 : 80, Math.round(hgt * img.naturalWidth / img.naturalHeight))) + 'px');
   el.classList.add('photo'); const pic = new Image(); pic.alt = ''; pic.src = img.src; el.append(pic);
  };
  if (img.complete) show(); else img.addEventListener('load', show, { once: true });
  el.addEventListener('click', () => open(pos));
  return el;
 }

 // The book card
 const dlg = $('book'); let current = 0;
 function noteHTML(text) {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return text.split(/\n+/).map(p => '<p>' + esc(p).replace(/\[spoiler\]([\s\S]*?)\[\/spoiler\]/g,
   '<span class="spoiler" role="button" tabindex="0" title="Spoiler: click to read">$1</span>') + '</p>').join('');
 }
 function open(pos) {
  current = (pos + visible.length) % visible.length; const b = visible[current];
  $('bookTitle').textContent = b.title;
  $('bookAuthor').textContent = b.author ? 'by ' + b.author : '';
  $('bookWhen').textContent = b.finished ? 'Finished ' + nice(b.finished) : 'Read long ago';
  $('bookStars').innerHTML = b.rating !== null ? `<span class="starbox" aria-hidden="true" style="--r:${Math.max(0, Math.min(5, b.rating)) * 20}%">★★★★★</span><small>${b.rating} of 5</small>` : '';
  $('bookNote').innerHTML = b.note ? noteHTML(b.note) : '';
  $('bookTags').innerHTML = b.tags.map(t => `<span>${String(t).replace(/</g, '&lt;').replace(/-/g, ' ')}</span>`).join('');
  const img = $('bookCover'); img.hidden = true; img.removeAttribute('src');
  if (b.isbn.length === 10 || b.isbn.length === 13) {
   img.onload = () => { if (img.naturalWidth > 2) img.hidden = false; };
   img.onerror = () => { img.hidden = true; };
   img.alt = 'Cover of ' + b.title;
   img.src = `https://covers.openlibrary.org/b/isbn/${b.isbn}-M.jpg?default=false`;
  }
  if (!dlg.open) dlg.showModal();
 }
 const reveal = e => { const s = e.target.closest('.spoiler'); if (s && (e.type === 'click' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); s.classList.add('shown'); s.removeAttribute('role'); s.removeAttribute('tabindex'); } };
 $('bookNote').addEventListener('click', reveal); $('bookNote').addEventListener('keydown', reveal);
 $('closeBook').addEventListener('click', () => dlg.close());
 $('prevBook').addEventListener('click', () => open(current - 1));
 $('nextBook').addEventListener('click', () => open(current + 1));
 dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
 dlg.addEventListener('keydown', e => {
  if (e.target.matches('button, .spoiler')) return;
  if (e.key === 'ArrowLeft') open(current - 1); if (e.key === 'ArrowRight') open(current + 1);
 });
 dlg.addEventListener('close', () => { const s = document.querySelectorAll('.spine')[current]; if (s) s.focus({ preventScroll: true }); });

 for (const id of ['q', 'by', 'noted']) $(id).addEventListener('input', render);
 render();
})();

{
const G = window.G || {mods: [], classes: [], glossary: []};
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const strip = s => String(s || '').replace(/<[^>]+>/g, '');
const KEY = 'lc26-revised';

let done = {};
try { done = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { done = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} };

const cid = c => 'c' + String(c.n).padStart(2, '0');
const byId = Object.fromEntries(G.classes.map(c => [cid(c), c]));
const order = G.classes.slice().sort((a, b) => a.n - b.n);

/* ---------- tiny syntax highlighter ---------- */
const KW = {
  python: 'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield match case',
  bash: 'cd export if then fi for do done echo sudo',
  js: 'const let var function return if else for of in new class import from export async await true false null',
  yaml: 'true false on',
  json: 'true false null',
};
function hl(code, lang) {
  const kw = new Set((KW[lang] || KW.python).split(' '));
  const com = lang === 'json' ? null : (lang === 'js' ? '//' : '#');
  const re = /("""[\s\S]*?"""|'''[\s\S]*?'''|f?"(?:\\.|[^"\\\n])*"|f?'(?:\\.|[^'\\\n])*'|#[^\n]*|\/\/[^\n]*|@[A-Za-z_][\w.]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const t = m[0];
    let cls = '';
    if (t[0] === '#' ) cls = com === '#' ? 'c' : '';
    else if (t.startsWith('//')) cls = com === '//' ? 'c' : '';
    else if (/^f?["']/.test(t) && !(lang === 'bash' && t[0] === "'" && false)) cls = 's';
    else if (t[0] === '@') cls = 'f';
    else if (/^\d/.test(t)) cls = 'n';
    else if (kw.has(t)) cls = 'k';
    else if (code[re.lastIndex] === '(') cls = 'f';
    out += cls ? `<span class="tok-${cls}">${esc(t)}</span>` : esc(t);
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}

/* ---------- diagrams ---------- */
let figN = 0;
const lines = s => String(s).split('\n');
function boxText(n, white) {
  const ls = lines(n.l), cx = n.x + n.w / 2, cy = n.y + n.h / 2 + (n.k === 'store' ? 5 : 0), lh = 17;
  return ls.map((t, i) => `<text x="${cx}" y="${cy + (i - (ls.length - 1) / 2) * lh + 5}" text-anchor="middle" class="${white ? 'tw' : 'tk'}${i === 0 ? ' tb' : ''}">${esc(t)}</text>`).join('');
}
function boxShape(n) {
  const {x, y, w, h, k} = n;
  if (k === 'store') {
    const ry = 8;
    return `<path d="M${x} ${y + ry} a${w / 2} ${ry} 0 0 0 ${w} 0 v${h - ry * 2} a${w / 2} ${ry} 0 0 1 ${-w} 0 z" class="bx-store"/><ellipse cx="${x + w / 2}" cy="${y + ry}" rx="${w / 2}" ry="${ry}" class="bx-store"/>`;
  }
  const r = k === 'user' ? h / 2 : 10;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="bx-${k || 'def'}"/>`;
}
function arch(f) {
  const U = 228, V = 128, W = 172, H = 62, P = 18, id = 'm' + (++figN);
  const nodes = {}, list = f.n.map(([key, l, c, r, k, w = 1, h = 1]) => (nodes[key] = {key, l, k, x: P + c * U, y: P + r * V, w: W + (w - 1) * U, h: H + (h - 1) * V}));
  const vw = Math.max(...list.map(n => n.x + n.w)) + P, vh = Math.max(...list.map(n => n.y + n.h)) + P;
  const pt = (n, dx, dy) => { const cx = n.x + n.w / 2, cy = n.y + n.h / 2; const t = Math.min((n.w / 2 + 5) / Math.abs(dx || 1e-9), (n.h / 2 + 5) / Math.abs(dy || 1e-9)); return [cx + dx * t, cy + dy * t]; };
  const labels = [];
  const edges = (f.e || []).map(([a, b, lab, st = '']) => {
    const A = nodes[a], B = nodes[b]; if (!A || !B) return '';
    const ax = A.x + A.w / 2, ay = A.y + A.h / 2, bx = B.x + B.w / 2, by = B.y + B.h / 2;
    let dx = bx - ax, dy = by - ay; const len = Math.hypot(dx, dy) || 1;
    const bamt = Math.min(54, len * .22), bend = st.includes('c') ? bamt : st.includes('C') ? -bamt : 0;
    const nx = -dy / len, ny = dx / len, mx = (ax + bx) / 2 + nx * bend, my = (ay + by) / 2 + ny * bend;
    const [sx, sy] = pt(A, (bend ? mx : bx) - ax, (bend ? my : by) - ay), [ex, ey] = pt(B, (bend ? mx : ax) - bx, (bend ? my : ay) - by);
    const d = bend ? `M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}` : `M${sx} ${sy} L${ex} ${ey}`;
    const lx0 = bend ? .25 * sx + .5 * mx + .25 * ex : (sx + ex) / 2, ly0 = bend ? .25 * sy + .5 * my + .25 * ey : (sy + ey) / 2;
    const lw = lab ? Math.max(...lines(lab).map(t => t.length)) * 6.9 + 12 : 0, lh = lines(lab || '').length * 15 + 6;
    let lx = lx0, ly = ly0;
    if (lab && !bend && Math.hypot(ex - sx, ey - sy) < lw + 30) { const off = Math.abs(ny) > .5 ? lh / 2 + 6 : lw / 2 + 8; lx -= nx * off; ly -= ny * off; }
    labels.push(lab ? `<rect x="${lx - lw / 2}" y="${ly - lh / 2}" width="${lw}" height="${lh}" rx="5" class="lb"/>${lines(lab).map((t, i) => `<text x="${lx}" y="${ly - (lh - 6) / 2 + 12 + i * 15}" text-anchor="middle" class="tl">${esc(t)}</text>`).join('')}` : '');
    return `<path d="${d}" class="ed${st.includes('d') ? ' dash' : ''}${st.includes('h') ? ' hot' : ''}" marker-end="url(#${id}${st.includes('h') ? 'h' : ''})"/>`;
  }).join('');
  const groups = (f.g || []).map(([l, c, r, w, h]) => { const x = P + c * U - 10, y = P + r * V - 26, ww = w * U - (U - W) + 20, hh = h * V - (V - H) + 36; return `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="14" class="grp"/><text x="${x + 12}" y="${y + 17}" class="tg">${esc(l)}</text>`; }).join('');
  const P2 = (f.g || []).length ? 30 : 0;
  return svgWrap(id, `${groups}${edges}${list.map(n => boxShape(n) + boxText(n, n.k === 'ai')).join('')}${labels.join('')}`, -P2 * 0, -P2, vw, vh + P2, f.cap);
}
function seq(f) {
  const C = 178, P = 16, id = 'm' + (++figN), R = 46, top = 64;
  const xs = f.a.map((_, i) => P + i * C + C / 2), vw = P * 2 + f.a.length * C, vh = top + f.m.length * R + 30;
  let out = f.a.map((a, i) => `<line x1="${xs[i]}" y1="${top - 10}" x2="${xs[i]}" y2="${vh - 8}" class="life"/><rect x="${xs[i] - 76}" y="10" width="152" height="40" rx="10" class="bx-${i === (f.hi ?? -1) ? 'ai' : 'def'}"/><text x="${xs[i]}" y="35" text-anchor="middle" class="${i === (f.hi ?? -1) ? 'tw' : 'tk'} tb">${esc(a)}</text>`).join('');
  f.m.forEach((m, j) => {
    const y = top + 20 + j * R;
    if (m[0] === 'note') {
      const a = Math.min(m[2], m[3] ?? m[2]), b = Math.max(m[2], m[3] ?? m[2]), x1 = xs[a] - 80, x2 = xs[b] + 80;
      out += `<rect x="${x1}" y="${y - 16}" width="${x2 - x1}" height="30" rx="8" class="note"/><text x="${(x1 + x2) / 2}" y="${y + 4}" text-anchor="middle" class="tn">${esc(m[1])}</text>`;
      return;
    }
    const [a, b, lab, st = ''] = m, x1 = xs[a], x2 = xs[b], dir = Math.sign(x2 - x1) || 1;
    out += a === b
      ? `<path d="M${x1} ${y - 6} h40 v18 h-36" class="ed${st.includes('d') ? ' dash' : ''}" marker-end="url(#${id})"/><text x="${x1 + 48}" y="${y + 6}" class="tl">${esc(lab)}</text>`
      : `<path d="M${x1 + dir * 3} ${y} L${x2 - dir * 6} ${y}" class="ed${st.includes('d') ? ' dash' : ''}${st.includes('h') ? ' hot' : ''}" marker-end="url(#${id}${st.includes('h') ? 'h' : ''})"/><text x="${(x1 + x2) / 2}" y="${y - 8}" text-anchor="middle" class="tl">${esc(lab)}</text>`;
  });
  return svgWrap(id, out, 0, 0, vw, vh, f.cap);
}
function svgWrap(id, body, x0, y0, vw, vh, cap) {
  const defs = `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ah"/></marker><marker id="${id}h" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahh"/></marker></defs>`;
  return `<figure class="fig"><div class="figscroll"><svg viewBox="${x0} ${y0} ${vw} ${vh}" style="min-width:${Math.min(vw, 560)}px;max-width:${vw}px" role="img" aria-label="${esc(cap || 'Diagram')}">${defs}${body}</svg></div>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
}
const fig = f => !f ? '' : f.type === 'seq' ? seq(f) : arch(f);

/* ---------- blocks ---------- */
const codeBlock = (code, lang, head = '') =>
  `<div class="cb">${head ? `<div class="cbh">${head}</div>` : ''}<button class="copy" type="button">Copy</button><pre><code>${hl(code.replace(/^\n+|\s+$/g, ''), lang || 'python')}</code></pre></div>`;
const snipBlock = s => {
  const file = s.src.split('/').pop();
  const link = s.colab ? `<a href="${s.colab}" target="_blank" rel="noopener">Open in Colab</a>` : '';
  return codeBlock(s.code, s.lang, `<span class="src">${s.colab ? 'Colab notebook' : 'Class code'}</span><code title="${esc(s.src)}">${esc(file)}</code>${link}`);
};
const flowBlock = f => {
  const hlset = new Set(f.hl || []);
  const steps = f.steps.map((s, i) => `${i ? '<span class="ar" aria-hidden="true">→</span>' : ''}<span class="st${hlset.has(s) ? ' hl' : ''}">${esc(s)}</span>`).join('');
  return `<div class="flow" role="img" aria-label="${esc(f.steps.join(' then '))}">${steps}${f.cap ? `<div class="cap">${f.cap}</div>` : ''}</div>`;
};
const tableBlock = t =>
  `<div class="tbl"><table class="stack"><thead><tr>${t.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const paras = p => (Array.isArray(p) ? p : p ? [p] : []).map(x => `<p>${x}</p>`).join('');

/* ---------- nav & progress ---------- */
function drawNav(active) {
  $('#nav').innerHTML = G.mods.map(m => {
    const cs = order.filter(c => c.mod === m.id);
    return `<div class="mod"><h4>${esc(m.name)}</h4>${cs.map(c => `<a href="#${cid(c)}" class="${active === cid(c) ? 'on' : ''}"><span>${c.n}</span><span>${esc(c.short || c.title)}</span><span class="tick">${done[cid(c)] ? '✓' : ''}</span></a>`).join('')}</div>`;
  }).join('');
  const n = order.filter(c => done[cid(c)]).length;
  $('#pbar').style.width = (100 * n / order.length) + '%';
  $('#ptxt').textContent = `${n} of ${order.length} classes revised`;
  $('#nhome').classList.toggle('on', active === 'home');
  $('#ngl').classList.toggle('on', active === 'glossary');
}

/* ---------- views ---------- */
function home() {
  const loopSvg = `<svg class="loop" viewBox="0 0 520 210" role="img" aria-label="The agentic loop: the model reasons, calls a tool, the result goes back to the model, until the task is done">
   <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs>
   <rect x="10" y="78" width="110" height="54" rx="12" fill="#ffffff22" stroke="#fff"/><text x="65" y="110" fill="#fff" font-family="Inter" font-size="15" text-anchor="middle">User asks</text>
   <rect x="190" y="20" width="140" height="58" rx="12" fill="#fff"/><text x="260" y="54" fill="#1d2bd8" font-family="Inter" font-weight="600" font-size="16" text-anchor="middle">Model reasons</text>
   <rect x="190" y="134" width="140" height="58" rx="12" fill="#ffffff22" stroke="#fff"/><text x="260" y="168" fill="#fff" font-family="Inter" font-size="15" text-anchor="middle">Tool runs</text>
   <rect x="400" y="78" width="110" height="54" rx="12" fill="#ffffff22" stroke="#fff"/><text x="455" y="110" fill="#fff" font-family="Inter" font-size="15" text-anchor="middle">Answer</text>
   <path d="M120 96 C150 70 160 55 188 50" stroke="#fff" stroke-width="2" fill="none" marker-end="url(#ah)"/>
   <path d="M232 80 C222 100 222 112 232 132" stroke="#fff" stroke-width="2" fill="none" marker-end="url(#ah)"/>
   <path d="M288 132 C298 112 298 100 288 80" stroke="#fff" stroke-width="2" fill="none" marker-end="url(#ah)"/>
   <text x="192" y="110" fill="#fff" font-family="Inter" font-size="12" text-anchor="end">tool call</text>
   <text x="300" y="110" fill="#fff" font-family="Inter" font-size="12">result</text>
   <path d="M330 50 C362 55 372 72 398 96" stroke="#fff" stroke-width="2" fill="none" marker-end="url(#ah)"/>
  </svg>`;
  const n = order.filter(c => done[cid(c)]).length;
  const next = order.find(c => !done[cid(c)]) || order[0];
  return `<div class="band hero"><div class="wrap">
    <h1>Agentic AI 3.0, all ${order.length} classes in one place</h1>
    <p>Every class from Python setup to LangGraph: what was taught, why it matters, the code from class, the traps, and a short quiz. You've revised ${n} of ${order.length}.</p>
    <div class="row"><a class="btn" style="background:#fff;color:#1d2bd8;border-color:#fff" href="#${cid(next)}">${n ? 'Continue' : 'Start'} with class ${next.n}: ${esc(next.short || next.title)}</a></div>
    ${loopSvg}
  </div></div>
  <div class="band"><div class="wrap" style="max-width:1240px">
    <h2 style="font-size:30px;margin-bottom:16px">The course in nine modules</h2>
    <div class="path">${G.mods.map(m => {
      const cs = order.filter(c => c.mod === m.id), d = cs.filter(c => done[cid(c)]).length;
      return `<a class="mcard" href="#${cid(cs[0])}"><small>Classes ${cs[0].n}–${cs[cs.length - 1].n}</small><h3>${esc(m.name)}</h3><p>${m.blurb}</p><div class="mbar"><i style="width:${100 * d / cs.length}%"></i></div><small>${d} of ${cs.length} revised</small></a>`;
    }).join('')}</div>
  </div></div>`;
}

function classView(c) {
  const i = order.indexOf(c), prev = order[i - 1], next = order[i + 1];
  const mod = G.mods.find(m => m.id === c.mod);
  const tid = (j) => `${cid(c)}-t${j}`;
  const toc = c.topics.map((t, j) => `<a href="#${cid(c)}" data-go="${tid(j)}">${esc(strip(t.h))}</a>`).join('')
    + (c.got?.length ? `<a href="#${cid(c)}" data-go="${cid(c)}-got">Gotchas</a>` : '')
    + (c.quiz?.length ? `<a href="#${cid(c)}" data-go="${cid(c)}-quiz">Quiz</a>` : '');
  const isDone = !!done[cid(c)];
  return `<div class="band chead"><div class="wrap">
      <div class="meta">${esc(mod ? mod.name : '')} · Class ${c.n} · ${esc(c.date)}</div>
      <h1>${esc(c.title)}</h1>
      <p class="big">${c.key}</p>
      ${fig(G.figs?.[c.n]?.hero)}
      <div class="row"><button class="btn ${isDone ? 'done' : 'pri'}" id="mark" type="button">${isDone ? '✓ Revised' : 'Mark as revised'}</button>${c.folder ? `<span class="qa">Code: <code>${esc(c.folder)}</code></span>` : ''}</div>
    </div></div>
    <div class="toc">${toc}</div>
    <div class="band"><div class="wrap">
      ${c.topics.map((t, j) => { const sn = (G.snip?.[c.n] || {})[j], tf = (G.figs?.[c.n]?.t || {})[j]; return `<section class="t" id="${tid(j)}"><div class="tnum">${String(j + 1).padStart(2, '0')}</div><h2>${t.h}</h2>${paras(t.p)}${fig(tf)}${t.flow ? flowBlock(t.flow) : ''}${t.table ? tableBlock(t.table) : ''}${sn ? snipBlock(sn) : ''}${t.code ? codeBlock(t.code, t.lang, sn ? '<span class="src">Simplified example</span>' : '<span class="src">Example</span>') : ''}${t.p2 ? paras(t.p2) : ''}${t.tip ? `<div class="tip"><b>Tip</b> ${t.tip}</div>` : ''}</section>`; }).join('')}
      ${c.got?.length ? `<section class="t got" id="${cid(c)}-got"><h2>Gotchas</h2><ul>${c.got.map(g => `<li>${g}</li>`).join('')}</ul></section>` : ''}
      ${c.quiz?.length ? `<section class="t quiz" id="${cid(c)}-quiz"><h2>Quick quiz</h2><p class="qa">Answer in your head first, then open each question to check.</p>${c.quiz.map(([q, a]) => `<details><summary>${q}</summary><div>${a}</div></details>`).join('')}</section>` : ''}
      <div class="pager">${prev ? `<a class="btn" href="#${cid(prev)}">← ${prev.n}. ${esc(prev.short || prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn pri" href="#${cid(next)}">${next.n}. ${esc(next.short || next.title)} →</a>` : ''}</div>
    </div></div>`;
}

function glossary() {
  const items = G.glossary.slice().sort((a, b) => a[0].localeCompare(b[0]));
  return `<div class="band chead"><div class="wrap"><div class="meta">Reference</div><h1>Glossary</h1><p class="big">Every key term in one list, with the class where it was first taught.</p></div></div>
  <div class="band"><div class="wrap"><dl class="gl">${items.map(([t, d, n]) => `<dt>${esc(t)}</dt><dd>${d} <small>· <a href="#c${String(n).padStart(2, '0')}">Class ${n}</a></small></dd>`).join('')}</dl></div></div>`;
}

/* ---------- search ---------- */
const index = [];
for (const c of order) {
  index.push({c, j: -1, h: c.title, txt: strip(c.title + ' ' + c.key).toLowerCase()});
  c.topics.forEach((t, j) => index.push({c, j, h: strip(t.h), txt: strip([t.h, ...[].concat(t.p || []), t.code || '', t.tip || '', ...[].concat(t.p2 || [])].join(' ')).toLowerCase()}));
}
function search(q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = index.filter(x => words.every(w => x.txt.includes(w))).slice(0, 60);
  const mk = s => { let h = esc(s); for (const w of words) h = h.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); return h; };
  return `<div class="band chead"><div class="wrap"><div class="meta">Search</div><h1>${hits.length} result${hits.length === 1 ? '' : 's'} for “${esc(q)}”</h1></div></div>
   <div class="band"><div class="wrap res">${hits.map(x => `<a href="#${cid(x.c)}" data-go="${x.j < 0 ? '' : cid(x.c) + '-t' + x.j}"><small>Class ${x.c.n} · ${esc(x.c.title)}</small>${mk(x.h)}</a>`).join('') || '<p>No matches. Try a shorter word, such as <code>reducer</code> or <code>HITL</code>.</p>'}</div></div>`;
}

/* ---------- router ---------- */
let pendingScroll = null;
function route() {
  const h = location.hash.slice(1) || 'home';
  const q = $('#q').value.trim();
  let html, active = h, title = '';
  if (q && h === 'search') { html = search(q); title = 'Search'; }
  else if (byId[h]) { html = classView(byId[h]); title = 'Class ' + byId[h].n; }
  else if (h === 'glossary') { html = glossary(); title = 'Glossary'; }
  else { html = home(); active = 'home'; title = 'Overview'; }
  $('#view').innerHTML = html;
  $('#mtitle').textContent = title;
  drawNav(active);
  document.body.classList.remove('open');
  if (pendingScroll) { const el = document.getElementById(pendingScroll); if (el) el.scrollIntoView(); pendingScroll = null; }
  else window.scrollTo(0, 0);
  const a = $('#nav a.on'); if (a) a.scrollIntoView({block: 'nearest'});
}

document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  if (go && go.dataset.go) {
    const target = go.dataset.go, href = go.getAttribute('href').slice(1);
    if (location.hash.slice(1) === href) { e.preventDefault(); document.getElementById(target)?.scrollIntoView({behavior: 'smooth'}); }
    else { pendingScroll = target; }
    if (go.closest('.res')) $('#q').value = '';
  }
  const cp = e.target.closest('.copy');
  if (cp) {
    const txt = cp.nextElementSibling.textContent;
    navigator.clipboard?.writeText(txt).then(() => { cp.textContent = 'Copied'; setTimeout(() => cp.textContent = 'Copy', 1400); }, () => { cp.textContent = 'Select and copy'; });
  }
  if (e.target.id === 'mark') {
    const id = location.hash.slice(1);
    if (done[id]) delete done[id]; else done[id] = Date.now();
    save();
    const b = e.target, on = !!done[id];
    b.className = 'btn ' + (on ? 'done' : 'pri'); b.textContent = on ? '✓ Revised' : 'Mark as revised';
    drawNav(id);
  }
  if (e.target.closest('#mbtn')) document.body.classList.add('open');
  else if (document.body.classList.contains('open') && !e.target.closest('aside')) document.body.classList.remove('open');
});

let tmr;
$('#q').addEventListener('input', () => {
  clearTimeout(tmr);
  tmr = setTimeout(() => {
    const q = $('#q').value.trim();
    if (q) { if (location.hash !== '#search') location.hash = 'search'; else route(); }
    else if (location.hash === '#search') location.hash = 'home';
  }, 180);
});
addEventListener('hashchange', route);

addEventListener('claude:export', e => {
  const rows = [];
  for (const c of order) c.topics.forEach(t => rows.push({Class: `${c.n}. ${c.title}`, Date: c.date, Topic: strip(t.h), Notes: strip([].concat(t.p || []).join(' ')), Code: t.code || '', Revised: done[cid(c)] ? 'yes' : ''}));
  e.detail.setRows('#view', rows);
});

const hot = window.claude?.hot;
const start = d => { if (d && d.q) $('#q').value = d.q; route(); };
hot?.snapshot?.(() => ({q: $('#q').value}));
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}

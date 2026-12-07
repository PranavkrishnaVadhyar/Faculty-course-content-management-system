/* ==========================================================================
   Faculty Curriculum Portal — application logic (vanilla JS, no libraries).
   All content comes from local JSON files; nothing is hardcoded here.
   All dynamic text is inserted with textContent / createTextNode (never
   innerHTML), so file names and descriptions cannot inject markup.
   ========================================================================== */
(function () {
  'use strict';
  const C = window.SITE_CONFIG;
  const F = C.faculty;
  const ROOT = C.contentRoot;
  const SAFE_ID = /^[A-Za-z0-9_-]+$/;

  /* ---------- tiny DOM helper ---------- */
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(k => { if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k)); });
    return e;
  }
  const $ = (s, r = document) => r.querySelector(s);
  const svg = (inner) => { const w = document.createElement('div'); w.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + inner + '</svg>'; return w.firstChild; }; // static strings only

  /* ---------- security helpers ---------- */
  function safeUrl(u) {                       // allow only http(s) and mailto
    try { const x = new URL(u, location.href); return ['http:', 'https:', 'mailto:'].includes(x.protocol) ? x.href : null; } catch (e) { return null; }
  }
  function safeRel(p) {                       // relative path, no traversal / schemes
    return typeof p === 'string' && p.length > 0 && !p.startsWith('/') && !p.includes('..') &&
      !p.includes('\\') && !p.includes('?') && !p.includes('#') && !/^[a-z][a-z0-9+.-]*:/i.test(p);
  }
  const enc = p => p.split('/').map(encodeURIComponent).join('/');
  function subjectBase(entry) {
    if (!SAFE_ID.test(entry.id || '') || !safeRel(entry.path) || !entry.path.startsWith(ROOT + '/')) throw new Error('Invalid subject entry: ' + entry.id);
    return enc(entry.path.endsWith('/') ? entry.path : entry.path + '/');
  }

  /* ---------- data loading ---------- */
  async function getJSON(url) {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error(url + ' (HTTP ' + r.status + ')');
    return r.json();
  }
  let indexPromise;
  function loadIndex() {
    indexPromise = indexPromise || getJSON(ROOT + '/academic-index.json').then(d => (d.subjects || []).filter(e => {
      try { subjectBase(e); return true; } catch (x) { console.warn(x.message); return false; }
    }));
    return indexPromise;
  }
  const bundles = new Map();
  function loadBundle(entry) {
    if (!bundles.has(entry.id)) {
      const base = subjectBase(entry);
      bundles.set(entry.id, Promise.all([
        getJSON(base + 'subject.json'),
        getJSON(base + 'materials.json').catch(() => ({ materials: [] }))
      ]).then(([meta, mats]) => ({
        entry, base, meta,
        materials: (mats.materials || []).filter(m => m && m.title && safeRel(m.file))
      })));
    }
    return bundles.get(entry.id);
  }

  /* ---------- shared UI pieces ---------- */
  const loading = () => h('div', { class: 'spinner', role: 'status', 'aria-label': 'Loading' });
  const empty = (title, hint) => h('div', { class: 'state' }, h('strong', { text: title }), hint ? h('p', { text: hint }) : null);
  function errorBox(err) {
    return h('div', { class: 'error', role: 'alert' },
      h('strong', { text: 'Could not load content. ' }), String(err.message || err),
      h('p', { class: 'muted', text: location.protocol === 'file:'
        ? 'This page was opened from the file system. Serve the folder over HTTP (for example VS Code Live Server or "python -m http.server") so JSON files can be loaded.'
        : 'Check that the JSON file exists, the path is correct and the JSON is valid.' }));
  }
  const initials = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  function photo(cls) {
    return h('img', { class: cls, src: F.photo, alt: 'Portrait of ' + F.name, onerror: e => e.target.replaceWith(h('div', { class: 'initials ' + cls, 'aria-label': F.name, text: initials(F.name) })) });
  }
  const ul = (items, cls) => h('ul', { class: cls }, items.map(i => h('li', { class: cls === 'tags' ? 'tag' : '', text: i })));
  const trainingList = () => h('ul', { class: 'list' }, F.training.map(t => h('li', {}, h('div', { class: 't', text: t.title }), h('div', { class: 'muted', text: t.venue }))));

  /* ---------- theme ---------- */
  function initTheme() {
    let t = null; try { t = localStorage.getItem('theme'); } catch (e) { /* ignore */ }
    if (!t) t = C.theme.default === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : C.theme.default;
    document.documentElement.dataset.theme = t;
  }
  function toggleTheme() {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) { /* ignore */ }
  }

  /* ---------- header / footer ---------- */
  const NAV = [
    { label: 'Home', href: 'index.html', page: 'home' },
    { label: 'Subjects', href: 'subjects.html', page: 'subjects' },
    { label: 'Academic Archive', href: 'archive.html', page: 'archive' },
    { label: 'About Me', href: 'profile.html', page: 'profile' },
    { label: 'Contact', href: 'profile.html#contact', page: 'contact' }
  ];
  function renderChrome() {
    const page = document.body.dataset.page;
    const active = page === 'subject' ? 'subjects' : page;
    const nav = h('nav', { class: 'nav', id: 'nav', 'aria-label': 'Main' }, NAV.map(n => h('a', { href: n.href, class: n.page === active ? 'active' : '', 'aria-current': n.page === active ? 'page' : null, text: n.label })));
    const burger = h('button', { class: 'icon-btn burger', 'aria-label': 'Toggle menu', 'aria-expanded': 'false', 'aria-controls': 'nav', text: '\u2630', onclick: () => {
      const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); } });
    const theme = h('button', { class: 'icon-btn', 'aria-label': 'Switch light or dark theme', title: 'Switch theme', text: '\u25D0', onclick: toggleTheme });
    $('#site-header').replaceChildren(h('div', { class: 'bar' },
      h('a', { class: 'brand', href: 'index.html' },
        h('img', { src: C.college.logo, alt: C.college.shortName + ' logo', onerror: e => e.target.remove() }), h('span', { text: F.name })),
      nav, theme, burger));
    const c = F.contact, mail = c.email && safeUrl('mailto:' + c.email), li = c.linkedin && safeUrl(c.linkedin);
    $('#site-footer').replaceChildren(h('div', { class: 'bar' },
      h('div', {}, h('strong', { text: F.name }), ' \u2013 ' + F.designation),
      h('div', { class: 'row' },
        mail ? h('a', { href: mail, text: c.email }) : null,
        li ? h('a', { href: li, rel: 'noopener noreferrer', target: '_blank', text: 'LinkedIn' }) : null,
        h('a', { href: C.college.website, rel: 'noopener noreferrer', target: '_blank', text: C.college.shortName + ' website' })),
      h('div', { text: 'A personal academic resource portal, not an official ' + C.college.shortName + ' website. Subject allocations and materials shown are demonstrations, not official course allocations or university syllabuses.' })));
    document.title = ({ home: '', subjects: 'Subjects \u2013 ', archive: 'Academic Archive \u2013 ', profile: 'About Me \u2013 ', subject: 'Subject \u2013 ' }[page] || '') + C.siteTitle;
  }

  /* ---------- subject card ---------- */
  function subjectCard(b) {
    const m = b.meta, e = b.entry;
    return h('article', { class: 'card' },
      h('div', { class: 'meta' }, h('span', { class: 'badge', text: m.subjectCode || e.subjectCode }), h('span', { class: 'badge teal', text: e.academicYear })),
      h('h3', { text: m.subjectName || e.subjectName }),
      h('div', { class: 'muted', text: (m.branch || e.branch) + ' \u2022 Semester ' + String(m.semester || e.semester).replace(/^S/i, '') + ' (' + (m.semester || e.semester) + ')' }),
      h('div', { class: 'stats' }, h('span', { text: (m.modules || []).length + ' modules' }), h('span', { text: b.materials.length + ' resources' })),
      h('a', { class: 'btn sm', href: 'subject.html?id=' + encodeURIComponent(e.id), 'aria-label': 'View subject ' + (m.subjectName || e.subjectName), text: 'View Subject' }));
  }
  async function bundlesFor(entries, into) {
    const res = await Promise.allSettled(entries.map(loadBundle));
    const ok = res.filter(r => r.status === 'fulfilled').map(r => r.value);
    if (ok.length < res.length) into.append(h('div', { class: 'error', text: (res.length - ok.length) + ' subject(s) could not be loaded. Check their subject.json files.' }));
    return ok;
  }

  /* ---------- Home ---------- */
  async function pageHome(app) {
    app.append(h('section', { class: 'hero' },
      h('div', {},
        h('div', { class: 'who', text: C.college.shortName + ' workshop context \u2022 ' + F.specialization }),
        h('h1', { text: C.heroHeading }),
        h('p', { class: 'lead', text: F.biography[0] }),
        h('div', { class: 'row' },
          h('a', { class: 'btn', href: 'subjects.html', text: 'Browse subjects' }),
          h('a', { class: 'btn ghost', href: 'profile.html', text: 'About ' + F.name.split(' ')[1] }))),
      photo('hero-photo')));
    app.append(h('section', { class: 'section' }, h('h2', { text: F.name }), h('p', { class: 'muted', text: F.designation + ' \u2022 ' + F.location }),
      h('h3', { text: 'Areas of expertise' }), ul(F.expertise, 'tags')));
    const box = h('section', { class: 'section' }, h('div', { class: 'section-head' }, h('h2', { text: 'Available subjects' }), h('span', { class: 'badge teal', text: 'Academic year ' + C.currentAcademicYear })), loading());
    app.append(box);
    app.append(h('section', { class: 'section' }, h('h2', { text: 'Quick access' }), h('div', { class: 'quick' },
      h('a', { href: 'subjects.html' }, h('strong', { text: 'All subjects' }), 'Filter by year, branch and semester'),
      h('a', { href: 'archive.html' }, h('strong', { text: 'Academic archive' }), 'Materials from previous years'),
      h('a', { href: 'profile.html#contact' }, h('strong', { text: 'Contact' }), 'Get in touch'),
      h('a', { href: C.college.website, target: '_blank', rel: 'noopener noreferrer' }, h('strong', { text: C.college.shortName + ' website' }), 'Official college website'))));
    app.append(h('section', { class: 'section' }, h('h2', { text: 'Technical training experience' }), trainingList()));
    try {
      const entries = (await loadIndex()).filter(e => e.academicYear === C.currentAcademicYear);
      const list = await bundlesFor(entries, box);
      box.querySelector('.spinner').remove();
      box.append(list.length ? h('div', { class: 'grid' }, list.map(subjectCard)) : empty('No subjects for this academic year yet', 'Add subjects to materials/academic-index.json.'));
      const recent = list.flatMap(b => b.materials.filter(m => /\.(md|txt|pdf|py|sql)$/i.test(m.file)).map(m => ({ b, m }))).slice(0, 6);
      if (recent.length) box.append(h('h3', { text: 'Recently available materials', style: 'margin-top:28px' }), h('ul', { class: 'list' }, recent.map(({ b, m }) =>
        h('li', {}, h('a', { class: 't', href: 'subject.html?id=' + encodeURIComponent(b.entry.id), text: m.title }), h('div', { class: 'muted', text: b.meta.subjectName + (m.type ? ' \u2022 ' + m.type : '') })))));
    } catch (err) { box.querySelector('.spinner')?.remove(); box.append(errorBox(err)); }
  }

  /* ---------- Subjects + Archive (shared catalog) ---------- */
  async function pageCatalog(app, archive) {
    app.append(h('h1', { text: archive ? 'Academic Archive' : 'Subjects' }),
      h('p', { class: 'muted', text: archive ? 'Learning materials from academic years before ' + C.currentAcademicYear + '.' : 'Choose an academic year, branch and semester, or search by name or code.' }));
    const mk = (id, label) => { const s = h('select', { id }); return [s, h('label', { class: 'f', for: id }, label, s)]; };
    const [ySel, yL] = mk('f-year', 'Academic year'), [bSel, bL] = mk('f-branch', 'Branch'), [sSel, sL] = mk('f-sem', 'Semester');
    const search = h('input', { type: 'search', id: 'f-q', placeholder: 'Name or subject code', 'aria-label': 'Search subjects' });
    app.append(h('div', { class: 'filters' }, yL, bL, sL, h('label', { class: 'f', for: 'f-q' }, 'Search', search)));
    const out = h('div', { 'aria-live': 'polite' }, loading());
    app.append(out);

    let all;
    try { all = await loadIndex(); } catch (err) { out.replaceChildren(errorBox(err)); return; }
    if (archive) all = all.filter(e => e.academicYear < C.currentAcademicYear);
    if (!all.length) { out.replaceChildren(empty(archive ? 'No archived academic years yet' : 'No subjects available', 'Subjects are listed in materials/academic-index.json.')); return; }

    const uniq = (arr) => [...new Set(arr)];
    const fill = (sel, vals, label) => { const cur = sel.value; sel.replaceChildren(h('option', { value: '', text: label }), ...vals.map(v => h('option', { value: v, text: v }))); sel.value = vals.includes(cur) ? cur : ''; };
    const years = uniq(all.map(e => e.academicYear)).sort().reverse();
    fill(ySel, years, archive ? 'All archived years' : 'All years');
    if (!archive && years.includes(C.currentAcademicYear)) ySel.value = C.currentAcademicYear;
    let token = 0;

    async function refresh() {
      const y = ySel.value;
      fill(bSel, uniq(all.filter(e => !y || e.academicYear === y).map(e => e.branch)).sort(), 'All branches');
      const b = bSel.value;
      fill(sSel, uniq(all.filter(e => (!y || e.academicYear === y) && (!b || e.branch === b)).map(e => e.semester)).sort((p, q) => p.localeCompare(q, undefined, { numeric: true })), 'All semesters');
      const s = sSel.value, q = search.value.trim().toLowerCase(), my = ++token;
      const hits = all.filter(e => (!y || e.academicYear === y) && (!b || e.branch === b) && (!s || e.semester === s) &&
        (!q || (e.subjectName + ' ' + e.subjectCode).toLowerCase().includes(q)));
      out.replaceChildren(loading());
      const holder = h('div');
      const list = await bundlesFor(hits, holder);
      if (my !== token) return;
      out.replaceChildren(h('p', { class: 'muted', text: list.length + ' subject' + (list.length === 1 ? '' : 's') + ' found' }),
        list.length ? h('div', { class: 'grid' }, list.map(subjectCard)) : empty('No subjects match these filters', 'Try another year, branch or semester, or clear the search.'), ...holder.children);
    }
    [ySel, bSel, sSel].forEach(s => s.addEventListener('change', refresh));
    search.addEventListener('input', refresh);
    refresh();
  }

  /* ---------- file types, icons, preview ---------- */
  const ext = f => (f.split('.').pop() || '').toLowerCase();
  const PREVIEW = { pdf: 'pdf', png: 'img', jpg: 'img', jpeg: 'img', webp: 'img', md: 'md', markdown: 'md', txt: 'text', csv: 'text',
    sql: 'code', py: 'code', c: 'code', cpp: 'code', java: 'code', js: 'code' };
  const ICONS = {
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    slides: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',
    sheet: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13 6l-2 12"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
    archive: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v10M10 7h4M10 11h4"/>',
    text: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 11h6M9 14h6M9 17h4"/>'
  };
  function iconFor(e) {
    const k = { pdf: 'doc', doc: 'doc', docx: 'doc', ppt: 'slides', pptx: 'slides', xls: 'sheet', xlsx: 'sheet', csv: 'sheet', zip: 'archive',
      png: 'image', jpg: 'image', jpeg: 'image', webp: 'image', py: 'code', c: 'code', cpp: 'code', java: 'code', js: 'code', sql: 'code' }[e] || 'text';
    return svg(ICONS[k]);
  }

  /* Safe Markdown -> DOM (no HTML is ever interpreted) */
  function inline(text) {
    return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean).map(p =>
      p.startsWith('`') ? h('code', { text: p.slice(1, -1) }) : p.startsWith('**') ? h('strong', { text: p.slice(2, -2) }) : p);
  }
  function renderMd(src) {
    const root = h('div', { class: 'md' }), L = src.split(/\r?\n/), LI = /^\s*([-*]|\d+\.)\s+/;
    let i = 0, para = [];
    const flush = () => { if (para.length) { root.append(h('p', {}, inline(para.join(' ')))); para = []; } };
    while (i < L.length) {
      const l = L[i], hm = l.match(/^(#{1,4})\s+(.*)/);
      if (/^```/.test(l)) { flush(); const buf = []; i++; while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++]); i++; root.append(h('pre', {}, h('code', { text: buf.join('\n') }))); }
      else if (hm) { flush(); root.append(h('h' + (hm[1].length + 1), {}, inline(hm[2]))); i++; }
      else if (LI.test(l)) { flush(); const list = h(/^\s*\d+\./.test(l) ? 'ol' : 'ul'); while (i < L.length && LI.test(L[i])) list.append(h('li', {}, inline(L[i++].replace(LI, '')))); root.append(list); }
      else if (/^>\s?/.test(l)) { flush(); root.append(h('blockquote', {}, inline(l.replace(/^>\s?/, '')))); i++; }
      else if (!l.trim()) { flush(); i++; }
      else { para.push(l.trim()); i++; }
    }
    flush(); return root;
  }

  let dlg, dlgTitle, dlgBody, dlgDl;
  function openPreview(url, m) {
    if (!dlg) {
      dlgTitle = h('h2'); dlgBody = h('div', { class: 'dlg-body' }); dlgDl = h('a', { class: 'btn ghost sm', download: '', text: 'Download' });
      dlg = h('dialog', { class: 'preview', 'aria-labelledby': 'dlg-title' },
        h('div', { class: 'dlg-head' }, dlgTitle, h('div', { class: 'row' }, dlgDl, h('button', { class: 'btn sm', text: 'Close', onclick: () => dlg.close() }))), dlgBody);
      dlgTitle.id = 'dlg-title';
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', () => dlgBody.replaceChildren());
      document.body.append(dlg);
    }
    const kind = PREVIEW[ext(m.file)];
    dlgTitle.textContent = m.title; dlgDl.href = url; dlgBody.replaceChildren(loading());
    if (!dlg.open) dlg.showModal();
    if (kind === 'img') dlgBody.replaceChildren(h('img', { src: url, alt: m.title }));
    else if (kind === 'pdf') dlgBody.replaceChildren(h('iframe', { src: url, title: m.title }));
    else fetch(url).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(t => {
      const cut = t.length > 200000, body = cut ? t.slice(0, 200000) : t;
      dlgBody.replaceChildren(...[kind === 'md' ? renderMd(body) : h('pre', {}, h('code', { text: body })), cut ? h('p', { class: 'muted', text: 'Preview truncated. Download the file to read the rest.' }) : null].filter(Boolean));
    }).catch(err => dlgBody.replaceChildren(errorBox(err)));
  }

  /* ---------- material card ---------- */
  const catLabel = key => (C.categories.find(c => c.key === key) || { label: key ? key.replace(/-/g, ' ') : 'Other' }).label;
  function materialCard(b, m) {
    const e = ext(m.file), url = b.base + enc(m.file), can = !!PREVIEW[e];
    return h('div', { class: 'mat' }, iconFor(e),
      h('div', {},
        h('div', { class: 't', text: m.title }),
        h('div', { class: 'meta' }, h('span', { class: 'badge', text: '.' + e }), h('span', { class: 'badge teal', text: catLabel(m.category) }), m.type ? h('span', { class: 'badge', text: m.type }) : null),
        m.description ? h('p', { text: m.description }) : null),
      h('div', { class: 'row' },
        can ? h('button', { class: 'btn ghost sm', text: 'Preview', 'aria-label': 'Preview ' + m.title, onclick: () => openPreview(url, m) }) : null,
        h('a', { class: 'btn sm', href: url, download: m.file.split('/').pop(), 'aria-label': 'Download ' + m.title, text: 'Download' })));
  }

  /* ---------- Subject details ---------- */
  async function pageSubject(app) {
    const id = new URLSearchParams(location.search).get('id');
    if (!id || !SAFE_ID.test(id)) { app.append(empty('No subject selected', 'Open a subject from the Subjects page.'), h('p', {}, h('a', { class: 'btn', href: 'subjects.html', text: 'Go to subjects' }))); return; }
    app.append(loading());
    let b;
    try {
      const entry = (await loadIndex()).find(e => e.id === id);
      if (!entry) throw new Error('Subject "' + id + '" is not listed in academic-index.json.');
      b = await loadBundle(entry);
    } catch (err) { app.replaceChildren(errorBox(err)); return; }
    const m = b.meta, e = b.entry, archived = e.academicYear < C.currentAcademicYear;
    document.title = m.subjectName + ' \u2013 ' + C.siteTitle;
    const shareUrl = location.href;
    const shareInput = h('input', { type: 'text', readonly: true, value: shareUrl, 'aria-label': 'Shareable link' });
    const copyBtn = h('button', { class: 'btn ghost sm', text: 'Copy link', onclick: async () => {
      try { await navigator.clipboard.writeText(shareUrl); copyBtn.textContent = 'Copied'; } catch (x) { shareInput.select(); copyBtn.textContent = 'Press Ctrl+C'; }
      setTimeout(() => copyBtn.textContent = 'Copy link', 2000); } });
    const q = h('input', { type: 'search', placeholder: 'Search materials in this subject', 'aria-label': 'Search materials in this subject' });
    const results = h('div');
    app.replaceChildren(
      h('nav', { 'aria-label': 'Breadcrumb' }, h('ol', { class: 'crumbs' },
        h('li', {}, h('a', { href: 'index.html', text: 'Home' })),
        h('li', {}, h('a', { href: archived ? 'archive.html' : 'subjects.html', text: archived ? 'Academic Archive' : 'Subjects' })),
        h('li', { text: e.academicYear + ' / ' + e.branch + ' / ' + e.semester }),
        h('li', { 'aria-current': 'page', text: m.subjectName }))),
      h('section', { class: 'subject-head' },
        h('div', { class: 'meta' }, h('span', { class: 'badge', text: m.subjectCode }), h('span', { class: 'badge', text: m.academicYear }), h('span', { class: 'badge', text: m.branch }), h('span', { class: 'badge', text: m.semester })),
        h('h1', { text: m.subjectName }), m.description ? h('p', { text: m.description }) : null,
        h('div', { class: 'share' }, shareInput, copyBtn)),
      h('div', { class: 'filters' }, h('label', { class: 'f' }, 'Search materials', q)), results);

    const cats = C.categories.map(c => c.key);
    function draw() {
      const term = q.value.trim().toLowerCase();
      const match = x => !term || (x.title + ' ' + (x.description || '') + ' ' + (x.type || '') + ' ' + x.file).toLowerCase().includes(term);
      const mats = b.materials.filter(match);
      const frag = [];
      // Modules (expandable)
      const modEls = (m.modules || []).map((mod, i) => {
        const items = mats.filter(x => x.module === mod.id);
        if (term && !items.length) return null;
        return h('details', { class: 'mod', open: term ? true : (i === 0 ? true : null) },
          h('summary', {}, h('span', { text: 'Module ' + (i + 1) + ': ' + mod.name }), h('span', { class: 'muted', text: items.length + (items.length === 1 ? ' item' : ' items') })),
          h('div', { class: 'inner' }, items.length ? items.map(x => materialCard(b, x)) : empty('No materials yet', 'Materials for this module have not been added.')));
      }).filter(Boolean);
      // Syllabus first, then modules, then the remaining categories
      const section = (title, content) => h('section', { class: 'section', style: 'margin:28px 0' }, h('h2', { text: title }), content);
      const byCat = k => mats.filter(x => !x.module && x.category === k);
      if (byCat('syllabus').length) frag.push(section('Syllabus', h('div', { class: 'mats' }, byCat('syllabus').map(x => materialCard(b, x)))));
      if (modEls.length) frag.push(section('Module-wise learning materials', modEls));
      cats.filter(k => k !== 'syllabus').forEach(k => { const l = byCat(k); if (l.length) frag.push(section(catLabel(k), h('div', { class: 'mats' }, l.map(x => materialCard(b, x))))); });
      const other = mats.filter(x => !x.module && !cats.includes(x.category));
      if (other.length) frag.push(section('Other materials', h('div', { class: 'mats' }, other.map(x => materialCard(b, x)))));
      if (!b.materials.length) results.replaceChildren(empty('No learning materials yet', 'Add entries to this subject\'s materials.json file.'));
      else if (!frag.length) results.replaceChildren(empty('No materials match your search', 'Try a different keyword.'));
      else results.replaceChildren(...frag);
    }
    q.addEventListener('input', draw); draw();
  }

  /* ---------- Profile ---------- */
  function pageProfile(app) {
    const c = F.contact, mail = c.email && safeUrl('mailto:' + c.email), li = c.linkedin && safeUrl(c.linkedin);
    const sec = (title, ...kids) => h('section', { class: 'section', style: 'margin:28px 0' }, h('h2', { text: title }), ...kids);
    const contactRows = [
      mail ? h('li', {}, h('strong', { text: 'Email: ' }), h('a', { href: mail, text: c.email })) : null,
      li ? h('li', {}, h('strong', { text: 'LinkedIn: ' }), h('a', { href: li, target: '_blank', rel: 'noopener noreferrer', text: c.linkedin })) : null,
      F.location ? h('li', {}, h('strong', { text: 'Location: ' }), F.location) : null,
      h('li', {}, h('strong', { text: 'Workshop institution: ' }), h('a', { href: C.college.website, target: '_blank', rel: 'noopener noreferrer', text: C.college.name }))
    ].filter(Boolean);
    app.append(h('div', { class: 'profile-grid' }, photo('photo'),
      h('div', {}, h('h1', { text: F.name }), h('p', { class: 'muted', text: F.designation + (F.specialization ? ' \u2022 ' + F.specialization : '') }),
        F.biography.length ? sec('Biography', F.biography.map(p => h('p', { text: p }))) : null)));
    if (F.education.length) app.append(sec('Educational background', ul(F.education, 'list')));
    if (F.expertise.length) app.append(sec('Areas of expertise', ul(F.expertise, 'tags')));
    if (F.researchInterests.length) app.append(sec('Research interests', ul(F.researchInterests, 'list')));
    if (F.training.length) app.append(sec('Technical training experience', trainingList()));
    const s = sec('Contact', h('ul', { class: 'list' }, contactRows.map(r => { r.style.listStyle = 'none'; return r; })));
    s.id = 'contact'; app.append(s);
    if (location.hash === '#contact') s.scrollIntoView();
  }

  /* ---------- boot ---------- */
  initTheme();
  document.addEventListener('DOMContentLoaded', () => {
    renderChrome();
    const app = $('#app'); app.replaceChildren();
    const page = document.body.dataset.page;
    const run = { home: pageHome, subjects: a => pageCatalog(a, false), archive: a => pageCatalog(a, true), subject: pageSubject, profile: pageProfile }[page];
    if (run) Promise.resolve(run(app)).catch(err => app.append(errorBox(err)));
  });
})();

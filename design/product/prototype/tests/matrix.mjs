import { createRequire } from 'node:module'; const require = createRequire('<design-workspace>/render/x.js'); const { chromium } = require('playwright');
import fs from 'node:fs';
await import('./smoke.mjs');
const URL = 'file://<design-workspace>/proto/dist/test.html';
const axeSrc = fs.readFileSync('<design-workspace>/render/node_modules/axe-core/axe.min.js', 'utf8');
const sample = () => { const s = {}; for (let i = 1; i <= 128; i++) s['g' + i] = (i % 7 === 4 || i % 11 === 6) ? 'w' : 'c'; s.by1 = 'c'; s.by2 = 'w'; return s; };
const state = (lang, status = sample(), land = 'by') => JSON.stringify({ schema: 1, prefs: { land, lang }, status });
const SCREENS = {
  welcome: { store: (l) => JSON.stringify({ schema: 1, prefs: { land: null, lang: l }, status: {} }) },
  start: { hash: 'start' }, 'start-new': { hash: 'start', status: {} }, topics: { hash: 'topics' }, progress: { hash: 'progress' }, 'progress-empty': { hash: 'progress', status: {} },
  settings: { hash: 'prefs' }, land: { hash: 'prefs-land' }, about: { hash: 'about' }, 'exam-intro': { hash: 'exam' }, 'mistakes-empty': { hash: 'mistakes-empty', status: {} },
  practice: { act: async (p) => { await p.evaluate(() => window.__proto.startPractice('all')); } },
  'practice-checked': { act: async (p) => { await p.evaluate(() => window.__proto.startPractice('all')); await p.waitForTimeout(150); await p.click('.k-answer >> nth=3'); await p.click('.a-bottombar .k-btn'); } },
  'practice-image': { act: async (p) => { await p.evaluate(() => { window.__proto.setSession({ mode: 'all', ids: ['g21', 'g22'], index: 0, selected: null, checked: false, answered: 0, correct: 0, origin: 'start' }); window.__proto.go('practice'); }); } },
  'practice-done': { act: async (p) => { await p.evaluate(() => window.__proto.startPractice('topic', 'land')); await p.waitForTimeout(100); for (let i = 0; i < 8; i++) { await p.click('.k-answer >> nth=0'); await p.click('.a-bottombar .k-btn'); await p.click('.a-bottombar .k-btn'); } } },
  exam: { act: async (p) => { await p.evaluate(() => window.__proto.startExam(true)); await p.waitForTimeout(100); await p.click('.k-answer >> nth=1'); } },
  'exam-warn': { act: async (p) => { await p.evaluate(() => window.__proto.startExam(true)); await p.waitForTimeout(100); await p.evaluate(() => window.__proto.warp(200000)); await p.waitForTimeout(400); } },
  'exam-sheet': { act: async (p) => { await p.evaluate(() => window.__proto.startExam(true)); await p.waitForTimeout(100); await p.click('.k-answer >> nth=0'); if (await p.isVisible('.a-overview-btn')) await p.click('.a-overview-btn'); } },
  'exam-submit': { act: async (p) => { await p.evaluate(() => window.__proto.startExam(false)); await p.waitForTimeout(100); for (let i = 0; i < 32; i++) await p.evaluate(() => document.querySelector('.a-pager .k-btn:last-child').click()); await p.waitForTimeout(100); await p.evaluate(() => document.querySelector('.a-pager .k-btn:last-child').click()); } },
  result: { act: async (p) => { await p.evaluate(() => window.__proto.startExam(true)); await p.waitForTimeout(100); for (let i = 0; i < 20; i++) { await p.click('.k-answer >> nth=' + (i % 4)); await p.evaluate(() => document.querySelector('.a-pager .k-btn:last-child').click()); } await p.evaluate(() => window.__proto.warp(1200)); await p.waitForTimeout(1800); } },
  'topics-done': { hash: 'topics', act: async (p) => { await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('lid-proto-v1')); for (const q of Object.values(window.__proto.byId)) if (q.topic === 'geschichte') st.status[q.id] = 'c'; localStorage.setItem('lid-proto-v1', JSON.stringify(st)); }); await p.reload(); await p.waitForTimeout(200); } },
  'topic-restart-done': { act: async (p) => { await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('lid-proto-v1')); for (const q of Object.values(window.__proto.byId)) if (q.topic === 'geschichte') st.status[q.id] = 'c'; localStorage.setItem('lid-proto-v1', JSON.stringify(st)); }); await p.reload(); await p.waitForTimeout(200); await p.evaluate(() => window.__proto.startPractice('topic', 'geschichte')); } },
  storage: { hash: 'start', flags: { blockStorage: true } },
  setup: { hash: 'start', flags: { missing: true } },
};
const sizes = (process.env.SIZES || '320x640,375x760,768x1024,1024x768,1440x900,740x360').split(',').map((s) => s.split('x').map(Number));
const langs = (process.env.LANGS || 'de,en,ru').split(',');
const only = process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(SCREENS);
const shotSet = new Set((process.env.SHOTS || '').split(',').filter(Boolean));
const b = await chromium.launch(); const results = [];
for (const lang of langs) for (const [w, h] of sizes) for (const name of only) {
  const S = SCREENS[name];
  const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL); await p.evaluate(([st, fl]) => { localStorage.clear(); localStorage.setItem('lid-proto-v1', st); if (fl) localStorage.setItem('lid-proto-flags', JSON.stringify(fl)); }, [S.store ? S.store(lang) : state(lang, S.status || sample()), S.flags || null]);
  await p.goto(URL + '#' + (S.hash || 'start')); await p.reload(); await p.waitForTimeout(250);
  try { if (S.act) await S.act(p); } catch (e) { errs.push('act: ' + e.message.split('\n')[0]); }
  await p.waitForTimeout(250); await p.evaluate(() => document.fonts.ready);
  const bad = await p.evaluate(() => {
    const vw = document.documentElement.clientWidth, out = [];
    if (document.documentElement.scrollWidth > vw + 1) out.push('hscroll ' + document.documentElement.scrollWidth);
    for (const el of document.querySelectorAll('body *')) { if (el.closest('.k-sr,svg,.a-skip')) continue; const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      if (r.right > vw + 1 || r.left < -1) out.push('off ' + el.tagName + '.' + (el.className.baseVal ?? el.className).slice(0, 30));
      const cs = getComputedStyle(el); if (!el.children.length && el.textContent.trim() && cs.overflow !== 'visible' && el.scrollWidth > el.clientWidth + 1) out.push('clip ' + el.textContent.slice(0, 20)); }
    const small = [...document.querySelectorAll('button, a[href], input[type=radio]')].filter((x) => !x.closest('.k-sr,.a-skip,.a-proto,dd,p,.a-tabbar') ).map((x) => x.type === 'radio' ? x.closest('label') : x).filter((x) => { const r = x.getBoundingClientRect(); return r.width && r.height && (r.height < 47.5 || r.width < 47.5) && !x.classList.contains('a-link'); }).map((x) => 'target ' + Math.round(x.getBoundingClientRect().height) + ' ' + (x.textContent || x.getAttribute('aria-label') || '').slice(0, 18));
    return [...new Set(out.concat(small))].slice(0, 6);
  });
  let axe = [];
  if (w === 375 || process.env.AXE_ALL) { await p.addScriptTag({ content: axeSrc }); axe = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => v.id + '(' + v.nodes.length + ')')); }
  const key = `${name}-${lang}-${w}x${h}`;
  if (shotSet.has(name) || shotSet.has(key) || process.env.SHOT_ALL) await p.screenshot({ path: `shots/m-${key}.png`, fullPage: !name.startsWith('exam') && !name.startsWith('practice') });
  results.push({ name, lang, w, h, bad, axe, errs });
  await ctx.close();
}
await b.close();
const fails = results.filter((r) => r.bad.length || r.axe.length || r.errs.length);
console.log(`runs ${results.length}, failing ${fails.length}`);
for (const f of fails) console.log(f.name, f.lang, `${f.w}x${f.h}`, JSON.stringify(f.bad), f.axe.join(' '), f.errs.join(' '));
fs.writeFileSync('matrix.json', JSON.stringify(results));

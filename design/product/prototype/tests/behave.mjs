import { createRequire } from 'node:module'; const require = createRequire('<design-workspace>/render/x.js'); const { chromium } = require('playwright');
await import('./smoke.mjs');
const URL = 'file://<design-workspace>/proto/dist/test.html';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 375, height: 760 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const ok = (name, cond, info = '') => console.log((cond ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : ''));
const seed = (status, land = 'by') => p.evaluate(([s, l]) => { localStorage.clear(); localStorage.setItem('lid-proto-v1', JSON.stringify({ schema: 1, prefs: { land: l, lang: 'de' }, status: s })); }, [status, land]);
const status = () => p.evaluate(() => JSON.parse(localStorage.getItem('lid-proto-v1')).status);
await p.goto(URL);
// 1 Mistakes session: snapshot; correct answers leave the list but stay in the session
await seed({ g1: 'w', g2: 'w', g3: 'w' }); await p.goto(URL + '#start'); await p.reload(); await p.waitForTimeout(200);
await p.getByRole('button', { name: 'Fehler wiederholen' }).first().click(); await p.waitForTimeout(150);
const total1 = await p.textContent('#page-title');
const correctIdx = await p.evaluate(() => window.__proto.data && null);
// answer q1 correctly using dataset knowledge
const ans = async (right) => { const c = await p.evaluate(() => { const s = window.__protoSession; return null; }); };
const correctOf = () => p.evaluate(() => { const radios = [...document.querySelectorAll('[role=radio]')]; return radios.length; });
await p.evaluate(() => {}); 
// find correct option by trying: check A, read feedback
const ci = await p.evaluate(() => { const s = window.__proto.session; return window.__proto.byId[s.ids[s.index]].correct; });
await p.click('.k-answer >> nth=' + ci); await p.click('.a-bottombar .k-btn'); await p.waitForTimeout(100);
const firstOk = await p.isVisible('.k-feedback-success');
await p.click('.a-bottombar .k-btn'); await p.waitForTimeout(100);
const total2 = await p.textContent('#page-title');
const stillIn = await p.textContent('#page-title');
ok('mistakes set fixed for the session (3 questions throughout)', /von\s3/.test(total1) && /von\s3/.test(total2), `${total1} -> ${total2}`);
const st = await status();
ok('answered mistake updates status immediately', firstOk ? st.g1 === 'c' : st.g1 === 'w', `g1=${st.g1} (first answer ${firstOk ? 'right' : 'wrong'})`);
await p.click('[aria-label="Üben beenden"]'); await p.waitForTimeout(150);
const cardTitle = await p.textContent('.a-grid > :nth-child(2) .k-card-title');
ok('next mistakes session excludes corrected questions', firstOk ? /2\sFragen/.test(cardTitle) : /3\sFragen/.test(cardTitle), cardTitle);
// 2 Exam timeout: answers kept, unanswered count wrong, scored automatically
await seed({}); await p.goto(URL + '#start'); await p.reload(); await p.waitForTimeout(150);
await p.evaluate(() => window.__proto.startExam(true)); await p.waitForTimeout(100);
for (let i = 0; i < 5; i++) { await p.click('.k-answer >> nth=0'); await p.evaluate(() => document.querySelector('.a-pager .k-btn:last-child').click()); await p.waitForTimeout(30); }
await p.evaluate(() => window.__proto.warp(1500)); await p.waitForTimeout(2200);
const route = await p.evaluate(() => location.hash);
const answeredRows = await p.$$eval('.a-review-item', (els) => els.filter((e) => !e.classList.contains('is-open')).length);
const openRows = await p.$$eval('.a-review-item.is-open', (els) => els.length);
const banner = await p.isVisible('text=Die Zeit ist abgelaufen');
ok('timeout auto-submits to the result', route === '#exam-result' && banner, route);
ok('timeout keeps the 5 given answers, 28 unanswered', answeredRows === 5 && openRows === 28, `${answeredRows} answered, ${openRows} open`);
const score = await p.textContent('.a-score-n'); const correctRows = await p.$$eval('.a-review-item.is-ok', (e) => e.length);
ok('score counts unanswered as wrong', score.startsWith(String(correctRows)), `${score}, ${correctRows} correct rows`);
const st2 = await status(); ok('only answered exam questions change status (F-8)', Object.keys(st2).length === 5, Object.keys(st2).length + ' statuses');
// 3 Leave guard (FR-47) and reload discard (FR-81)
await p.evaluate(() => window.__proto.startExam(true)); await p.waitForTimeout(100); await p.click('.k-answer >> nth=0');
await p.goBack(); await p.waitForTimeout(200);
ok('browser Back during exam asks first', await p.isVisible('text=Prüfung verlassen?'));
await p.click('text=Weiter bearbeiten'); ok('cancel keeps the exam', await p.isVisible('.a-timer'));
await p.reload(); await p.waitForTimeout(300); ok('reload discards the running exam', (await p.evaluate(() => location.hash)) === '#start' && !(await p.isVisible('.a-timer')), await p.evaluate(() => location.hash));
// 4 Practice check disabled until selection (FR-18)
await p.evaluate(() => window.__proto.startPractice('all')); await p.waitForTimeout(100);
const dis = await p.getAttribute('.a-bottombar .k-btn', 'aria-disabled'); await p.click('.a-bottombar .k-btn', { force: true }); await p.waitForTimeout(50);
ok('check is aria-disabled and inert before selection', dis === 'true' && !(await p.isVisible('.k-feedback')));
// 5 Bundesland change keeps per-state progress (FR-56)
await seed({ g1: 'c', by1: 'w', be1: 'c' }, 'by'); await p.goto(URL + '#prefs-land'); await p.reload(); await p.waitForTimeout(200);
await p.click('text=Berlin'); await p.click('text=Speichern'); await p.waitForTimeout(150);
const st3 = await status(); ok('Bundesland change keeps all stored statuses', st3.g1 === 'c' && st3.by1 === 'w' && st3.be1 === 'c');
await p.goto(URL + '#progress'); await p.waitForTimeout(150);
ok('progress shows only general + current Bundesland', await p.isVisible('text=Bundesland: Berlin'));
// 6 Delete all → setup (FR-61)
await p.goto(URL + '#prefs'); await p.waitForTimeout(150); await p.click('text=Alle Daten löschen'); await p.click('.k-dialog >> text=Alles löschen'); await p.waitForTimeout(200);
ok('delete all returns to first run', await p.isVisible('text=Willkommen'));
// 7 Storage blocked → in-memory + warning (FR-62)
await p.evaluate(() => localStorage.setItem('lid-proto-flags', '{"blockStorage":true}')); await p.reload(); await p.waitForTimeout(200);
ok('storage blocked shows warning', await p.isVisible('text=Dein Browser erlaubt kein Speichern'));
await p.evaluate(() => localStorage.removeItem('lid-proto-flags'));
// 8 Corrupt data → reset notice (NFR-36)
await p.evaluate(() => localStorage.setItem('lid-proto-v1', '{"schema":1,"prefs":')); await p.reload(); await p.waitForTimeout(200);
ok('corrupt data resets with a notice', await p.isVisible('text=beschädigt'));
// 9 Language switch keeps progress, html lang follows, content stays de (FR-14, FR-9)
await seed({ g1: 'c' }); await p.goto(URL + '#start'); await p.reload(); await p.waitForTimeout(150);
await p.click('.a-topbar .a-langbtn'); await p.click('.k-dialog >> text=Русский'); await p.waitForTimeout(150);
const htmlLang = await p.evaluate(() => document.documentElement.lang); const st4 = await status();
ok('language switch applies at once, keeps progress', htmlLang === 'ru' && st4.g1 === 'c' && await p.isVisible('text=Учиться'));
await p.evaluate(() => window.__proto.startPractice('all')); await p.waitForTimeout(100);
ok('exam content stays lang=de in Russian UI', (await p.getAttribute('#q-text', 'lang')) === 'de' && (await p.getAttribute('[role=radiogroup]', 'lang')) === 'de');
// 10 F-2 completed topic: restart from the beginning, previous results kept until replaced
await p.goto('about:blank'); await p.goto(URL + '#start'); await p.waitForTimeout(150);
const gIds = await p.evaluate(() => Object.values(window.__proto.byId).filter((q) => q.topic === 'geschichte').sort((a, b) => a.number - b.number).map((q) => q.id));
const seeded = Object.fromEntries(gIds.map((id, i) => [id, i % 3 ? 'c' : 'w']));
await p.evaluate(([s]) => { localStorage.setItem('lid-proto-v1', JSON.stringify({ schema: 1, prefs: { land: 'by', lang: 'de' }, status: s })); }, [seeded]);
await p.goto(URL + '#topics'); await p.reload(); await p.waitForTimeout(150);
const restartBtn = p.getByRole('button', { name: /Von vorn üben.*Geschichte/ });
ok('F-2 completed topic offers "Von vorn üben"', await restartBtn.count() === 1 && await p.isVisible('text=Alle Fragen beantwortet'));
await restartBtn.click(); await p.waitForTimeout(150);
const sess = await p.evaluate(() => { const s = window.__proto.session; return { first: s.ids[s.index], route: location.hash }; });
const stBefore = await status();
ok('F-2 restart opens the first question of the topic, statuses unchanged', sess.route === '#practice' && sess.first === gIds[0] && JSON.stringify(stBefore) === JSON.stringify(seeded), sess.first + ' ' + sess.route);
const ciR = await p.evaluate(() => { const s = window.__proto.session; return window.__proto.byId[s.ids[s.index]].correct; });
await p.click(`.k-answer >> nth=${ciR}`); await p.click('.a-bottombar .k-btn'); await p.waitForTimeout(100);
const stAfter = await status(); const changed = gIds.filter((id) => stAfter[id] !== seeded[id]);
ok('F-2 new answer replaces only that question’s result', changed.length === 1 && changed[0] === gIds[0] && stAfter[gIds[0]] === 'c', JSON.stringify(changed));
await p.goto(URL + '#topics'); await p.waitForTimeout(100);
ok('F-2 open topic still shows plain "Üben"', await p.getByRole('button', { name: /^Üben.*Demokratie/ }).count() === 1);
console.log('page errors', errs.length ? errs : 'none');
await b.close();

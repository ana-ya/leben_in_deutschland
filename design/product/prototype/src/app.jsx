import { STRINGS, LANGS } from './i18n.js';
import { buildDataset, LANDS, landName } from './data.js';
import * as store from './store.js';
import { LOGO_H, SYMBOL } from './brand.js';

const React = window.React, K = window.Klar;
const { useState, useEffect, useRef, useMemo, useCallback } = React;
const DATA = buildDataset();
const TOPICS = ['demokratie', 'geschichte', 'gesellschaft', 'land'];
const TONE = { demokratie: 'politik', geschichte: 'geschichte', gesellschaft: 'gesellschaft', land: 'land' };
const LETTERS = ['A', 'B', 'C', 'D'];
const EXAM_MS = 60 * 60 * 1000;

/* ---------- routing (hash; the language is never in the URL, FR-14) ---------- */
const getRoute = () => (location.hash.replace(/^#/, '') || 'start'); // plain #name routes (artifact hosting passes only #name)
const go = (r) => { if (getRoute() !== r) location.hash = r; };

/* ---------- small building blocks ---------- */
const SR = ({ children, ...p }) => <span className="k-sr" {...p}>{children}</span>;

// Klar 1.2 patterns (Dialog, RadioList, StatusBreakdown, QuestionNavigator, Countdown, TabBar, SideNav) replace the
// prototype-local versions; thin adapters keep the call sites readable.
const Dialog = ({ sheet, ...p }) => <K.Dialog variant={sheet ? 'sheet' : 'dialog'} {...p} />;
const RadioList = ({ columns, inline, options, ...p }) => <K.RadioList layout={columns ? 'columns' : inline ? 'inline' : 'stack'} options={options.map((o) => ({ ...o, description: o.desc }))} {...p} />;
const StatusBreakdown = ({ counts, compact, locale }) => <K.StatusBreakdown correct={counts.c} wrong={counts.w} open={counts.o} variant={compact ? 'compact' : 'full'} labels={K.messages[locale]} locale={locale} />;

let _str = STRINGS.de; const STR = () => _str;

/* ---------- app ---------- */
export function App() {
  const init = useMemo(() => store.load(), []);
  const [data, setData] = useState(init.data);
  const [available] = useState(init.available);
  const [resetNotice, setResetNotice] = useState(init.wasReset);
  // A reload during practice or an exam lands on Start: nothing of a running exam is kept (FR-81).
  const [route, setRoute] = useState(() => { const r0 = getRoute(); if (['practice', 'exam-run', 'exam-result', 'practice-done'].includes(r0)) { history.replaceState(null, '', '#start'); return 'start'; } return r0; });
  const [session, setSession] = useState(null); // practice set
  const [doneInfo, setDoneInfo] = useState(null);
  const [exam, setExam] = useState(null);
  const [result, setResult] = useState(null);
  const [leaveTarget, setLeaveTarget] = useState(null);
  const [langOpen, setLangOpen] = useState(false);
  const [flash, setFlash] = useState(null);
  const missing = store.protoFlags().missing;
  const lang = data.prefs.lang || 'de';
  const t = STRINGS[lang]; _str = t;
  const land = data.prefs.land;

  useEffect(() => { store.save(data, available); }, [data, available]);
  useEffect(() => { document.documentElement.lang = lang; document.title = 'Leben in Deutschland'; }, [lang]);

  // exam guard: in-app navigation away from a running exam asks first (FR-47, F-6)
  const examRef = useRef(exam); examRef.current = exam;
  useEffect(() => {
    const onHash = () => {
      const r = getRoute();
      if (examRef.current && !examRef.current.done && !r.startsWith('exam-run')) { history.replaceState(null, '', '#exam-run'); setLeaveTarget(r); return; }
      setRoute(r);
    };
    window.addEventListener('hashchange', onHash); return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // focus the page heading after navigation (NFR-19)
  const firstRender = useRef(true);
  useEffect(() => { if (firstRender.current) { firstRender.current = false; return; } const h = document.getElementById('page-title'); if (h) h.focus({ preventScroll: false }); window.scrollTo(0, 0); }, [route]);

  const setPrefs = (p) => setData((d) => ({ ...d, prefs: { ...d.prefs, ...p } }));
  const setStatus = (id, ok) => setData((d) => ({ ...d, status: { ...d.status, [id]: ok ? 'c' : 'w' } }));

  // relevant questions = 300 general + 10 of the chosen Bundesland (FR-24, FR-56)
  const relevant = useMemo(() => (land ? DATA.general.concat(DATA.land[land]) : DATA.general), [land]);
  const byTopic = useMemo(() => { const m = {}; TOPICS.forEach((k) => (m[k] = relevant.filter((q) => q.topic === k))); return m; }, [relevant]);
  const countOf = (list) => { let c = 0, w = 0; list.forEach((q) => { const s = data.status[q.id]; if (s === 'c') c++; else if (s === 'w') w++; }); return { c, w, o: list.length - c - w }; };
  const mistakes = relevant.filter((q) => data.status[q.id] === 'w'); // derived, FR-32

  /* ----- practice ----- */
  const startPractice = (mode, topic, fromStart) => {
    let list = mode === 'all' ? relevant : mode === 'topic' ? byTopic[topic] : mistakes;
    if (mode === 'mistakes' && !list.length) return go('mistakes-empty');
    let index = 0;
    if (mode !== 'mistakes' && !fromStart) { index = list.findIndex((q) => !data.status[q.id]); if (index < 0) { setDoneInfo({ mode, topic, answered: 0, correct: 0, alreadyDone: true }); return go('practice-done'); } }
    setSession({ mode, topic, ids: list.map((q) => q.id), index, selected: null, checked: false, answered: 0, correct: 0, origin: getRoute() });
    go('practice');
  };
  const byId = useMemo(() => { const m = {}; DATA.general.forEach((q) => (m[q.id] = q)); Object.values(DATA.land).flat().forEach((q) => (m[q.id] = q)); return m; }, []);

  /* ----- exam ----- */
  const startExam = (timed) => {
    const pick = (arr, n) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
    const ids = pick(DATA.general, 30).concat(pick(DATA.land[land], 3)).map((q) => q.id); // FR-37
    setExam({ ids, answers: {}, index: 0, timed, endsAt: timed ? Date.now() + EXAM_MS : null, warned: false, done: false });
    go('exam-run');
  };
  const submitExam = useCallback((timedOut) => {
    const ex = examRef.current; if (!ex || ex.done) return;
    let correct = 0;
    const rows = ex.ids.map((id, i) => { const q = byId[id]; const a = ex.answers[id]; const ok = a === q.correct; if (ok) correct++; return { q, a, ok, n: i + 1 }; });
    setData((d) => { const s = { ...d.status }; rows.forEach((r) => { if (r.a !== undefined) s[r.q.id] = r.ok ? 'c' : 'w'; }); return { ...d, status: s }; }); // FR-53; unanswered unchanged (F-8)
    setResult({ rows, correct, timed: ex.timed, timedOut: !!timedOut });
    setExam({ ...ex, done: true }); examRef.current = { ...ex, done: true };
    setLeaveTarget(null);
    history.replaceState(null, '', '#exam-result'); setRoute('exam-result');
  }, [byId]);

  // prototype hooks for automated checks
  window.__proto = { go, setExam, startExam, submitExam, setData, data, setSession, startPractice, byId, session };

  /* ----- guards ----- */
  let r = route;
  if (missing) r = 'setup';
  else if (!land && r !== 'about') r = 'welcome';
  else if (r === 'welcome' && land) r = 'start';
  if (r === 'practice' && !session) r = 'start';
  if (r === 'exam-run' && (!exam || exam.done)) r = exam && exam.done && result ? 'exam-result' : 'start'; // FR-81
  if (r === 'exam-result' && !result) r = 'start';
  if (r === 'practice-done' && !doneInfo) r = 'start';

  const ctx = { t, lang, data, land, relevant, byTopic, countOf, mistakes, setPrefs, setStatus, startPractice, session, setSession, setDoneInfo, doneInfo, byId, exam, setExam, startExam, submitExam, result, setResult, available, resetNotice, setResetNotice, setLangOpen, flash, setFlash, route: r };

  let screen;
  switch (r) {
    case 'setup': screen = <SetupMissing {...ctx} />; break;
    case 'welcome': screen = <Welcome {...ctx} />; break;
    case 'topics': screen = <Main {...ctx} tab="topics"><Topics {...ctx} /></Main>; break;
    case 'progress': screen = <Main {...ctx} tab="progress"><Progress {...ctx} /></Main>; break;
    case 'prefs': screen = <Main {...ctx} tab="settings"><Settings {...ctx} /></Main>; break;
    case 'prefs-land': screen = <Main {...ctx} tab="settings"><LandChange {...ctx} /></Main>; break;
    case 'about': screen = land ? <Main {...ctx} tab="settings"><About {...ctx} /></Main> : <About {...ctx} standalone />; break;
    case 'practice': screen = <Practice {...ctx} />; break;
    case 'practice-done': screen = <Main {...ctx} tab="start"><PracticeDone {...ctx} /></Main>; break;
    case 'mistakes-empty': screen = <Main {...ctx} tab="start"><MistakesEmpty {...ctx} /></Main>; break;
    case 'exam': screen = <Main {...ctx} tab="start"><ExamIntro {...ctx} /></Main>; break;
    case 'exam-run': screen = <ExamRun {...ctx} />; break;
    case 'exam-result': screen = <Main {...ctx} tab="start"><ExamResult {...ctx} /></Main>; break;
    default: screen = <Main {...ctx} tab="start"><Start {...ctx} /></Main>;
  }

  return <K.KlarProvider locale={lang} contentLang="de">
    <a className="a-skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('page-title')?.focus(); }}>{t.skip}</a>
    {screen}
    <LanguageDialog open={langOpen} onClose={() => setLangOpen(false)} lang={lang} setPrefs={setPrefs} t={t} />
    <Dialog open={!!leaveTarget} title={t.leaveDialog.title} onClose={() => setLeaveTarget(null)}
      actions={<><K.Button variant="danger" onClick={() => { const target = leaveTarget; setExam(null); examRef.current = null; setLeaveTarget(null); history.replaceState(null, '', '#' + target); setRoute(target); }}>{t.leaveDialog.confirm}</K.Button><K.Button variant="secondary" data-autofocus onClick={() => setLeaveTarget(null)}>{t.leaveDialog.cancel}</K.Button></>}>
      <p>{t.leaveDialog.body}</p>
    </Dialog>
  </K.KlarProvider>;
}

function LanguageDialog({ open, onClose, lang, setPrefs, t }) {
  return <Dialog open={open} title={t.lang.dialogTitle} onClose={onClose}>
    <RadioList legend={t.lang.dialogTitle} name="lang-dlg" value={lang} onChange={(v) => { setPrefs({ lang: v }); onClose(); }} options={LANGS.map((l) => ({ value: l.code, label: l.name, lang: l.code }))} />
    <p className="a-hint">{t.lang.note}</p>
  </Dialog>;
}

/* ---------- shells ---------- */
function SystemBanners({ t, available, resetNotice, setResetNotice, compact }) {
  return <>
    {!available ? <K.Feedback tone="warning" live={false} className={compact ? 'a-banner is-compact' : 'a-banner'}>{t.system.storage}</K.Feedback> : null}
    {resetNotice ? <K.Feedback tone="info" live={false} className="a-banner" action={<K.Button variant="secondary" onClick={() => setResetNotice(false)}>{t.system.dismiss}</K.Button>}>{t.system.reset}</K.Feedback> : null}
  </>;
}

function LangButton({ t, lang, setLangOpen }) {
  const name = LANGS.find((l) => l.code === lang).name;
  // Visible "DE" starts the accessible name (WCAG 2.5.3 label in name); the full language name follows for screen readers.
  return <button type="button" className="a-langbtn" onClick={() => setLangOpen(true)} aria-haspopup="dialog">
    <K.Icon name="globe" /><span>{lang.toUpperCase()}</span><SR> – {t.lang.current(name)}</SR>
  </button>;
}

function Main({ t, tab, children, lang, setLangOpen, ...ctx }) {
  const items = [['start', 'start', 'home'], ['topics', 'topics', 'layers'], ['progress', 'progress', 'barChart'], ['settings', 'prefs', 'settings']]
    .map(([key, href, icon]) => ({ key, href: '#' + href, icon, label: t.nav[key] }));
  return <div className="a-app">
    <aside className="a-side">
      <K.SideNav label={t.nav.main} current={tab} items={items}
        header={<a href="#start" className="a-side-logo"><img src={LOGO_H} alt={t.appName} /></a>}
        footer={<LangButton t={t} lang={lang} setLangOpen={setLangOpen} />} />
    </aside>
    <div className="a-main">
      <header className="a-topbar">
        <a href="#start" className="a-brand"><img src={SYMBOL} alt="" width="32" height="32" /><span>{t.appName}</span></a>
        <LangButton t={t} lang={lang} setLangOpen={setLangOpen} />
      </header>
      <main id="main" className="a-content">
        <SystemBanners t={t} {...ctx} />
        {children}
      </main>
    </div>
    <K.TabBar label={t.nav.main} current={tab} items={items} className="a-tabbar" />
  </div>;
}

function FocusShell({ t, head, children, bottom, side, ...ctx }) {
  return <div className="a-focus">
    <header className="a-focus-head">{head}</header>
    <div className={'a-focus-body' + (side ? ' has-side' : '')}>
      <main id="main" className="a-focus-main">
        <SystemBanners t={t} {...ctx} compact />
        {children}
      </main>
      {side ? <aside className="a-focus-side">{side}</aside> : null}
    </div>
    {bottom ? <div className="a-bottombar"><div className="a-bottombar-in">{bottom}</div></div> : null}
  </div>;
}

/* ---------- S0 setup missing (FR-86) ---------- */
function SetupMissing({ t }) {
  return <main id="main" className="a-center">
    <div className="a-center-card">
      <img src={LOGO_H} alt={t.appName} className="a-logo" />
      <span className="a-state-icon is-warn" aria-hidden="true"><K.Icon name="alert" size="lg" /></span>
      <h1 id="page-title" tabIndex="-1">{t.system.setupTitle}</h1>
      <p>{t.system.setupBody}</p>
      <ol className="a-steps">{t.system.setupSteps.map((s, i) => <li key={i}>{s.includes('npm') ? <>{s.split('npm')[0]}<code>npm{s.split('npm')[1].split(' ').slice(0, 3).join(' ')}</code>{s.split('content:ingest')[1] || ''}</> : s}</li>)}</ol>
      <K.Button onClick={() => { store.setProtoFlag('missing', false); location.reload(); }} iconLeft="refresh">{t.system.setupRetry}</K.Button>
    </div>
  </main>;
}

/* ---------- S1 welcome (FR-10, FR-14, FR-66) ---------- */
function Welcome({ t, lang, setPrefs, available, resetNotice, setResetNotice }) {
  const [sel, setSel] = useState(null);
  return <main id="main" className="a-center">
    <div className="a-center-card is-wide">
      <img src={LOGO_H} alt={t.appName} className="a-logo" />
      <SystemBanners t={t} available={available} resetNotice={resetNotice} setResetNotice={setResetNotice} />
      <h1 id="page-title" tabIndex="-1" className="heading-1">{t.welcome.title}</h1>
      <p className="a-lead">{t.welcome.lead}</p>
      <RadioList legend={t.welcome.langLegend} name="lang" inline value={lang} onChange={(v) => setPrefs({ lang: v })} options={LANGS.map((l) => ({ value: l.code, label: l.name, lang: l.code }))} />
      <RadioList legend={t.welcome.landLegend} hint={t.welcome.landHint} name="land" columns value={sel} onChange={setSel} options={LANDS.map((l) => ({ value: l.code, label: l.name }))} />
      <div className="a-actions">
        <K.Button size="lg" fullWidth disabled={!sel} aria-describedby={!sel ? 'start-hint' : undefined} onClick={() => { setPrefs({ land: sel }); go('start'); }} iconRight="arrowRight">{t.welcome.start}</K.Button>
        {!sel ? <span id="start-hint" className="k-sr">{t.welcome.startHint}</span> : null}
      </div>
      <Disclaimer t={t} />
    </div>
  </main>;
}
function Disclaimer({ t }) {
  return <p className="a-disclaimer"><K.Icon name="info" /><span>{t.disclaimer} <a href="#about">{t.disclaimerLink}</a></span></p>;
}

/* ---------- S2 start ---------- */
function Start({ t, lang, relevant, countOf, mistakes, startPractice, land, data }) {
  const all = countOf(relevant); const answered = all.c + all.w;
  const nextIdx = relevant.findIndex((q) => !data.status[q.id]); // FR-26: first relevant question not yet answered
  const nf = new Intl.NumberFormat(lang);
  return <>
    <h1 id="page-title" tabIndex="-1" className="heading-1 a-pagehead">{t.start.title}</h1>
    <div className="a-grid">
      <K.Card className="a-span2" eyebrow={t.start.allTitle} title={t.start.allDesc(nf.format(answered), nf.format(relevant.length))}>
        <div className="a-cardbody">
          <K.ProgressBar value={answered} max={relevant.length} label={t.start.allTitle} hideLabel valueText={t.start.allDesc(answered, relevant.length)} locale={lang} />
          {nextIdx < 0 ? <p className="a-note-ok"><K.Icon name="check" strokeWidth={3} />{t.start.allDone}</p> : null}
          <div className="a-btnrow">
            {nextIdx >= 0 ? <K.Button iconRight="arrowRight" onClick={() => startPractice('all')}>{answered === 0 ? t.start.allBegin : t.start.allContinue(nextIdx + 1)}</K.Button> : null}
            {answered > 0 ? <K.Button variant={nextIdx < 0 ? 'primary' : 'secondary'} iconLeft="refresh" onClick={() => startPractice('all', null, true)}>{t.start.allRestart}</K.Button> : null}
          </div>
        </div>
      </K.Card>
      <K.Card eyebrow={t.start.mistakesTitle} title={mistakes.length ? t.start.mistakesCount(mistakes.length) : t.mistakesEmpty.title}>
        <div className="a-cardbody">
          {mistakes.length ? <K.Button variant="secondary" iconLeft="refresh" onClick={() => startPractice('mistakes')}>{t.start.mistakesStart}</K.Button>
            : <><p className="a-muted">{t.start.mistakesEmpty}</p><a className="a-link" href="#topics">{t.start.topicsOpen}</a></>}
        </div>
      </K.Card>
      <K.Card href="#topics" eyebrow={t.start.topicsTitle} title={t.start.topicsDesc} aside={<K.Icon name="chevronRight" size="lg" />}>
        <div className="a-badges">{TOPICS.map((k) => <K.Badge key={k} tone={TONE[k]}>{k === 'land' ? landName(land) : t.topics[k]}</K.Badge>)}</div>
      </K.Card>
      <K.Card variant="inverse" className="a-span2" eyebrow={t.start.examTitle} title={t.start.examDesc}>
        <div className="a-cardbody"><K.Button variant="accent" iconLeft="clock" href="#exam">{t.start.examStart}</K.Button></div>
      </K.Card>
      <K.Card className="a-span2" eyebrow={t.start.progressTitle} title={t.start.allDesc(nf.format(answered), nf.format(relevant.length))}>
        <div className="a-cardbody"><StatusBreakdown counts={all} total={relevant.length} t={t} compact locale={lang} /><a className="a-link" href="#progress">{t.start.progressOpen}</a></div>
      </K.Card>
    </div>
    <Disclaimer t={t} />
  </>;
}

/* ---------- S3 topics (FR-28, FR-29, FR-31, FR-55) ---------- */
function Topics({ t, lang, byTopic, countOf, startPractice, land }) {
  return <>
    <h1 id="page-title" tabIndex="-1" className="heading-1 a-pagehead">{t.topicsScreen.title}</h1>
    <p className="a-lead">{t.topicsScreen.lead}</p>
    <ul className="a-grid a-list-reset">
      {TOPICS.map((k) => { const list = byTopic[k]; const c = countOf(list);
        const name = k === 'land' ? `${t.topics.land}: ${landName(land)}` : t.topics[k];
        return <li key={k}><K.Card eyebrow={<K.Badge tone={TONE[k]}>{t.common.questions(list.length)}</K.Badge>} title={name}>
          <div className="a-cardbody"><StatusBreakdown counts={c} total={list.length} t={t} compact locale={lang} />
            {c.o ? <K.Button iconRight="arrowRight" onClick={() => startPractice('topic', k)}>{t.topicsScreen.practise}<SR>: {name}</SR></K.Button>
              : <><p className="a-note-ok"><K.Icon name="check" strokeWidth={3} />{t.topicsScreen.done}</p>
                <K.Button variant="secondary" iconLeft="refresh" onClick={() => startPractice('topic', k, true)}>{t.topicsScreen.restart}<SR>: {name}</SR></K.Button></>}</div>
        </K.Card></li>; })}
    </ul>
    <p className="a-hint a-mt">{t.topicsScreen.grouping}</p>
  </>;
}

/* ---------- S4 practice (FR-16 … FR-23) ---------- */
function Practice(ctx) {
  const { t, session, setSession, byId, setStatus, setDoneInfo, data, mistakes, land } = ctx;
  const q = byId[session.ids[session.index]];
  const total = session.ids.length; const pos = session.index + 1; const last = pos === total;
  const nextRef = useRef(null);
  const qid = 'q-text';
  useEffect(() => { if (session.checked) { const b = document.querySelector('.a-bottombar .k-btn'); b && b.focus({ preventScroll: true }); const f = document.querySelector('.a-focus-main .k-feedback'); f && f.scrollIntoView({ block: 'nearest', behavior: 'instant' }); } }, [session.checked]);
  useEffect(() => { const h = document.getElementById('page-title'); h && h.focus(); }, [session.index]);
  const setTitle = session.mode === 'all' ? t.practice.setAll : session.mode === 'mistakes' ? t.practice.setMistakes : (session.topic === 'land' ? `${t.topics.land}: ${landName(land)}` : t.topics[session.topic]);
  const check = () => { if (session.selected === null) return; const ok = session.selected === q.correct; setStatus(q.id, ok); setSession({ ...session, checked: true, answered: session.answered + 1, correct: session.correct + (ok ? 1 : 0) }); };
  const next = () => {
    if (last) { setDoneInfo({ mode: session.mode, topic: session.topic, answered: session.answered, correct: session.correct }); setSession(null); go('practice-done'); return; }
    setSession({ ...session, index: session.index + 1, selected: null, checked: false });
  };
  const leave = () => { setSession(null); go(session.origin && session.origin !== 'practice' ? session.origin : 'start'); };
  const ok = session.checked && session.selected === q.correct;
  const head = <>
    <K.IconButton icon="x" label={t.practice.leave} onClick={leave} />
    <div className="a-focus-title"><span className="a-focus-set">{setTitle}</span></div>
    <span className="a-head-spacer" />
    <div className="a-focus-progress"><K.ProgressBar value={pos} max={total} hideLabel label={setTitle} valueText={t.practice.position(pos, total)} /></div>
  </>;
  const bottom = !session.checked
    ? <><K.Button size="lg" fullWidth disabled={session.selected === null} aria-describedby={session.selected === null ? 'check-hint' : undefined} onClick={check}>{t.practice.check}</K.Button>
      {session.selected === null ? <span id="check-hint" className="k-sr">{t.practice.checkHint}</span> : null}</>
    : <K.Button size="lg" fullWidth iconRight={last ? undefined : 'arrowRight'} onClick={next}>{last ? t.practice.finish : t.practice.next}</K.Button>;
  return <FocusShell t={t} {...ctx} head={head} bottom={bottom}>
    <div className="a-qmeta"><K.Badge tone={TONE[q.topic]}>{q.topic === 'land' ? landName(q.land) : t.topics[q.topic]}</K.Badge><span className="a-muted">{t.practice.number(q.part === 'land' ? q.landIndex : q.number)}</span></div>
    <h1 id="page-title" tabIndex="-1" className="a-qpos">{t.practice.position(pos, total)}</h1>
    <p id={qid} className="question a-qtext" lang="de">{q.text}</p>
    {q.image ? <QImage q={q} t={t} /> : null}
    <K.AnswerGroup labelledBy={qid} value={session.selected} onChange={(v) => !session.checked && setSession({ ...session, selected: v })} revealed={session.checked} correctValue={q.correct} contentLang="de">
      {q.options.map((o, i) => <K.AnswerOption key={i} value={i} letter={LETTERS[i]}>{o}</K.AnswerOption>)}
    </K.AnswerGroup>
    {session.checked ? <K.Feedback tone={ok ? 'success' : 'danger'} title={ok ? t.practice.correctTitle : t.practice.wrongTitle} className="a-mt">
      {ok ? null : <span>{t.practice.correctIs(LETTERS[q.correct])} <strong lang="de">{q.options[q.correct]}</strong></span>}
    </K.Feedback> : null}
  </FocusShell>;
}
function QImage({ q, t }) {
  // The visible caption is the text alternative (FR-4), so the image itself is not announced twice.
  return <figure className="a-qimage"><img src={q.image.src} alt="" /><figcaption><span className="a-qimage-label">{t.practice.imageLabel}:</span> <span lang="de">{q.image.alt}</span></figcaption></figure>;
}

/* ---------- S5 set complete (FR-22), S6 mistakes empty (FR-36) ---------- */
function PracticeDone({ t, doneInfo, mistakes, startPractice, land, byTopic, countOf, lang }) {
  const d = doneInfo;
  const topicDone = d.mode === 'topic' && countOf(byTopic[d.topic]).o === 0; // F-2: restart offered only for a completed topic
  const title = d.mode === 'all' ? t.complete.allTitle : d.mode === 'topic' ? t.complete.topicTitle : t.complete.mistakesTitle;
  return <section className="a-state">
    <span className="a-state-icon is-ok" aria-hidden="true"><K.Icon name="check" size="lg" strokeWidth={3} /></span>
    <h1 id="page-title" tabIndex="-1" className="heading-1">{title}</h1>
    {d.alreadyDone ? <p>{d.mode === 'topic' ? t.complete.topicDone : t.start.allDone}</p> : <p>{t.complete.summary(d.answered, d.correct)}</p>}
    {topicDone ? <p className="a-muted">{t.complete.restartNote}</p> : null}
    {d.mode === 'topic' ? <StatusBreakdown counts={countOf(byTopic[d.topic])} total={byTopic[d.topic].length} t={t} compact locale={lang} /> : null}
    {d.mode === 'mistakes' || mistakes.length ? <p className="a-muted">{t.complete.mistakesLeft(mistakes.length)}</p> : null}
    <div className="a-btnrow">
      <K.Button href="#start">{t.common.toStart}</K.Button>
      {d.mode === 'all' && d.alreadyDone ? <K.Button variant="secondary" iconLeft="refresh" onClick={() => startPractice('all', null, true)}>{t.start.allRestart}</K.Button> : null}
      {topicDone ? <K.Button variant="secondary" iconLeft="refresh" onClick={() => startPractice('topic', d.topic, true)}>{t.topicsScreen.restart}</K.Button> : null}
      {mistakes.length ? <K.Button variant="secondary" iconLeft="refresh" onClick={() => startPractice('mistakes')}>{t.complete.again}</K.Button> : null}
    </div>
  </section>;
}
function MistakesEmpty({ t, startPractice }) {
  return <section className="a-state">
    <span className="a-state-icon is-ok" aria-hidden="true"><K.Icon name="check" size="lg" strokeWidth={3} /></span>
    <h1 id="page-title" tabIndex="-1" className="heading-1">{t.mistakesEmpty.title}</h1>
    <p>{t.mistakesEmpty.body}</p>
    <div className="a-btnrow"><K.Button onClick={() => startPractice('all')}>{t.mistakesEmpty.all}</K.Button><K.Button variant="secondary" href="#topics">{t.mistakesEmpty.topics}</K.Button></div>
  </section>;
}

/* ---------- S7 exam intro (FR-37, FR-44) ---------- */
function ExamIntro({ t, startExam }) {
  const [timed, setTimed] = useState('timed');
  return <section className="a-narrow">
    <h1 id="page-title" tabIndex="-1" className="heading-1 a-pagehead">{t.examIntro.title}</h1>
    <p className="a-lead">{t.examIntro.lead}</p>
    <ul className="a-rules">{t.examIntro.rules.map((r, i) => <li key={i}><K.Icon name="check" strokeWidth={2.5} /><span>{r}</span></li>)}</ul>
    <RadioList legend={t.examIntro.timeLegend} name="timed" value={timed} onChange={setTimed} options={[{ value: 'timed', label: t.examIntro.timed, desc: t.examIntro.timedDesc }, { value: 'untimed', label: t.examIntro.untimed, desc: t.examIntro.untimedDesc }]} />
    <p className="a-hint">{t.examIntro.notSaved}</p>
    <div className="a-actions"><K.Button size="lg" fullWidth iconRight="arrowRight" onClick={() => startExam(timed === 'timed')}>{t.examIntro.start}</K.Button></div>
  </section>;
}

/* ---------- S8 exam run (FR-38 … FR-47) ---------- */
const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
function ExamRun(ctx) {
  const { t, exam, setExam, submitExam, byId, lang } = ctx;
  const [now, setNow] = useState(Date.now());
  const [sheet, setSheet] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const examRef = useRef(exam); examRef.current = exam;
  useEffect(() => {
    if (!exam.timed) return;
    const iv = setInterval(() => {
      const ex = examRef.current; const left = ex.endsAt - Date.now(); setNow(Date.now());
      if (left <= 0) { clearInterval(iv); setSheet(false); setConfirm(false); submitExam(true); } // FR-45: auto-submit, answers kept
    }, 250);
    return () => clearInterval(iv);
  }, [exam.timed, lang]);
  useEffect(() => { const h = document.getElementById('page-title'); h && h.focus(); }, [exam.index]);
  window.__proto.warp = (ms) => setExam({ ...examRef.current, endsAt: Date.now() + ms });
  const id = exam.ids[exam.index]; const q = byId[id];
  const answeredN = exam.ids.filter((x) => exam.answers[x] !== undefined).length;
  const goTo = (i) => { setExam({ ...exam, index: i }); setSheet(false); };
  const left = exam.timed ? exam.endsAt - now : null;
  const last = exam.index === 32;
  const grid = <ExamGrid t={t} exam={exam} goTo={goTo} onSubmit={() => { setSheet(false); setConfirm(true); }} />;
  const head = <>
    <K.IconButton icon="x" label={t.exam.leave} onClick={() => { location.hash = 'start'; }} />
    <K.Countdown remainingMs={exam.timed ? left : null} className="a-timer" />
    <span className="a-head-spacer" />
    <button type="button" className="a-overview-btn" onClick={() => setSheet(true)} aria-haspopup="dialog"><K.Icon name="grid" /><span>{t.exam.overview}</span><span className="a-overview-count">{t.exam.overviewCount(answeredN)}</span></button>
    <div className="a-focus-progress"><K.ProgressBar value={answeredN} max={33} hideLabel label={t.exam.overview} valueText={t.exam.answered(answeredN)} /></div>
  </>;
  const bottom = <div className="a-pager">
    <K.Button variant="secondary" disabled={exam.index === 0} onClick={() => goTo(exam.index - 1)}>{t.exam.prev}</K.Button>
    {last ? <K.Button onClick={() => setConfirm(true)}>{t.exam.submit}</K.Button> : <K.Button iconRight="arrowRight" onClick={() => goTo(exam.index + 1)}>{t.exam.next}</K.Button>}
  </div>;
  const open = 33 - answeredN;
  return <FocusShell t={t} {...ctx} head={head} bottom={bottom} side={grid}>
    <div className="a-qmeta"><span className="a-muted">{t.practice.number(q.part === 'land' ? q.landIndex : q.number)}</span></div>
    <h1 id="page-title" tabIndex="-1" className="a-qpos">{t.practice.position(exam.index + 1, 33)}</h1>
    <p id="eq-text" className="question a-qtext" lang="de">{q.text}</p>
    {q.image ? <QImage q={q} t={t} /> : null}
    <K.AnswerGroup labelledBy="eq-text" value={exam.answers[id] ?? null} onChange={(v) => setExam({ ...exam, answers: { ...exam.answers, [id]: v } })} contentLang="de">
      {q.options.map((o, i) => <K.AnswerOption key={i} value={i} letter={LETTERS[i]}>{o}</K.AnswerOption>)}
    </K.AnswerGroup>
    <Dialog open={sheet} sheet title={t.exam.gridTitle} onClose={() => setSheet(false)}>{grid}</Dialog>
    <Dialog open={confirm} title={t.submitDialog.title} onClose={() => setConfirm(false)}
      actions={<><K.Button onClick={() => { setConfirm(false); submitExam(false); }}>{t.submitDialog.confirm}</K.Button><K.Button variant="secondary" data-autofocus onClick={() => setConfirm(false)}>{t.submitDialog.cancel}</K.Button></>}>
      <p>{open ? t.submitDialog.open(open) : t.submitDialog.allDone}</p>
    </Dialog>
  </FocusShell>;
}
function ExamGrid({ t, exam, goTo, onSubmit }) {
  return <K.QuestionNavigator answered={exam.ids.map((id) => exam.answers[id] !== undefined)} current={exam.index} onSelect={goTo}>
    <K.Button fullWidth onClick={onSubmit}>{t.exam.submit}</K.Button>
    <details className="a-proto"><summary>{t.proto.section}</summary><div className="a-btnrow">
      <K.Button variant="ghost" onClick={() => window.__proto.warp(302000)}>{t.proto.warp5}</K.Button>
      <K.Button variant="ghost" onClick={() => window.__proto.warp(4000)}>{t.proto.warp0}</K.Button></div></details>
  </K.QuestionNavigator>;
}

/* ---------- S9 result (FR-45, FR-48, FR-49) ---------- */
function ExamResult({ t, result, lang }) {
  const rr = result; const lid = rr.correct >= 15, ein = rr.correct >= 17;
  const Pass = ({ name, rule, ok }) => <li className={'a-pass ' + (ok ? 'is-ok' : 'is-no')}>
    <span className="a-pass-icon" aria-hidden="true"><K.Icon name={ok ? 'check' : 'x'} strokeWidth={3} /></span>
    <span className="a-pass-text"><strong>{name}</strong><span className="a-pass-word">{ok ? t.result.passed : t.result.failed}</span><span className="a-muted">{rule}</span></span></li>;
  return <>
    <h1 id="page-title" tabIndex="-1" className="heading-1 a-pagehead">{t.result.title}</h1>
    {rr.timedOut ? <K.Feedback tone="warning" live={false} title={null} className="a-banner">{t.result.timedOut}</K.Feedback> : null}
    <K.Card size="lg" className="a-score">
      <div className="a-score-top"><span className="stat a-score-n">{t.result.score(rr.correct)}</span><span className="a-score-label">{t.result.scoreLabel}</span>
        <K.Badge tone={rr.timed ? 'neutral' : 'info'} icon="clock">{rr.timed ? t.result.timed : t.result.untimed}</K.Badge></div>
      <ul className="a-list-reset a-passes"><Pass name={t.result.lid} rule={t.result.lidRule} ok={lid} /><Pass name={t.result.ein} rule={t.result.einRule} ok={ein} /></ul>
      <p className="a-hint">{t.result.progressNote}</p>
      <div className="a-btnrow"><K.Button href="#exam" iconLeft="refresh">{t.result.again}</K.Button><K.Button variant="secondary" href="#start">{t.result.home}</K.Button></div>
    </K.Card>
    <h2 className="heading-2 a-mt-l">{t.result.reviewTitle}</h2>
    <ol className="a-review a-list-reset">{rr.rows.map(({ q, a, ok, n }) => <li key={q.id} className={'a-review-item ' + (a === undefined ? 'is-open' : ok ? 'is-ok' : 'is-no')}>
      <div className="a-review-head"><span className="a-review-n">{t.practice.position(n, 33)}</span><span className="a-muted">{t.practice.number(q.part === 'land' ? q.landIndex : q.number)}</span>
        <span className="a-review-state"><span aria-hidden="true">{a === undefined ? <K.Icon name="minus" strokeWidth={3} /> : <K.Icon name={ok ? 'check' : 'x'} strokeWidth={3} />}</span>{a === undefined ? t.result.notAnswered : ok ? t.status.correct : t.status.wrong}</span></div>
      <p className="a-review-q" lang="de">{q.text}</p>
      <dl className="a-review-dl">
        <div><dt>{t.result.yours}</dt><dd>{a === undefined ? <em>{t.result.notAnswered}</em> : <span lang="de">{LETTERS[a]}: {q.options[a]}</span>}</dd></div>
        {!ok ? <div><dt>{t.result.correct}</dt><dd lang="de">{LETTERS[q.correct]}: {q.options[q.correct]}</dd></div> : null}
      </dl>
    </li>)}</ol>
  </>;
}

/* ---------- S10 progress (FR-54, FR-55, FR-35) ---------- */
function Progress({ t, lang, relevant, byTopic, countOf, mistakes, startPractice, land }) {
  const all = countOf(relevant);
  return <>
    <h1 id="page-title" tabIndex="-1" className="heading-1 a-pagehead">{t.progress.title}</h1>
    <p className="a-lead">{t.progress.lead(relevant.length)}</p>
    {all.o === relevant.length ? <K.Card variant="sunken" title={t.progress.empty}><div className="a-cardbody"><K.Button onClick={() => startPractice('all')}>{t.progress.emptyCta}</K.Button></div></K.Card> : null}
    <K.Card title={t.progress.overall} className="a-mt"><div className="a-cardbody"><StatusBreakdown counts={all} total={relevant.length} t={t} locale={lang} />
      <div className="a-mistakes-row"><span>{t.progress.mistakes(mistakes.length)}</span>{mistakes.length ? <K.Button variant="secondary" iconLeft="refresh" onClick={() => startPractice('mistakes')}>{t.progress.mistakesStart}</K.Button> : null}</div></div></K.Card>
    <h2 className="heading-2 a-mt-l">{t.progress.byTopic}</h2>
    <ul className="a-grid a-list-reset">{TOPICS.map((k) => <li key={k}><K.Card eyebrow={<K.Badge tone={TONE[k]}>{t.common.questions(byTopic[k].length)}</K.Badge>} title={k === 'land' ? `${t.topics.land}: ${landName(land)}` : t.topics[k]}>
      <StatusBreakdown counts={countOf(byTopic[k])} total={byTopic[k].length} t={t} compact locale={lang} /></K.Card></li>)}</ul>
  </>;
}

/* ---------- S11 settings (FR-12, FR-14, FR-56, FR-60, FR-61) ---------- */
function Settings({ t, lang, setPrefs, land, flash, setFlash, available }) {
  const [del, setDel] = useState(false);
  useEffect(() => () => setFlash(null), []);
  return <>
    <h1 id="page-title" tabIndex="-1" className="heading-1 a-pagehead">{t.settings.title}</h1>
    {flash ? <K.Feedback tone="success" className="a-banner">{flash}</K.Feedback> : null}
    <section className="a-section"><RadioList legend={t.settings.lang} name="lang-s" inline value={lang} onChange={(v) => setPrefs({ lang: v })} options={LANGS.map((l) => ({ value: l.code, label: l.name, lang: l.code }))} /><p className="a-hint">{t.lang.note}</p></section>
    <section className="a-section" aria-labelledby="s-land"><h2 id="s-land" className="a-legend">{t.settings.land}</h2>
      <div className="a-setting-row"><span className="a-setting-value"><K.Icon name="mapPin" />{landName(land)}</span><K.Button variant="secondary" href="#prefs-land">{t.settings.landChange}</K.Button></div></section>
    <section className="a-section" aria-labelledby="s-data"><h2 id="s-data" className="a-legend">{t.settings.data}</h2>
      <p>{t.settings.dataNote}</p><K.Button variant="danger" onClick={() => setDel(true)}>{t.settings.deleteAll}</K.Button></section>
    <section className="a-section"><a className="a-rowlink" href="#about"><span>{t.settings.about}</span><K.Icon name="chevronRight" /></a></section>
    <ProtoControls t={t} available={available} />
    <Dialog open={del} title={t.deleteDialog.title} onClose={() => setDel(false)}
      actions={<><K.Button variant="danger" onClick={() => { store.wipe(); window.__proto.setData(store.empty()); setDel(false); location.hash = 'welcome'; }}>{t.deleteDialog.confirm}</K.Button><K.Button variant="secondary" data-autofocus onClick={() => setDel(false)}>{t.deleteDialog.cancel}</K.Button></>}>
      <p>{t.deleteDialog.body}</p>
    </Dialog>
  </>;
}
function ProtoControls({ t, available }) {
  const fill = () => window.__proto.setData((d) => { const s = { ...d.status }; DATA.general.forEach((q, i) => { if (i < 128) s[q.id] = i % 7 === 3 || i % 11 === 5 ? 'w' : 'c'; }); DATA.land[d.prefs.land].slice(0, 4).forEach((q, i) => (s[q.id] = i === 2 ? 'w' : 'c')); return { ...d, status: s }; });
  return <details className="a-proto a-section"><summary>{t.proto.section}</summary><p className="a-hint">{t.proto.note}</p><div className="a-btnrow">
    <K.Button variant="secondary" onClick={fill}>{t.proto.fill}</K.Button>
    <K.Button variant="secondary" onClick={() => window.__proto.setData((d) => ({ ...d, status: {} }))}>{t.proto.clear}</K.Button>
    <K.Button variant="secondary" onClick={() => { store.setProtoFlag('blockStorage', available); location.reload(); }}>{available ? t.proto.storage : t.proto.storageOn}</K.Button>
    <K.Button variant="secondary" onClick={() => { store.corrupt(); location.reload(); }}>{t.proto.corrupt}</K.Button>
    <K.Button variant="secondary" onClick={() => { store.setProtoFlag('missing', true); location.reload(); }}>{t.proto.missing}</K.Button>
  </div></details>;
}
function LandChange({ t, land, setPrefs, setFlash }) {
  const [sel, setSel] = useState(land);
  return <section className="a-narrow">
    <h1 id="page-title" tabIndex="-1" className="heading-1 a-pagehead">{t.landScreen.title}</h1>
    <K.Feedback tone="info" live={false} className="a-banner">{t.settings.landNote}</K.Feedback>
    <RadioList legend={t.landScreen.lead} name="land-s" columns value={sel} onChange={setSel} options={LANDS.map((l) => ({ value: l.code, label: l.name }))} />
    <div className="a-btnrow a-mt"><K.Button onClick={() => { if (sel !== land) { setPrefs({ land: sel }); setFlash(t.settings.landSaved(landName(sel))); } go('prefs'); }}>{t.landScreen.save}</K.Button><K.Button variant="secondary" href="#prefs">{t.common.cancel}</K.Button></div>
  </section>;
}

/* ---------- S12 about (FR-6, FR-7, FR-66) ---------- */
function About({ t, standalone }) {
  const body = <section className="a-narrow">
    <h1 id="page-title" tabIndex="-1" className="heading-1 a-pagehead">{t.about.title}</h1>
    <K.Feedback tone="info" live={false} className="a-banner">{t.about.p1}</K.Feedback>
    <dl className="a-about">
      <div><dt>{t.about.catalogue}</dt><dd>{t.about.catalogueText}</dd></div>
      <div><dt>{t.about.answers}</dt><dd>{t.about.answersText}</dd></div>
      <div><dt>{t.about.topics}</dt><dd>{t.about.topicsText}</dd></div>
    </dl>
    <h2 className="a-legend a-mt">{t.about.links}</h2>
    <ul className="a-list-reset a-extlinks">
      <li><a href="https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile" target="_blank" rel="noopener noreferrer" lang="de">{t.about.pdf}<K.Icon name="externalLink" /></a></li>
      <li><a href="https://oet.bamf.de/ords/oetut/f?p=534:1" target="_blank" rel="noopener noreferrer" lang="de">{t.about.otc}<K.Icon name="externalLink" /></a></li>
    </ul>
    <p className="a-hint a-mt">{t.about.proto}</p>
    {standalone ? <K.Button variant="secondary" href="#welcome">{t.common.back}</K.Button> : null}
  </section>;
  return standalone ? <main id="main" className="a-center"><div className="a-center-card is-wide">{body}</div></main> : body;
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

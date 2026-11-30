// Synthetic dataset with the same structure as the generated dataset (FR-88): 300 general questions
// (3 topics), 16 × 10 Bundesland questions, 4 options each, one correct answer, image questions with
// text alternatives. No BAMF or third-party text: every question is invented for the prototype.

export const LANDS = [
  ['bw', 'Baden-Württemberg'], ['by', 'Bayern'], ['be', 'Berlin'], ['bb', 'Brandenburg'], ['hb', 'Bremen'], ['hh', 'Hamburg'],
  ['he', 'Hessen'], ['mv', 'Mecklenburg-Vorpommern'], ['ni', 'Niedersachsen'], ['nw', 'Nordrhein-Westfalen'], ['rp', 'Rheinland-Pfalz'],
  ['sl', 'Saarland'], ['sn', 'Sachsen'], ['st', 'Sachsen-Anhalt'], ['sh', 'Schleswig-Holstein'], ['th', 'Thüringen'],
].map(([code, name]) => ({ code, name }));
export const landName = (code) => (LANDS.find((l) => l.code === code) || {}).name || '';

// Deterministic PRNG so the prototype shows the same content every time.
function mulberry(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const T = {
  demokratie: [
    ['In der fiktiven Gemeinde Lindenau wird ein neuer Gemeinderat gewählt. Wer darf dort in diesem Beispiel wählen?', ['nur Personen mit eigenem Haus', 'alle wahlberechtigten Einwohnerinnen und Einwohner', 'nur Mitglieder einer Partei', 'nur der Bürgermeister']],
    ['Was bedeutet „geheime Wahl“ in diesem Beispiel?', ['Niemand darf sehen, wen ich wähle.', 'Die Wahl findet nachts statt.', 'Nur Fachleute kennen den Wahltermin.', 'Die Ergebnisse werden nie veröffentlicht.']],
    ['Eine Bürgerinitiative sammelt Unterschriften für einen neuen Radweg. Was ist das in diesem Beispiel?', ['eine Form der politischen Beteiligung', 'eine Straftat', 'eine Aufgabe der Polizei', 'eine Pflicht für alle Einwohner']],
    ['Was gehört in diesem Beispiel zur Meinungsfreiheit?', ['andere Menschen beleidigen dürfen', 'die eigene Meinung öffentlich sagen dürfen', 'Zeitungen verbieten dürfen', 'nur der Regierung zustimmen dürfen']],
    ['Die fiktive Stadtverwaltung von Lindenau will einen Park verkaufen. Wer kontrolliert diese Entscheidung in diesem Beispiel?', ['der gewählte Stadtrat', 'ein privater Verein', 'die Parkbesucher allein', 'niemand']],
    ['Was ist in diesem Beispiel die Aufgabe eines unabhängigen Gerichts?', ['Gesetze im Fernsehen erklären', 'Streitfälle nach geltendem Recht entscheiden', 'Steuern einsammeln', 'Wahlplakate gestalten']],
    ['Was beschreibt in diesem Beispiel die Gewaltenteilung am besten?', ['Eine Person entscheidet über alles.', 'Gesetzgebung, Regierung und Rechtsprechung sind getrennt.', 'Nur das Militär hat Macht.', 'Die Polizei schreibt die Gesetze.']],
    ['Wie lange dauert in diesem Beispiel die Wahlperiode des fiktiven Landtags von Nordheim?', ['ein Jahr', 'fünf Jahre', 'zwanzig Jahre', 'bis zur nächsten Fußballweltmeisterschaft']],
    ['Was ist in diesem Beispiel eine Versammlungsfreiheit?', ['Menschen dürfen sich friedlich versammeln.', 'Menschen müssen jeden Sonntag zusammenkommen.', 'Nur Parteien dürfen sich treffen.', 'Versammlungen sind überall verboten.']],
    ['Was ist in diesem Beispiel ein Gesetzgebungsverfahren?', ['der Weg, auf dem ein Gesetz beschlossen wird', 'ein Sportwettbewerb', 'die Wahl einer Schulsprecherin', 'ein Antrag auf einen Reisepass']],
  ],
  geschichte: [
    ['In der fiktiven Chronik von Lindenau wurde 1952 ein Rathaus gebaut. Was zeigt diese Jahreszahl in diesem Beispiel?', ['das Baujahr des Rathauses', 'das Gründungsjahr der Stadt', 'die Zahl der Einwohner', 'eine Hausnummer']],
    ['Warum erinnern Gedenkstätten in diesem Beispiel an vergangenes Unrecht?', ['damit sich Unrecht nicht wiederholt', 'damit Touristen Eintritt zahlen', 'weil es Pflicht für Schulen ist', 'damit die Geschichte vergessen wird']],
    ['Was bedeutete die Wiedervereinigung im fiktiven Land Nordheim in diesem Beispiel?', ['Zwei getrennte Landesteile wurden wieder ein Land.', 'Zwei Fußballvereine haben fusioniert.', 'Eine Partei hat sich gegründet.', 'Eine Mauer wurde gebaut.']],
    ['Ein fiktives Museum zeigt die Geschichte der Arbeiterbewegung. Worum geht es dort in diesem Beispiel?', ['um den Einsatz für faire Arbeitsbedingungen', 'um die Geschichte des Fußballs', 'um moderne Kunst', 'um Pflanzen und Tiere']],
    ['Was ist in diesem Beispiel eine Diktatur?', ['eine Herrschaft ohne freie Wahlen', 'ein besonders langes Diktat in der Schule', 'eine demokratische Regierung', 'ein Verein mit vielen Mitgliedern']],
    ['Welche Lehre zieht die fiktive Stadt Lindenau in diesem Beispiel aus ihrer Geschichte?', ['Menschenwürde und Freiheit müssen geschützt werden.', 'Alte Gebäude sollen abgerissen werden.', 'Feiertage sollen abgeschafft werden.', 'Geschichte ist nicht wichtig.']],
    ['Was erinnert in diesem Beispiel an die friedliche Revolution in Nordheim?', ['ein Gedenktag mit Ausstellungen', 'eine neue Autobahn', 'ein Werbeplakat', 'eine Sportveranstaltung']],
    ['Was bedeutet in diesem Beispiel „Verantwortung für die Geschichte“?', ['sich an Unrecht erinnern und daraus lernen', 'alte Bücher verbrennen', 'nur über Erfolge sprechen', 'die Vergangenheit verschweigen']],
  ],
  gesellschaft: [
    ['Eine Familie zieht in die fiktive Stadt Lindenau. Wo meldet sie in diesem Beispiel ihren neuen Wohnsitz an?', ['beim Bürgeramt', 'beim Sportverein', 'in der Bäckerei', 'bei der Bank']],
    ['Was ist in diesem Beispiel ein Ehrenamt?', ['eine freiwillige Tätigkeit ohne Bezahlung', 'ein besonders gut bezahlter Beruf', 'eine Pflicht für alle Rentner', 'ein Amt im Gericht']],
    ['Zwei Nachbarn streiten über laute Musik. Was ist in diesem Beispiel ein guter erster Schritt?', ['miteinander sprechen', 'die Tür eintreten', 'sofort umziehen', 'die Musik noch lauter machen']],
    ['Was bedeutet Gleichberechtigung von Frau und Mann in diesem Beispiel?', ['Frauen und Männer haben die gleichen Rechte.', 'Männer entscheiden allein.', 'Frauen dürfen nicht arbeiten.', 'Nur Verheiratete haben Rechte.']],
    ['Wer zahlt in diesem Beispiel in die fiktive Krankenkasse von Nordheim ein?', ['Beschäftigte und Arbeitgeber gemeinsam', 'nur Ärztinnen und Ärzte', 'nur Kinder', 'niemand']],
    ['Was ist in diesem Beispiel ein Mietvertrag?', ['eine Vereinbarung zwischen Mieter und Vermieter', 'eine Rechnung für Lebensmittel', 'ein Ausweis für die Bibliothek', 'eine Einladung zur Hochzeit']],
    ['Wo bekommen Eltern in diesem Beispiel Beratung zur Kinderbetreuung?', ['beim Jugendamt der Stadt', 'im Fitnessstudio', 'beim Autohändler', 'an der Tankstelle']],
    ['Was gehört in diesem Beispiel zur Religionsfreiheit?', ['Jeder darf seinen Glauben frei wählen oder keinen haben.', 'Alle müssen derselben Religion angehören.', 'Religion ist verboten.', 'Nur am Wochenende darf man glauben.']],
    ['Was ist in diesem Beispiel die Schulpflicht?', ['Kinder müssen für eine bestimmte Zeit zur Schule gehen.', 'Eltern müssen täglich in die Schule.', 'Schulen müssen jeden Tag geöffnet sein.', 'Nur Jungen gehen zur Schule.']],
  ],
};
// Correct option index per demokratie template (before shuffling); other topics list the correct option first.
const DEMO_CORRECT = [1, 0, 0, 1, 0, 1, 1, 1, 0, 0];
const LAND_T = [
  ['Wie heißt in diesem Beispiel das Parlament des Bundeslandes {L}?', ['Landtag', 'Stadtrat', 'Elternbeirat', 'Vereinsvorstand'], 0],
  ['Wer wählt in diesem Beispiel die Regierungschefin oder den Regierungschef von {L}?', ['das Landesparlament', 'die Bundespolizei', 'ein Sportverband', 'die Handelskammer'], 0],
  ['Welche Aufgabe hat in diesem Beispiel ein Bundesland wie {L}?', ['Schulen und Polizei organisieren', 'eigene Währung drucken', 'Krieg erklären', 'Reisepässe für andere Länder ausstellen'], 0],
  ['Wo findet man in diesem Beispiel die Verfassung des Bundeslandes {L}?', ['in der Landesverfassung', 'im Kochbuch', 'im Fahrplan', 'in der Zeitung von gestern'], 0],
  ['Wie heißt in diesem Beispiel ein Mitglied des Landesparlaments von {L}?', ['Abgeordnete oder Abgeordneter', 'Schiedsrichter', 'Kapitänin', 'Bürgermeisterkandidat'], 0],
  ['Wie oft wird in diesem Beispiel das Landesparlament von {L} gewählt?', ['alle 5 Jahre', 'jeden Monat', 'nie', 'alle 50 Jahre'], 0],
  ['Welche fiktive Partnerregion hat {L} in diesem Beispiel?', ['Region Ostmark-Süd', 'Region Hafenland', 'Region Waldgau', 'Region Seenplatte'], 1],
  ['Was regelt in diesem Beispiel ein Landesgesetz von {L}?', ['zum Beispiel Schulferien im Land', 'die Weltmeisterschaft', 'die Mondlandung', 'das Wetter'], 0],
  ['Wo kann man in diesem Beispiel in {L} einen Antrag auf Wohngeld stellen?', ['bei der zuständigen Behörde vor Ort', 'im Supermarkt', 'beim Friseur', 'im Kino'], 0],
];

// Synthetic images: abstract emblems, never real coats of arms or BAMF images (BC-5, FR-4 stays local-only).
const SHAPES = [
  ['circle', 'einen Kreis'], ['triangle', 'ein Dreieck'], ['square', 'ein Quadrat'], ['star', 'einen Stern'],
  ['waves', 'drei Wellenlinien'], ['tower', 'einen Turm'], ['tree', 'einen Baum'], ['key', 'einen Schlüssel'],
];
function emblem(shape, x, y) {
  const s = { circle: `<circle cx='${x + 40}' cy='${y + 46}' r='18'/>`, triangle: `<path d='M${x + 40} ${y + 26}l20 36h-40z'/>`, square: `<rect x='${x + 22}' y='${y + 28}' width='36' height='36' rx='3'/>`,
    star: `<path d='M${x + 40} ${y + 24}l6 14 15 1-12 10 4 15-13-8-13 8 4-15-12-10 15-1z'/>`, waves: `<path d='M${x + 20} ${y + 36}q10-8 20 0t20 0M${x + 20} ${y + 48}q10-8 20 0t20 0M${x + 20} ${y + 60}q10-8 20 0t20 0' fill='none' stroke='#1B2A4A' stroke-width='4'/>`,
    tower: `<path d='M${x + 28} ${y + 66}v-30h4v-6h6v6h4v-6h6v6h4v30z'/>`, tree: `<path d='M${x + 40} ${y + 24}l18 26h-12l10 14h-32l10-14h-12z'/><rect x='${x + 37}' y='${y + 64}' width='6' height='6'/>`, key: `<circle cx='${x + 30}' cy='${y + 46}' r='9' fill='none' stroke='#1B2A4A' stroke-width='5'/><path d='M${x + 38} ${y + 44}h24v6h-5v6h-5v-6h-14z'/>` }[shape];
  return `<path d='M${x + 12} ${y + 14}h56v40c0 16-12 26-28 32c-16-6-28-16-28-32z' fill='#F3EFE6' stroke='#1B2A4A' stroke-width='2.5'/><g fill='#1B2A4A'>${s}</g>`;
}
function imageFor(rand) {
  const pick = [...SHAPES].sort(() => rand() - 0.5).slice(0, 4);
  const panels = pick.map(([sh], i) => `<g>${emblem(sh, 10 + i * 100, 8)}<text x='${50 + i * 100}' y='122' text-anchor='middle' font-family='sans-serif' font-size='14' fill='#1B2A4A'>Bild ${i + 1}</text></g>`).join('');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 410 134'><rect width='410' height='134' fill='#fff'/>${panels}</svg>`;
  const alt = `Vier Beispielwappen nebeneinander. ${pick.map(([, d], i) => `Bild ${i + 1} zeigt ${d}`).join(', ')}.`;
  return { src: 'data:image/svg+xml;utf8,' + encodeURIComponent(svg), alt, shapes: pick.map(([, d]) => d) };
}

function shuffleOptions(opts, correct, rand) {
  const order = [0, 1, 2, 3].sort(() => rand() - 0.5);
  return { options: order.map((i) => opts[i]), correct: order.indexOf(correct) };
}

export function buildDataset() {
  const rand = mulberry(20251130);
  const general = [];
  const plan = []; // topic per catalogue number: demokratie 138, geschichte 74, gesellschaft 88 (synthetic split)
  for (let i = 0; i < 138; i++) plan.push('demokratie'); for (let i = 0; i < 74; i++) plan.push('geschichte'); for (let i = 0; i < 88; i++) plan.push('gesellschaft');
  plan.sort(() => rand() - 0.5);
  const used = { demokratie: 0, geschichte: 0, gesellschaft: 0 };
  const imageAt = new Set([21, 55, 130, 187, 209]);
  for (let n = 1; n <= 300; n++) {
    const topic = plan[n - 1];
    let q;
    if (imageAt.has(n)) {
      const img = imageFor(rand);
      const target = Math.floor(rand() * 4);
      q = { text: `Welches Bild zeigt in diesem Beispiel ${img.shapes[target]} im Wappen der fiktiven Stadt Lindenau?`, options: ['Bild 1', 'Bild 2', 'Bild 3', 'Bild 4'], correct: target, image: img };
    } else {
      const list = T[topic]; const k = used[topic]++ % list.length; const [text, opts] = list[k];
      const c = topic === 'demokratie' ? DEMO_CORRECT[k] : 0;
      q = { text, ...shuffleOptions(opts, c, rand) };
    }
    general.push({ id: `g${n}`, number: n, part: 'general', topic, ...q });
  }
  const land = {};
  for (const L of LANDS) {
    const lr = mulberry(L.code.charCodeAt(0) * 97 + L.code.charCodeAt(1));
    const arr = [];
    for (let i = 0; i < 10; i++) {
      const number = 301 + LANDS.indexOf(L) * 10 + i;
      let q;
      if (i === 7) {
        const img = imageFor(lr); const target = Math.floor(lr() * 4);
        q = { text: `Welches Bild zeigt in diesem Beispiel ${img.shapes[target]} im fiktiven Wappen von ${L.name}?`, options: ['Bild 1', 'Bild 2', 'Bild 3', 'Bild 4'], correct: target, image: img };
      } else {
        const [text, opts, c] = LAND_T[i > 7 ? i - 1 : i];
        q = { text: text.replace('{L}', L.name), ...shuffleOptions(opts, c, lr) };
      }
      arr.push({ id: `${L.code}${i + 1}`, number, part: 'land', land: L.code, landIndex: i + 1, topic: 'land', ...q });
    }
    land[L.code] = arr;
  }
  return { general, land, version: 'Stand 07.05.2025 (synthetisch)' };
}

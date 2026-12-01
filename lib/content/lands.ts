// The 16 Länder in catalogue order (Teil II of the BAMF catalogue, alphabetical by German name),
// with their ISO 3166-2 subdivision codes. The codes form the Land question IDs (`BY-03`).
// The German names stay German in every app language (FR-8, NFR-27).

export interface Land {
  code: string;
  name: string;
}

export const LANDS: readonly Land[] = [
  { code: "BW", name: "Baden-Württemberg" },
  { code: "BY", name: "Bayern" },
  { code: "BE", name: "Berlin" },
  { code: "BB", name: "Brandenburg" },
  { code: "HB", name: "Bremen" },
  { code: "HH", name: "Hamburg" },
  { code: "HE", name: "Hessen" },
  { code: "MV", name: "Mecklenburg-Vorpommern" },
  { code: "NI", name: "Niedersachsen" },
  { code: "NW", name: "Nordrhein-Westfalen" },
  { code: "RP", name: "Rheinland-Pfalz" },
  { code: "SL", name: "Saarland" },
  { code: "SN", name: "Sachsen" },
  { code: "ST", name: "Sachsen-Anhalt" },
  { code: "SH", name: "Schleswig-Holstein" },
  { code: "TH", name: "Thüringen" },
];

export const LAND_CODES: readonly string[] = LANDS.map((l) => l.code);
export const LAND_NAMES: readonly string[] = LANDS.map((l) => l.name);

export const GENERAL_COUNT = 300;
export const QUESTIONS_PER_LAND = 10;

const pad = (n: number, width: number) => String(n).padStart(width, "0");

/** `G-001` … `G-300`. */
export function generalId(number: number): string {
  return `G-${pad(number, 3)}`;
}

/** `BY-01` … `BY-10`. */
export function landQuestionId(code: string, number: number): string {
  return `${code}-${pad(number, 2)}`;
}

/** Every question ID of a complete dataset, in catalogue order (460). */
export function allQuestionIds(): string[] {
  const ids: string[] = [];
  for (let n = 1; n <= GENERAL_COUNT; n++) ids.push(generalId(n));
  for (const land of LANDS) for (let n = 1; n <= QUESTIONS_PER_LAND; n++) ids.push(landQuestionId(land.code, n));
  return ids;
}

/** The Land of a Land question ID (`BY-03` → Bayern), or undefined for a general or unknown ID. */
export function landOfId(id: string): Land | undefined {
  const code = /^([A-Z]{2})-\d{2}$/.exec(id)?.[1];
  return code ? LANDS.find((l) => l.code === code) : undefined;
}

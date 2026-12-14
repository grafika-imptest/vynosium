import type { PathKey } from "@/config/paths";

/**
 * The five test questions — brief kap. 5. Wording in quotes in the brief
 * is used verbatim.
 */

export type GoalValue = PathKey | "unsure";
export type HorizonValue = "lt1" | "y1_3" | "y3_5" | "y5_10" | "gt10" | "unsure";
export type FinancingValue = "own" | "mortgage" | "max" | "explain";
export type TimingValue = "m3" | "y1" | "later" | "exploring";

export type ChoiceOption<T extends string> = {
  value: T;
  label: string;
  /** Second line on the tile, where it helps the visitor choose. */
  hint?: string;
  /** Marks the "Zatím nevím" style option so it can be styled and handled consistently. */
  isDontKnow?: boolean;
};

export const QUESTION_COUNT = 5;

export const GOAL_OPTIONS: ChoiceOption<GoalValue>[] = [
  { value: "income", label: "Příjem z nájmu", hint: "Byt pronajímáte a chcete měsíční příjem." },
  { value: "capital", label: "Zhodnocení peněz v čase", hint: "Peníze mají pracovat, příjem teď neřešíte." },
  { value: "flip", label: "Zisk z rekonstrukce a prodeje", hint: "Koupit, zrekonstruovat, prodat." },
  { value: "wealth", label: "Postupně víc nemovitostí", hint: "Budovat portfolio v čase." },
  { value: "unsure", label: "Zatím nevím", hint: "Ukážeme vám, co dává smysl podle ostatních odpovědí.", isDontKnow: true },
];

/** kap. 5 — quick amounts next to the free field. */
export const CAPITAL_PRESETS = [500_000, 900_000, 1_500_000];
export const CAPITAL_MIN = 100_000;
export const CAPITAL_MAX = 50_000_000;
export const CAPITAL_STEP = 10_000;

export const HORIZON_OPTIONS: ChoiceOption<HorizonValue>[] = [
  { value: "lt1", label: "Do 1 roku" },
  { value: "y1_3", label: "Za 1–3 roky" },
  { value: "y3_5", label: "Za 3–5 let" },
  { value: "y5_10", label: "Za 5–10 let" },
  { value: "gt10", label: "Nejdříve za 10 let" },
  { value: "unsure", label: "Zatím nevím", isDontKnow: true },
];

export const FINANCING_OPTIONS: ChoiceOption<FinancingValue>[] = [
  { value: "own", label: "Jen vlastními penězi" },
  { value: "mortgage", label: "Vlastními penězi a hypotékou" },
  { value: "max", label: "Chci využít co nejvyšší financování, i do 100 %" },
  { value: "explain", label: "Potřebuji nejdříve vysvětlit možnosti" },
];

export const TIMING_OPTIONS: ChoiceOption<TimingValue>[] = [
  { value: "m3", label: "Do 3 měsíců" },
  { value: "y1", label: "Během roku" },
  { value: "later", label: "Za víc než rok" },
  { value: "exploring", label: "Zatím jen zjišťuji" },
];

export const QUESTION_COPY = {
  goal: {
    title: "Co vám má byt přinést?",
  },
  capital: {
    title: "Kolik vlastních peněz chcete vložit?",
    hint: "Jen peníze určené k investici. Rezervu na nečekané výdaje si nechte stranou.",
    fieldLabel: "Částka v Kč",
    otherLabel: "Jiná částka",
  },
  horizon: {
    title: "Kdy můžete tyto peníze nejdříve potřebovat?",
  },
  financing: {
    title: "Jak chcete nákup financovat?",
  },
  timing: {
    title: "Kdy byste chtěli investovat?",
    hint: "Podle toho vám ukážeme dostupné byty, nebo jen modelový příklad.",
  },
} as const;

export const TEST_UI_COPY = {
  progress: (current: number, total: number) => `Otázka ${current} z ${total}`,
  back: "Zpět",
  next: "Pokračovat",
  finish: "Zobrazit výsledek",
  freeResult: "Výsledek uvidíte hned, bez registrace.",
} as const;

/**
 * kap. 5 says no answer other than "Zatím nevím" is preselected, which
 * reads as if "Zatím nevím" should start selected. That would also mean a
 * visitor who taps straight through silently answers "don't know" five
 * times, so it is a switch rather than a hard-coded decision: off by
 * default (nothing preselected, every option equally prominent, which is
 * what kap. 4 asks for), on if Výnosium wants the literal reading.
 */
export const PRESELECT_DONT_KNOW = false;

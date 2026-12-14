/**
 * Before/after realisations — brief kap. 5.
 *
 * The photographs are real and come from the previous proposal. The short
 * budget the brief asks for next to each pair is NOT known, so `budget`
 * is null and the component omits that line instead of inventing figures.
 */

export type BeforeAfterPair = {
  key: string;
  before: string;
  after: string;
  caption: string;
  /** e.g. "Nákup 4,1 mil. · rekonstrukce 980 tis. · prodej 6,35 mil." */
  budget: string | null;
};

export const BEFORE_AFTER: BeforeAfterPair[] = [
  {
    key: "karlin",
    before: "/photo/pred-po/karlin-loft-pred.jpg",
    after: "/photo/pred-po/karlin-loft-po.jpg",
    caption: "Činžovní dům po kompletní obnově fasády a společných prostor",
    budget: null,
  },
  {
    key: "zabovresky",
    before: "/photo/pred-po/brno-zabovresky-pronajem-pred.jpg",
    after: "/photo/pred-po/brno-zabovresky-pronajem-po.jpg",
    caption: "Byt připravený k dlouhodobému pronájmu",
    budget: null,
  },
  {
    key: "vinohrady",
    before: "/photo/pred-po/vinohrady-2plus1-pred.jpg",
    after: "/photo/pred-po/vinohrady-2plus1-po.jpg",
    caption: "Dům před rekonstrukcí a po ní",
    budget: null,
  },
];

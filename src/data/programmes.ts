/* The nine programmes, in mountain-chain order (each sits on one summit, see PEAKS).
   Names, levels and "who it's for" text live in src/i18n under programmes.items.<slug>. */
export type PlanKey = 'single' | '8-lessons' | 'exams' | 'business' | 'semester' | 'club';

/** price shown for each way to take a programme; 'ask' shows "Ask us" */
export const PRICE: Record<PlanKey, string> = {
  single: '€25', '8-lessons': '€176', exams: '€209.99', business: '€259.99', semester: '€259.99', club: 'ask',
};

export interface Programme {
  slug: string;
  code: string;
  teachers: string[];
  ways: [PlanKey, string?][]; // [plan, price override]
  hot?: PlanKey;
}

const LANGS_WAYS: [PlanKey, string?][] = [['single'], ['8-lessons'], ['semester']];

export const PROGRAMMES: Programme[] = [
  { slug: 'english', code: 'EN', teachers: ['ET', 'JG', 'KA'], ways: [['single'], ['8-lessons'], ['exams'], ['semester'], ['club']], hot: 'exams' },
  { slug: 'business-english', code: 'BE', teachers: [], ways: [['business'], ['single']], hot: 'business' },
  { slug: 'programming', code: '</>', teachers: [], ways: [['single', '€30'], ['8-lessons']] },
  { slug: 'latvian', code: 'LV', teachers: ['JG'], ways: LANGS_WAYS },
  { slug: 'russian', code: 'RU', teachers: ['SA'], ways: LANGS_WAYS },
  { slug: 'spanish', code: 'ES', teachers: ['TF'], ways: LANGS_WAYS },
  { slug: 'german', code: 'DE', teachers: ['SA'], ways: LANGS_WAYS },
  { slug: 'portuguese', code: 'PT', teachers: ['TF'], ways: LANGS_WAYS },
  { slug: 'mathematics', code: 'π', teachers: [], ways: LANGS_WAYS },
];

/** the order plans are listed in (hidden list the booking form reads plan names from) */
export const PLAN_KEYS: PlanKey[] = ['single', '8-lessons', 'exams', 'business', 'semester', 'club'];

/** nine summits on mountain-chain.webp: x across the chain in widths of one photo, y from the top; one per programme */
export const PEAKS = [
  { x: 0.178, y: 0.0225 }, { x: 0.318, y: 0.2722 }, { x: 0.458, y: 0.5949 }, { x: 0.574, y: 0.608 }, { x: 0.718, y: 0.4939 },
  { x: 0.793, y: 0.3124 }, { x: 0.886, y: 0.1712 }, { x: 0.974, y: 0.174 }, { x: 1.024, y: 0.1431 },
];

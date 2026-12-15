/* Apricus i18n: one catalogue per language (en.json, ru.json, lv.json) with the same keys.
   t('a.b.c') returns a string; tv('a.b') returns any value (lists, objects).
   A missing key or a catalogue whose shape differs from English stops the build: no English may be left on a RU or LV page. */
import en from './en.json';
import ru from './ru.json';
import lv from './lv.json';

export const LANGS = ['en', 'ru', 'lv'] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_LABEL: Record<Lang, string> = { en: 'EN', ru: 'RU', lv: 'LV' };
export const isLang = (s: unknown): s is Lang => LANGS.includes(s as Lang);

const CAT: Record<Lang, unknown> = { en, ru, lv };

// every language must have exactly the keys English has (same lists, same lengths)
function sameShape(a: unknown, b: unknown, path: string, lang: Lang): void {
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) throw new Error(`i18n ${lang}: "${path}" should be a list of ${a.length}`);
    a.forEach((x, i) => sameShape(x, b[i], `${path}[${i}]`, lang));
  } else if (a && typeof a === 'object') {
    if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Error(`i18n ${lang}: "${path}" is missing`);
    for (const k of Object.keys(a)) sameShape((a as any)[k], (b as any)[k], path ? `${path}.${k}` : k, lang);
  } else if (typeof b !== typeof a) {
    throw new Error(`i18n ${lang}: "${path}" is missing`);
  }
}
for (const l of LANGS) sameShape(en, CAT[l], '', l);

function get(lang: Lang, key: string): unknown {
  const v = key.split('.').reduce<any>((o, k) => (o == null ? undefined : o[k]), CAT[lang]);
  if (v === undefined) throw new Error(`i18n ${lang}: no text for "${key}"`);
  return v;
}

export function useT(lang: Lang) {
  const t = (key: string, vars?: Record<string, string | number>): string => {
    const v = get(lang, key);
    if (typeof v !== 'string') throw new Error(`i18n ${lang}: "${key}" is not a string`);
    return vars ? v.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : v;
  };
  const tv = <T = unknown>(key: string): T => get(lang, key) as T;
  return { t, tv, lang };
}

/** Same page in another language: /en/ → /ru/, /en/privacy/ → /ru/privacy/ */
export const localePath = (lang: Lang, path = '') => `/${lang}/${path.replace(/^\/+/, '')}`;

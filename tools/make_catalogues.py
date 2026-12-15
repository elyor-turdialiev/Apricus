"""One-off migration (December 2026): builds src/i18n/ru.json and lv.json from en.json, using the exact-match
translation tables of the old static site (Apricus/website/i18n/*.py, same priority as its translate.py).
After the move to Astro the JSON catalogues are the source of truth; edit them directly, not the old .py files.

Usage: python3 tools/make_catalogues.py <old-i18n-folder>
Prints every English string it could not find a translation for, and exits 1 if there are any."""
import json, os, runpy, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CAT = os.path.join(HERE, '..', 'src', 'i18n')
old = sys.argv[1]

def table(name):
    return runpy.run_path(os.path.join(old, name + '.py'))

home, pages, v2 = table('home'), table('pages'), table('home_v2')
TR = {'ru': {**home['RU'], **pages['RU'], **v2['RU']}, 'lv': {**home['LV'], **pages['LV'], **v2['LV']}}

en = json.load(open(os.path.join(CAT, 'en.json'), encoding='utf-8'))
missing = []
# names, codes and quotes that are meant to read the same in every language
SAME = {'Apricus Online School', 'B2 · IELTS', '„Wer fremde Sprachen nicht kennt, weiß nichts von seiner eigenen.“'}

def look(s, T, lang, path):
    if s == '':
        return ''
    if path.endswith('step_of'):          # was one string per step ("Step 1 of 7"); now one template
        one = T.get('Step 1 of 7')
        if one:
            return one.replace('1', '{n}', 1).replace('7', '{total}', 1)
    if path.startswith('stories.captions') and ('· ' + s) in T:   # captions were translated with their separator
        return T['· ' + s][2:]
    if s in T:
        return T[s]
    if s in SAME:
        return s
    missing.append(f'{lang}: {path}: {s}')
    return s

def walk(v, T, lang, path=''):
    if isinstance(v, dict):
        return {k: walk(x, T, lang, f'{path}.{k}' if path else k) for k, x in v.items()}
    if isinstance(v, list):
        return [walk(x, T, lang, f'{path}[{i}]') for i, x in enumerate(v)]
    return look(v, T, lang, path)

for lang in ('ru', 'lv'):
    out = walk(en, TR[lang], lang)
    with open(os.path.join(CAT, f'{lang}.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
        f.write('\n')

print('\n'.join(missing) if missing else 'OK: every string has a translation')
sys.exit(1 if missing else 0)

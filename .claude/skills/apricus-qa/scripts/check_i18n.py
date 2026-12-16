"""Lists English text left on the Russian and Latvian pages.
Usage: python3 check_i18n.py <site-root>   (the folder that holds en/, ru/, lv/)
Compares every visible text and the alt/aria-label/title/placeholder attributes of each en/ page with the same page in
ru/ and lv/. Text identical to the English is reported, except names, codes, numbers, testimonials and the Latin motto."""
import sys, os, re, glob, html as H

root = sys.argv[1] if len(sys.argv) > 1 else '.'
ALLOW = re.compile(r'^(Apricus|apricus|Ad astra per aspera\.?|English|Русский|Latviešu|WhatsApp.*|Instagram|Facebook|TikTok|Zoom|Google Meet|IELTS|TOEFL|SAT|Python|©.*|„.*|'
                   r'[A-Z]{2,3}|[A-Z][a-z]+(, \d+)?|[A-Z][a-z]+ [A-Z][a-z]+( [A-Z][a-z]+)*(, [A-Z][a-z]+ [A-Z][a-z]+( [A-Z][a-z]+)*)*|'
                   r'.*@.*|(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(/\S*)?|[·\s]*[A-C][12]\+?( · [A-Z]+)*|[\d\s€.,:+–\-/·()%]+)$')
# names, Latin, German quotes, emails, phone numbers, CEFR codes, exam names and the language switch (each
# language named in itself) are the same in every language

def texts(html):
    html = re.sub(r'<script.*?</script>|<style.*?</style>|<blockquote>.*?</blockquote>|<figure class="quote.*?</figure>', '', html, flags=re.S)   # testimonials stay as written
    out = {H.unescape(t.strip()) for t in re.findall(r'>([^<>]+)<', html)}
    out |= {H.unescape(v) for v in re.findall(r'\b(?:alt|aria-label|title|placeholder)="([^"]*)"', html)}
    return {t for t in out if re.search(r'[A-Za-z]{3}', t)}

bad = 0
for en in sorted(glob.glob(os.path.join(root, 'en', '**', '*.html'), recursive=True)):
    rel = os.path.relpath(en, os.path.join(root, 'en'))
    E = texts(open(en, encoding='utf-8').read())
    for lang in ('ru', 'lv'):
        p = os.path.join(root, lang, rel)
        if not os.path.exists(p):
            print(f'MISSING PAGE {lang}/{rel}'); bad += 1; continue
        left = sorted(t for t in E & texts(open(p, encoding='utf-8').read()) if not ALLOW.match(t))
        for t in left:
            print(f'{lang}/{rel}: {t[:110]}'); bad += 1
print('OK: no English left' if not bad else f'{bad} line(s) to translate')
sys.exit(1 if bad else 0)

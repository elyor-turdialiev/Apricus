"""Screenshots every section of the Apricus pages on a laptop and a phone, in EN/RU/LV, and reports console errors
and horizontal overflow.
Usage: python3 shots.py <base> <out-dir>
  <base> is a site root URL (http://localhost:8888) or folder; pages are <base>/en/, <base>/ru/, <base>/lv/.
Sections are the elements matching SECTIONS below; scroll-driven sections get start/middle/end frames."""
import asyncio, os, sys
from playwright.async_api import async_playwright

base, out = sys.argv[1].rstrip('/'), sys.argv[2]
os.makedirs(out, exist_ok=True)
SECTIONS = 'section, footer'
VIEWS = {'laptop': dict(viewport={'width': 1440, 'height': 900}), 'phone': dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)}

def url(lang):
    if base.startswith('http'): return f'{base}/{lang}/'
    return 'file://' + os.path.abspath(os.path.join(base, lang, 'index.html'))

async def main():
    problems = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for vname, opts in VIEWS.items():
            for lang in ('en', 'ru', 'lv'):
                pg = await b.new_page(**opts)
                errs = []
                pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
                pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.on('requestfailed', lambda r: errs.append('missing file: ' + r.url.split('/')[-1]))
                await pg.goto(url(lang)); await pg.wait_for_timeout(1000)
                secs = await pg.evaluate(f"[...document.querySelectorAll('{SECTIONS}')].map((s,i)=>({{i, id:s.id||s.className.split(' ')[0]||'s'+i, top:s.getBoundingClientRect().top+scrollY, h:s.offsetHeight}}))")
                vh = opts['viewport']['height']
                for s in secs:
                    frames = [0, 0.5, 1] if s['h'] > vh * 1.6 else [0]
                    for k, fr in enumerate(frames):
                        y = s['top'] + max(0, s['h'] - vh) * fr - (0 if fr else 40)
                        await pg.evaluate(f'window.scrollTo(0,{y})'); await pg.wait_for_timeout(900)
                        await pg.screenshot(path=os.path.join(out, f'{vname}-{lang}-{s["i"]:02d}-{s["id"]}-{k}.png'))
                over = await pg.evaluate('document.documentElement.scrollWidth > innerWidth')
                if over: problems.append(f'{vname}/{lang}: page is wider than the screen (horizontal scroll)')
                problems += [f'{vname}/{lang}: {e}' for e in dict.fromkeys(errs)]
                await pg.close()
        await b.close()
    print('\n'.join(problems) if problems else 'OK: no console errors, no overflow')
    print(f'screenshots in {out}: look at them')

asyncio.run(main())

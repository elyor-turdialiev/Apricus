---
name: apricus-qa
description: The checks every Apricus change must pass before Elio sees it — screenshots on laptop and phone in EN/RU/LV, no console errors, no English left on RU/LV, no layout overflow, accessibility and speed budgets — with scripts to run them. Use before every preview, deploy or handoff.
---

# Apricus quality checks

Elio reviews previews and approves before anything goes live. He must never be the one to find a broken layout, an English line on the Russian page or a console error.

## Before every preview

1. **Build** cleanly (no warnings you haven't read).
2. **No English left** on RU and LV: `python3 .claude/skills/apricus-qa/scripts/check_i18n.py <site-root>`. The Latin motto and testimonials are allowed.
3. **Screenshots**: `python3 .claude/skills/apricus-qa/scripts/shots.py <url-or-file> <out-dir>` takes laptop (1440×900) and phone (390×844) shots of every section in all three languages and lists console errors and horizontal overflow. Look at the images yourself; don't just read the log.
4. **Scroll effects**: step the scroll through each pinned or animated section and check several frames (start, middle, end).
5. **Accessibility (WCAG 2.1 AA)**:
   - text contrast at least 4.5:1
   - visible keyboard focus
   - tap targets of at least 44×44 px on phones
   - every image has alt text or is marked decorative
   - pop-ups trap focus and close on Esc
   - forms have labels and clear errors
6. **Speed on a mid-range phone**:
   - LCP under 2.5 s, CLS under 0.1
   - images in WebP or AVIF and no larger than about twice their displayed size
   - no font or script blocking the first paint
7. **Platform work, as well**:
   - role checks on the server
   - inputs validated
   - no secrets in client code
   - a user can't see another user's data (test with two accounts)

## Report to Elio

Keep it short:
- the preview link
- what changed
- anything that needs his decision or content

Number any steps he has to do himself and give them one at a time.

## Requirements

`pip install playwright && python3 -m playwright install chromium`

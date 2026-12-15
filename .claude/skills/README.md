# Skills for Claude Code: Apricus

26 skills that Claude Code loads automatically when a task needs them.

## Install (one step)

Unzip so the `.claude` folder lands in the **root of your project**, next to `website/` (or at the root of the GitHub repo). You should end up with `.claude/skills/apricus-brand/SKILL.md` and so on. Claude Code reads `.claude/skills/` on start; restart it if it was already open.

On a Mac the `.claude` folder is hidden in Finder: press Cmd + Shift + . (full stop) to show it.

If you'd rather have Netlify keep its skills up to date for you, install them as a plugin inside Claude Code instead of using the copies here:
```
/plugin marketplace add netlify/context-and-tools
/plugin install netlify-skills@netlify-context-and-tools
```

## What's inside

**Written for Apricus** (the project's own rules):

| Skill | Used when |
|---|---|
| `apricus-brand` | writing or changing any copy, page, screen or visual: facts, prices, logo rules, colours, fonts, voice, funnel order, the "never free" rule |
| `apricus-i18n` | adding or changing any text: EN/RU/LV workflow, glossary of fixed terms, natural-Russian rules |
| `apricus-motion` | any animation or scroll effect: how the existing effects work, reusable patterns, performance rules, bugs already hit |
| `apricus-qa` | before every preview or deploy: checklist, plus `check_i18n.py` (finds English left on RU/LV pages) and `shots.py` (laptop and phone screenshots in all three languages, console errors, missing files, overflow) |
| `apricus-platform` | anything behind the login: roles and permissions, features for students, teachers and admin, data model, Netlify stack, GDPR and children's data, Notion import |

**Design** (Anthropic, Apache 2.0):

| Skill | Used when |
|---|---|
| `frontend-design` | building or reshaping UI with a distinctive, non-template look |
| `design-system` | auditing or extending tokens and components (and writing `CLAUDE.md`) |
| `accessibility-review` | WCAG 2.1 AA audits |
| `design-handoff` | specs for a developer |
| `ux-copy` | buttons, errors, empty states, onboarding text |

**Graphics** (Anthropic, Apache 2.0, from github.com/anthropics/skills, added 15 December 2026):

| Skill | Used when |
|---|---|
| `algorithmic-art` | generative art and motion in code (flow fields, particles, light) |
| `canvas-design` | finished static graphics as PNG or PDF: share images, posters, social posts |
| `webapp-testing` | automated browser checks and screenshots of the local site (needs Playwright) |

**Netlify** (official, MIT): `netlify-identity` (logins and roles), `netlify-database` (Postgres), `netlify-blobs` (homework audio, photos, materials), `netlify-functions`, `netlify-edge-functions`, `netlify-forms`, `netlify-ai-gateway` (the AI speaking coach), `netlify-access-control`, `netlify-config`, `netlify-deploy`, `netlify-image-cdn`, `netlify-caching`, `netlify-frameworks`. `netlify-skills-router.md` is Netlify's own guide to which one applies when.

## The QA scripts need

```
pip install playwright && python3 -m playwright install chromium
```

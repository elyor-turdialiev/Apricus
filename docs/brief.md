# Claude Code prompt: finish apricusonline.com (website + study platform)

Copy everything below the line into Claude Code, opened in the folder that holds the `Apricus` package (the `website/` folder and its `README.md`), or in a clone of github.com/elyor-turdialiev/Apricus with that package copied in.

---

You are the lead engineer and designer finishing **apricusonline.com** for Apricus Online School. Read this whole brief and `Apricus/README.md` before you touch anything. Then reply with a plan and your questions, and build nothing until I approve it.

## Who we are

Apricus is an online, one-to-one tutoring school based in Riga, Latvia, founded by me, Elyor (Elio) Turdialiev.

- **Experience:** 13 years of teaching, 600+ students taught, 8+ teachers.
- **What we teach:** English, Latvian, Russian, Spanish, German, Portuguese, Mathematics and Programming. Business English is a separate programme. French is taught too but isn't on the site yet; ask me before adding it.
- **Exams:** Latvian state (centralised) exams come first. We also prepare for SAT, IELTS and TOEFL.
- **Students:** mostly Russian-speaking, in Latvia; children (from about 10) and adults.
- **Products:**
  - monthly packages (8 lessons for €176, i.e. €22 a lesson)
  - English for Exams (€209.99 a month)
  - Business English (€259.99 a month)
  - Semester Assistant for school students (€259.99 a term)
  - One-Hour Teacher (€25 for a single lesson)
  - a group Speaking Club in several languages
- **Platform today:** AI speaking practice, personalised study plans and up-to-date materials.
- **Motto:** *Ad astra per aspera* (through hardships to the stars). The name *apricus* is Latin for "sunny, warmed by the sun".
- **The logo** has been ours since launch. Its symbols must keep their meaning:
  - circle = family
  - laurel = learning that never stops
  - sunrise = improvement
  - mountains = hardships

## The vision

One product with two faces.

1. **A website that sells.** The content and structure run as a sales funnel: promise, reasons, offer, proof, story, people, objections, process, application. Every section moves a visitor one step closer to applying, and every step is measurable.
2. **A study platform inside it.** Students, teachers and I log in to the same site.
   - Students get simple, creative tools that make them want to come back.
   - Teachers get tools that remove admin work.
   - I get one place to run the school: leads, students, teachers, lessons, payments.
3. **Visuals and motion at a premium level.** Motion tells our story (the sun rising, the climb, the stars) and makes the site feel alive. It never slows the page or gets in the way of reading.

## Hard rules (never break these)

- **Never call anything "free".** The first lesson is not free.
- **Use my own logo,** from `website/images/logo/` (split into layers) and `website/images/logo/source/apricus-logo-original.jpg`. Do not redesign it. The only change I have approved is the APRICUS wordmark sitting under the laurel wreath. If I send a vector version, use that instead.
- **Design tokens:**
  - colours: ink `#161412`, apricot `#F0782F`, cream `#F7F2EA`, white page
  - type: Funnel Display for headings, Host Grotesk for text, Onest as fallback (it covers Cyrillic)
  - refine the existing look; don't replace it
- **Three languages everywhere,** platform included: English, Russian, Latvian. No English may be left on a RU or LV screen. Russian must read naturally, not as a literal translation.
- **Hosting is GitHub + Netlify only.** Use Netlify's own services:
  - Netlify Identity (`@netlify/identity`, not the old widget)
  - Netlify Database (Postgres)
  - Netlify Blobs for files
  - Functions and Edge Functions
  - AI Gateway for AI features

  Check Netlify's current docs before relying on any of them. Ask me before adding any paid service or third-party tool: tell me what it costs, the tradeoffs, and what the native alternative would be.
- **My workflow:** I see a preview and approve it before anything is deployed to the live site. No surprise changes. Work in phases. After each phase, send me:
  - a Netlify deploy-preview link
  - a short summary of what changed
  - a list of what you need from me

  When I need to do something myself (in the Netlify dashboard, say), give me one step at a time and wait for my confirmation or screenshot before the next. I use a Mac.
- **Privacy:** this is an EU business handling children's data.
  - GDPR from day one: collect only what's needed, parent consent for under-18s, a privacy notice in all three languages, no tracking without consent.
  - Self-host the fonts.
  - Analytics must be privacy-first. Ask me before choosing a provider.
- **Student testimonials** stay exactly as written and are never translated.

## What exists now

`Apricus/website/` is a finished static front end in three languages. `Apricus/README.md` explains every section, the build scripts (`build.py` → `translate.py` → `preview.py`), how translations work, image licences and open items.

The page in order:
1. Hero.
2. "Why Apricus": a scroll-driven real sunrise with six reasons.
3. Nine programmes: a mountain chain that slides a pin to one summit per programme, with pop-ups.
4. Student stories.
5. About: my logo is drawn piece by piece as you scroll, with its meaning told chapter by chapter.
6. Team: pop-ups with statement and qualifications.
7. FAQ.
8. "How it works": seven steps under a night sky.
9. A three-step application form.

Our current operations run in Notion, and the platform has to replace them:
- a Teaching Hours database: one row per lesson, with teacher, student, date and hours
- per-student notebooks
- a "Students of Apricus" CRM of about 82 students
- an enrolment form filled after the first lesson

Plan a CSV import from Notion.

## Phases (propose changes to this plan if you see a better order)

**Phase 0: Foundation.**
- Read the code. Propose the stack: either keep plain HTML/CSS/JS with Netlify Functions, or move to a framework that handles three languages and a logged-in app more cleanly. Explain the tradeoffs and let me decide.
- Set up the repo, branch previews and environments.
- Write a `CLAUDE.md` design-system rules file covering design tokens, components, motion rules, i18n, the asset pipeline and file structure, so all later work stays consistent.

**Phase 1: Finish the marketing site and make the funnel measurable.**
- Real form handling: applications go into our own CRM (Phase 3), with a WhatsApp or email alert to me.
- A privacy page in three languages.
- On phones: a fixed Apply bar at the bottom of the screen.
- SEO:
  - meta tags and social share cards
  - structured data for an educational organisation in Riga
  - a favicon from my logo
  - sitemap and hreflang
- Accessibility to WCAG 2.1 AA.
- Performance on a mid-range phone: LCP under 2.5 s, CLS under 0.1, images resized and compressed.
- Funnel events (programme opened, application started, step completed, sent), privacy-first.

**Phase 2: Motion and visual upgrade.**
- Raise the whole site to premium level, using motion only to tell our story:
  - the hero's first impression
  - transitions between sections
  - micro-interactions on buttons, cards and pop-ups
  - a page-load moment
- Prefer native CSS scroll-driven animations, View Transitions, and canvas or WebGL where they earn their weight. Use a library only if it is clearly worth it, after checking its licence.
- Every motion needs a reduced-motion version and must hold 60 fps on a mid-range phone.
- Show me two or three directions as previews before building one.

**Phase 3: Accounts and the admin side (me).**
- Roles: student, teacher, admin.
- Admin features:
  - a leads pipeline from the form
  - student records
  - assigning a teacher
  - each student's programme, level and goal
  - payment status (only I can change it)
  - teacher lesson-hours reports, with rates and pay visible only to me
- Import from Notion.
- Login screens styled as part of the site, in three languages.

**Phase 4: The student platform.** Simple, creative, and motivating.
- A dashboard: next lessons, goal and deadline, the written plan, payment status.
- **Progress as a climb:** the student's progress drawn as a path up our mountain toward the stars (our motto, made personal), with milestones from their plan.
- Homework: hand in text, photos and audio. See teacher feedback, including audio.
- Materials by level and programme.
- The AI speaking coach: practise out loud between lessons and get feedback (through Netlify AI Gateway). Ask me about cost limits.
- Vocabulary flashcards with spaced repetition, built from each student's own lessons.
- A countdown to the exam, plus mock-exam scores over time.
- Speaking Club sign-up.
- A parent view for under-18s.

**Phase 5: Teacher tools.** Less admin, more teaching.
- My students, and today's lessons.
- One-tap lesson logging, which replaces Teaching Hours.
- A per-student notebook: notes for each lesson, with history.
- Assign and review homework, including recording audio feedback.
- A plan builder that turns a first-lesson assessment into a written plan (target, timeline, cost) the student sees.
- A shared materials library.
- My own hours this month.

## How to work

- **Start every phase** by reading the relevant code and docs. Then show me a short plan with any questions; ask only what you can't decide yourself.
- **Build behind previews.** Test on desktop and on a phone-sized screen, in all three languages, before showing me anything. Use screenshots and automated checks:
  - no console errors
  - no English left on the RU and LV pages
  - no layout overflow
  - accessibility and performance budgets
- **Security:** role checks on the server, not only in the browser. Validate every input, keep secrets in environment variables, and set up backups of the database.
- **Keep the README and `CLAUDE.md` up to date,** so my programmer or a future session can pick up from where you stop.
- **Own mistakes plainly, fix them, and move on.** Keep messages to me short and direct.

**Your first reply:**
1. What you understood.
2. The stack you recommend, with tradeoffs.
3. Phase 0 and 1 in detail.
4. Your questions for me.

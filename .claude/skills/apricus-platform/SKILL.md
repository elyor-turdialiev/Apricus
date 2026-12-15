---
name: apricus-platform
description: Spec and rules for the Apricus study platform — roles (student, parent, teacher, admin), what each sees and can change, the data model, the Netlify stack mapping, privacy rules for an EU school with children, the Notion import, and UX principles. Use when designing or building anything behind the login on apricusonline.com.
---

# The Apricus study platform

One site, two faces: the marketing site sells; the platform inside it serves students, teachers and Elio. Same brand, same three languages (`apricus-brand`, `apricus-i18n`), mobile-first.

## Roles and permissions

| | Student | Parent (of an under-18) | Teacher | Admin (Elio) |
|---|---|---|---|---|
| Own dashboard, plan, lessons, homework, progress | ✓ | sees the child's | for own students | all |
| Payment status | sees own | sees child's | ✗ | **only admin changes it** |
| Teacher rates and pay | ✗ | ✗ | sees own hours only | ✓ |
| Leads / CRM | ✗ | ✗ | ✗ | ✓ |

Enforce every check on the server (Functions); the browser only hides things.

## Features by role

**Student** (simple, creative, makes them come back):
- Dashboard: next lessons, goal and deadline, written plan, payment status.
- **Progress as a climb**: a path up the Apricus mountain toward the stars, with milestones from their plan.
- Homework: hand in text, photos and audio; get feedback (text and audio).
- Materials by programme and level.
- AI speaking coach (practise out loud, get feedback).
- Flashcards with spaced repetition, built from their own lessons.
- Exam countdown and mock-exam scores over time.
- Speaking Club sign-up.

**Teacher** (less admin, more teaching):
- Today and my students.
- One-tap lesson logging (replaces Notion Teaching Hours: teacher, student, date, hours).
- Per-student notebook: notes per lesson, with history.
- Assign and review homework, with recorded audio feedback.
- Plan builder: first-lesson assessment → written plan (target, timeline, cost) the student sees.
- Shared materials library.
- My hours this month.

**Admin (Elio)**:
- Leads pipeline from the website form (new → contacted → first lesson → enrolled / lost).
- Students: programme, level, goal, assigned teacher, status, payment status.
- Teachers: lesson-hours reports, rates and pay (admin only).
- Import from Notion.

## Data model (starting point)

`users` (id, role, name, email, phone, language, created) · `students` (user, parent_user, programme, level, goal, exam_date, teacher, status, payment_status) · `teachers` (user, languages, bio, qualifications, rate) · `leads` (name, phone, email, programme, plan, site_language, source_page, stage, notes, created) · `lessons` (teacher, student, starts_at, minutes, logged_at) · `notes` (lesson or student, teacher, body) · `plans` (student, target, timeline, cost, milestones) · `homework` (student, teacher, task, due, submission, feedback, files) · `materials` (programme, level, title, file) · `flashcards` (student, front, back, ease, due) · `mock_scores` (student, exam, date, score) · `club_sessions` / `club_signups`.

## Stack (GitHub + Netlify only; ask before any paid add-on)

- Logins and roles: Netlify Identity via `@netlify/identity` (never the old widget); roles in user metadata, checked in Functions.
- Data: Netlify Database (Postgres). Files (homework audio, photos, materials): Netlify Blobs.
- API: Netlify Functions; Edge Functions for auth gating of routes.
- AI coach: Netlify AI Gateway, with a per-student daily limit; confirm the cost cap with Elio.
- Read the matching `netlify-*` skill before each piece, and check the current Netlify docs.

## Privacy (EU, children)

- GDPR: collect only what a feature needs; privacy notice in EN/RU/LV.
- Under-18s: parent consent recorded, and the parent can see the account.
- Store uploads privately (signed URLs); delete on request.
- No tracking without consent; analytics privacy-first (ask Elio which provider).
- Back up the database; keep secrets in environment variables.

## Notion import (current operations)

- "Students of Apricus" CRM: about 82 students.
- Teaching Hours: one row per lesson.
- Per-student notebooks.
- Enrolment form "Let's Get You Registered".

Import from CSV exports with a dry run first. Watch for day/month swaps in dates: a past import had 31 of them. Keep legacy teacher aliases as they are in historical rows.

## UX principles

- Every screen answers "what do I do next?" in one glance.
- Big tap targets, works one-handed on a phone.
- Show progress, never guilt.
- Same motion language as the site, but calmer: an app is used daily.
- Empty states invite an action ("Log today's lesson"), errors say what happened and how to fix it.

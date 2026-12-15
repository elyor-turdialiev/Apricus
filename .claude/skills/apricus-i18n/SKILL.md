---
name: apricus-i18n
description: How Apricus handles English, Russian and Latvian — the translation workflow, a glossary of fixed product terms, natural-Russian rules, and the check that no English is left on RU/LV screens. Use whenever you add or change any user-facing text on the site or the study platform.
---

# Apricus in three languages

Every screen exists in English, Russian and Latvian, marketing site and platform alike. Elio checks RU and LV, but they must be right before he sees them.

## Workflow (current static site)

- English text lives in `build.py`. Translations are exact-match pairs in `i18n/home_v2.py` (takes priority), `i18n/home.py`, `i18n/pages.py`.
- Rebuild: `python3 build.py && python3 translate.py && python3 preview.py`.
- Text is matched after trimming, so keys must have no leading or trailing spaces. Inline pieces are separate keys: e.g. "Our motto is" + `<i>Ad astra per aspera</i>` + ": through hardships…".
- Changing an English sentence means changing its key in the i18n files too, or that line silently stays English.
- If the stack moves to a framework, keep one message catalogue per language with the same keys, and keep this glossary.

## Rules

- **Natural, not literal.** Write Russian the way a Russian-speaking parent in Riga would say it. Restructure the sentence when needed. Examples already chosen:
  - "Everything turns around you." → «Всё строится вокруг вас.» (not «крутится»)
  - "How it works" → «Как мы работаем»
  - "See how far you've come." → «Оцените, какой путь уже пройден.»
  - "Most difficulty at fourteen…" → «…трудности в восьмом классе — это незакрытый пробел из пятого.»
- Address the reader as «вы» (RU) and "jūs" (LV).
- Latvian state exams: «централизованные экзамены» / "centralizētie eksāmeni".
- Russian prices use a comma for decimals: €209,99. Latvian too: €209,99. English: €209.99.
- Never translate student testimonials or the Latin motto *Ad astra per aspera*.
- Short UI labels must fit: check them in the narrowest layout (phone, and six equal tabs on a laptop). Pick a shorter word rather than letting labels wrap into each other.
- Funnel Display has no Cyrillic; Russian headings fall back to Onest. Check line height and wrapping in RU.

## Glossary (fixed terms: use exactly)

| English | Russian | Latvian |
|---|---|---|
| Apply now | Подать заявку | Pieteikties |
| Send application | Отправить заявку | Nosūtīt pieteikumu |
| Apply for this programme | Подать заявку на программу | Pieteikties šai programmai |
| Message on WhatsApp | Написать в WhatsApp | Rakstīt WhatsApp |
| Programmes | Программы | Programmas |
| Teachers (short tab) | Педагоги | Skolotāji |
| Personal Teacher | Личный преподаватель | Personīgais skolotājs |
| AI Speaking Coach | ИИ-тренер по разговорной речи | MI runāšanas treneris |
| Personalised Plan | Индивидуальный план | Personalizēts plāns |
| Exam Mastery | Подготовка к экзаменам | Eksāmenu meistarība |
| Up-to-date Materials | Актуальные материалы | Aktuāli materiāli |
| Speaking Club | Разговорный клуб | Sarunu klubs |
| Business English | Деловой английский | Biznesa angļu valoda |
| English for Exams | Английский для экзаменов | Angļu valoda eksāmeniem |
| One-Hour Teacher | Преподаватель на час | Skolotājs uz stundu |
| Semester Assistant | Помощник на семестр | Semestra palīgs |
| 8 lessons a month | 8 уроков в месяц | 8 nodarbības mēnesī |
| Programming & IT | Программирование и IT | Programmēšana un IT |
| First lesson | Первый урок | Pirmā nodarbība |
| Your plan | Ваш план | Jūsu plāns |
| Qualifications | Квалификация | Kvalifikācija |
| How it works | Как мы работаем | Kā tas notiek |

## Check before showing anything

Run `.claude/skills/apricus-qa/scripts/check_i18n.py` (it lists any English text left on the RU and LV pages), then look at RU and LV screenshots on a phone and a laptop.

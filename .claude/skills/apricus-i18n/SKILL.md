---
name: apricus-i18n
description: How Apricus handles English, Russian and Latvian — the translation workflow, a glossary of fixed product terms, natural-Russian rules, and the check that no English is left on RU/LV screens. Use whenever you add or change any user-facing text on the site or the study platform.
---

# Apricus in three languages

Every screen exists in English, Russian and Latvian, marketing site and platform alike. Elio checks RU and LV, but they must be right before he sees them.

## Workflow (Astro site)

- All text lives in three catalogues with the same keys: `src/i18n/en.json`, `ru.json`, `lv.json`. Components read it with `t('key')` and `tv('key')` (`src/i18n/index.ts`).
- Change a text in all three files under the same key, in the same commit. `npm run build` fails if a key is missing or the shapes differ (for example a list with four items in English and three in Russian).
- After a build, `npm run check:i18n` lists any English left on the RU and LV pages.
- Names, prices, phone numbers, codes and the Latin motto live in `src/data/`, not in the catalogues.

## Rules

- **Natural, not literal.** Write Russian the way a Russian-speaking parent in Riga would say it. Restructure the sentence when needed. Examples already chosen:
  - "Everything turns around you." → «Всё строится вокруг вас.» (not «крутится»)
  - "How it works" → «Как мы работаем»
  - "See how far you've come." → «Оцените, какой путь уже пройден.»
  - "Most difficulty at fourteen…" → «…трудности в восьмом классе — это незакрытый пробел из пятого.»
- Address the reader as «вы» (RU) and "jūs" (LV).
- Latvian state exams (16 Dec 2026: Apricus prepares for both 9th and 12th grade). Say it the way parents in Riga do:
  - Both together: EN "the Latvian state exams" (or "the state exams in 9th and 12th grade"); RU «экзамены за 9-й и 12-й класс»; LV "eksāmeni 9. un 12. klasē".
  - 12th grade only: EN "the 12th-grade centralised exams"; RU «централизованные экзамены за 12-й класс»; LV "centralizētie eksāmeni 12. klasē".
  - Exam names stay as they are: IELTS, TOEFL, SAT, Goethe-Zertifikat. The SAT parts are translated: RU «Чтение и письмо», «Математика»; LV "lasīšana un rakstīšana", "matemātika".
- The AI speaking coach is not live yet: EN "coming soon", RU «скоро появится», LV "drīzumā būs pieejams".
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
| Exam Mastery | Подготовка к экзаменам | Gatavošanās eksāmeniem |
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

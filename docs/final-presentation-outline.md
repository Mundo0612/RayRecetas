# Recetas de Familia · Final presentation outline (10 minutes)

Due: Tuesday, December 15, 2026. Present for about 10 minutes and keep the rest for questions.
Clarke's brief (class, Dec 1): tell it as a story with tension, show how each finding led to the next design decision, show impact, end with next steps.

The short case study (`/case-study/`) is the 2-minute read. This deck is the version you present "once you get the interview." The full case study (`/case-study/full.html`) is your reservoir for questions.

---

## Slides and timing

| # | Slide | Time | Say this (story beat) | Visual |
|---|---|---|---|---|
| 1 | **Mom's recipes, in her own words.** | 0:30 | One sentence on the app. Then the hook: "My [mom/abuela] cooks by feel. There is no recipe card." | Round 3 recording screen |
| 2 | **The problem** | 1:00 | Family recipes live in one person's head. She repeats them every time someone asks, and when she's gone, they're gone. Who you're designing for: the recipe holder, 45–60+, Spanish first, not always confident with phones. | One photo or quote |
| 3 | **Where I started: what's for dinner?** | 1:00 | Generative interviews with 3 people. The freezer sets the menu; plenty of saved ideas, little follow-through; comfort food from memory. | P01 quote: "potatoes and egg with sausage… we had that growing up" |
| 4 | **The turn to Recetas** | 0:45 | ⚠️ Fill in: why you pivoted. This is your *initial incident*. | Before → after concept sketch |
| 5 | **Round 1: they loved it, then got lost** | 1:00 | Coded prototype, 7 screens. Concept validated; recording confused people. Five design reasons (one Start/Stop button, no pause, tiny status…). ⚠️ Add 1–2 real round-1 quotes. | Round 1 / round 2 recording screen |
| 6 | **A system that could survive an AI build** | 0:45 | Design system and guidelines.md; the AI stress test failed on an undesigned page; you fixed the system, not the page. Show you think in systems. | Figma page 05 before/after |
| 7 | **The test plan** | 1:00 | Diagnosis: usability, because the concept held. Six failure signals written before testing. Tasks as kitchen situations. | F1–F6 table |
| 8 | **Round 2: starting worked, trust didn't** | 1:15 | Say plainly that it was a simulated pilot to stress-test the plan. F1/F2 pass; F3–F6 fail. "The problem moved from *where do I tap?* to *can I trust it?*" This is your rising action. | Pass/fail list + synthesis table |
| 9 | **Round 3: make losing a recording impossible** | 1:15 | Climax. Big round Pause vs. corner Terminar; confirm sheet with the safe choice first; "Saved" always visible and first. Tie each change to its finding and heuristic. | 4 phone screens |
| 10 | **"Never touch her words" was the wrong rule** | 0:45 | The concept turn: 4 of 5 wanted to fix their own recipe. New rule: only she can change her words. Corregir + original always kept. | Review + Corregir screens |
| 11 | **Live demo (optional, 60 s)** | 1:00 | Open the deployed prototype on your phone: record, pause, finish, saved, review, correct. Skip it if time is short. | Phone mirror |
| 12 | **Next steps** | 0:45 | Five moderated sessions with recipe holders 60+, same F1–F6, include helper pairs. Then test the kid cooking from it. This is what tells a hiring manager you can keep yourself busy. | Simple roadmap |
| 13 | **Thank you / links** | 0:15 | Case study link, prototype link, Figma. | QR code to `/case-study/` |

Total ≈ 10:30 with the demo, about 9:30 without.

---

## Questions to be ready for (answers are in the full case study)

- Why usability testing and not solution validation? (Concept held in round 1; the confusion was about *how*.)
- Why was round 2 simulated? (Time; it stress-tested the plan; real sessions are next.) Say it before anyone asks.
- How did you pick 5 testers / who would you recruit? (Recipe holders 45–60+, at least 2 new to the app, 1–2 grown kids.)
- Why high fidelity for a usability test? (The status pill and timer *are* the thing being tested; you counter the polish effect by saying "I didn't design this.")
- What did the AI do vs. you? (AI built from your system to test its clarity; you designed, wrote the rules and decided what changed.)
- What would you cut if you had to ship next week? (Helper mode and sharing; keep pause/finish, saved status and Corregir.)

---

## Materials checklist

**Already made**
- [x] Short case study page: `public/case-study/index.html` (a 2-minute read)
- [x] Full case study page: `public/case-study/full.html`
- [x] Screen images: `public/case-study/img/` (round 2 + round 3 from Figma)
- [x] Figma file: design system, 11.1 test plan, round 2 and round 3 prototypes
- [x] guidelines.md v3, plus v1 and v2 in `design-system/`
- [x] Round 2 synthesis: `~/Downloads/Round 2/12_1_Ray_Solis.xlsx` (simulated pilot, heuristics added)
- [x] Survey and observation sheet for real sessions: `~/Downloads/Round 2/`
- [x] Class transcript (Dec 1): `~/Downloads/Round 2/Class_2026-12-01_Week13_transcript.txt`

**You need to add (marked in yellow on the pages)**
- [ ] Why you pivoted from the dinner-decision research to Recetas (case study, both pages, slide 4)
- [ ] 1–2 real quotes or observations from round 1 (full page, slide 5)
- [ ] Hook for slide 1: your personal reason (Clarke's "emotional hook")
- [ ] Read the "Lessons" bullets in the full study and rewrite them in your own words

**To finish before Dec 15**
- [ ] Round 3 coded into the React app (in progress)
- [ ] Deploy to Netlify: prototype at `/`, case study at `/case-study/`
- [ ] Set the Figma file to "anyone with the link can view" if you link it
- [ ] Build the slides (Figma Slides or Google Slides) from the table above
- [ ] Rehearse once with a timer

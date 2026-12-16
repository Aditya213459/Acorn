# Acorn

Study planner, practice, tests and revision for Class 11 (Physics, Chemistry, Maths, Biology).
A static site: no build step. Upload the whole folder to Netlify, Cloudflare Pages or GitHub Pages.

## Folders
- index.html, css/, js/       the app (one file per screen in js/)
- data/notes.json             59 one-minute notes with worked problems
- data/questions.json         177 MCQs, 3 or more per chapter
- data/content.json           daily tips and quotes
- assets/                     hero photos and illustrations
- vendor/katex/               maths rendering, self-hosted
- classic.html                the original single-file app, kept for old saved data
- config.js                   Supabase URL and publishable key
- cloud.js, extras.js         sign-in, cloud save, themes, resources library
- sw.js, manifest.webmanifest offline install (PWA)
- _headers                    security headers (Netlify and Cloudflare Pages)
- supabase/                   schema.sql, schema_phase3.sql, functions/explain

## One-time Supabase setup
1. SQL Editor: run supabase/schema.sql.
2. Authentication > Email templates: put {{ .Token }} in BOTH "Confirm sign up" and "Magic link".
3. Optional "Explain my mistake": run supabase/schema_phase3.sql, create an Edge Function
   named explain from supabase/functions/explain/index.ts, add the secret ANTHROPIC_API_KEY.
4. Before launch: set up your own SMTP provider (the built-in email limit is very low).

## Updating content
Edit data/notes.json and data/questions.json, then bump the cache name (V='acorn-v8') in sw.js.

## Study features
5-minute sprint, retry mistakes (5 / 10 / all, a mistake leaves the list after 2 correct answers in a row),
chapter mastery (recent attempts weigh more), "why was it wrong" tags, pinned chapters, session time estimates,
streak warning in the evening, recently studied, difficulty feedback, personal bests.

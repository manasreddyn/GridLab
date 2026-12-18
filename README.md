# Capacita

Capacita is a static React and TypeScript application for power systems. It contains 44 lessons, 132 practice questions and 22 numerical labs. The NMIT track has 30 lessons and GATE has 42, with 28 shared.

## Deploy on Vercel

1. Extract the source ZIP. Put its contents in a Git repository. Keep package.json, package-lock.json and vercel.json together at the root.
2. In Vercel, choose Add New → Project and import the repository. If you used a subfolder, select the folder containing package.json as the Root Directory.
3. Use Node.js 24.x and the Vite preset. The included Vercel configuration runs npm ci and npm run build, then serves dist. No environment variables or external database are required.
4. Deploy and open the deployed URL. Check /#topics/14 and /#lab/4. Hash routes work without rewrite rules.

For a CLI deployment, run `npx vercel` in the extracted project folder. After reviewing that preview, `npx vercel --prod` publishes it.

## Local development and verification

Use Node 24 and npm. Run `npm ci`, then `npm run dev` on port 3000. Run `npm test` for model benchmarks, content integrity and equation rendering. Run `npm run build` to type-check and produce the site. Run `npm run preview` to serve the production build locally.

With a server running, execute `node tests/ui.mjs` for a fresh headless Chromium session. Set GRIDLAB_URL to the server URL including the trailing slash when using a different port. Tests expect /usr/bin/chromium. They exercise persistence, quiz retry, experiment saving, backup restoration, PDF search and viewport widths from 320 to 1280 pixels. Temporary captures go into ../work.

## Content and limitations

- In content/derivations.txt, start each block with the matching lesson title, a theory heading, two explanatory paragraphs and the derivation goal, one per line. Each subsequent step contains a heading, explanation and KaTeX equations separated by vertical bars. End the block with a check on the result. Run `node tests/proofs.mjs` against the production preview to check all dropdowns.
- Each block of content/study.txt follows topic order. The ten lines contain a guiding question, two explanations, derivation commentary, a problem, three solution steps, a caution and a lab prompt. Separate blocks with a blank line.
- Run `node tests/buttons.mjs` against the production preview on port 4173 to check labeled buttons at four viewport widths in both themes. Set GRIDLAB_URL for a different server.

- The supplied GridLab PRD v2 is the curriculum source. Related syllabus items share lessons. The GATE track follows [GATE 2027 EE Section 6](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/EE_GATE2027_Syllabus.pdf). The 11 groups are Capacita's organization of Power Systems. See content/gate-2027.json for the ordered map. The mini-test uses original questions and [GATE scoring](https://gate2027.iitm.ac.in/question_paper_pattern). Its 20-minute duration is for practice. The latest attempt lives separately in browser storage and is excluded from backups. Run node tests/gate.mjs with GRIDLAB_URL set to the preview URL.
- Each row of content/topics.txt stores a title, objective, analogy, theory, three KaTeX steps, interpretation and application separated by vertical bars. IDs are zero-based. Append lessons to preserve existing IDs. Map them in data.ts and configure the interactive graph in ExperimentView.tsx. Each lesson has three rows in content/questions.txt with a prompt, correct answer, two distractors and explanation.
- The textbook references are suggested index terms. Verify edition-specific citations and have an instructor review the educational material before formal course use. Searchable PDF text is processed locally and released when leaving the library. Scans require OCR.
- The models in models.ts, additional.ts and gateModels.ts use simplified instructional assumptions shown in each lab. They are unsuitable for equipment design or operational decisions.
- Progress and preferences use localStorage. Notes and saved experiments use IndexedDB. JSON backups include both and exclude PDFs. Progress is scoped to the browser and origin. Before changing domains, use Settings → Export backup. Use Import backup at the new URL.
- There is no login, cloud sync, external AI integration or analytics service. Vercel hosting is managed separately.

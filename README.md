# QueryReady

Practise SQL interviews on real Kaggle data, in your browser.

**Live site:** https://trivera22.github.io/queryready/

- Search any theme and load a real Kaggle dataset (no Kaggle account needed)
- 8 ready-made packs with 48 hand-written interview questions, Easy to Hard
- Automatic grading, hints, solutions and interviewer follow-ups
- A short, friendly SQL field guide linked from every question
- 25-minute mock interviews with a score and debrief
- A readiness score and concept map

Everything runs client-side: SQLite via [sql.js](https://sql.js.org), progress saved in your browser. See [agents.md](agents.md) for how it's built and why.

Run locally: `python3 -m http.server 8000` and open http://localhost:8000.

Built-in datasets are CC0 (public domain) Kaggle datasets; each pack links to its source.

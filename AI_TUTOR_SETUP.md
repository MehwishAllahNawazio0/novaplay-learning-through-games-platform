# NovaPlay AI Tutor: setup (complete version)

## 1. Files (copy next to your existing app.py and style files)
ai-tutor.html, ai-tutor.css, ai-tutor.js, tutor_api.py, nv_shell.js
(`dev_server.py` is only for running without your own app.py.)

## 2. Two lines in app.py (BEFORE the `app.mount("/", ...)` line)
    from tutor_api import router as tutor_router
    app.include_router(tutor_router)

## 3. Install and AI key (the key stays on the server, never in JavaScript)
    pip install fastapi uvicorn pypdf          # pypdf is optional: without it PDF upload is switched off automatically
    Windows PowerShell:  $env:ANTHROPIC_API_KEY="your-key-here"
    macOS/Linux:         export ANTHROPIC_API_KEY="your-key-here"
    Optional:            NV_TUTOR_MODEL (default claude-haiku-5-5), NV_TUTOR_DB (database path)

## 4. Run
    uvicorn app:app --reload        (or: uvicorn dev_server:app --reload)
Open http://127.0.0.1:8000/ai-tutor.html (not file://).

## 5. Tests
    pip install httpx
    python test_tutor_api.py                                   # 61 backend checks, LLM mocked
    uvicorn mock_server:app --port 8765   (run inside tests/)  # then:
    NODE_PATH=$(npm root -g) node tests/e2e.js                 # browser tests, 6 screen sizes (needs playwright)

## What each section does
- Overview (hero): greeting, quick links, real activity counts.
- Learning Modes: Teach Me / Help Me Solve / Ask Anything. The mode is sent to the server and changes Nova's instructions.
- AI Chat: real LLM answers, history, English / Urdu / Roman Urdu (auto-detect or fixed), voice input, play/pause/stop voice output.
- Quiz Generator: subject, topic, difficulty, count, type (MCQ, true/false, fill-in) from a topic or an uploaded document. The server validates the AI's JSON, shuffles options, keeps the answer key private and scores the answers itself. For Maths, simple "a + b" style questions are re-computed by the server and dropped if the AI's key is wrong.
- Study Documents: TXT, DOCX (and PDF when pypdf is installed), max 4 MB, 10 per student, private per student. Chat and quizzes can use a document; PDF answers cite the real page numbers.
- My Learning Path: rule-based from real quiz results (below 60% = practise again at an easier level, 80%+ = try a harder level) plus links to real NovaPlay games and worksheets.
- My Progress: counts and averages read from the database. Empty states for new students.

## Honest limits
- No login exists in the project, so each browser gets a random student ID. It separates devices; it is NOT secure authentication. Anyone with the ID can see that device's data.
- I had no AI key, so the real model was never called. Backend and browser tests use a fake model. Please test real answers (English, Urdu, Roman Urdu, quizzes) with your key before presenting.
- Quiz answer keys come from the AI. The server checks structure and simple arithmetic only; it cannot verify other facts. Tell students quizzes are AI-made.
- Document search is keyword matching (no embeddings). Scanned PDFs / images are rejected (no OCR). Only the first 80 PDF pages are read. Very long documents are capped at 200k characters.
- Roman Urdu voice input is unreliable in browsers; Urdu/English voice works best in Chrome/Edge. Voice output needs an installed voice for the language.
- Rate limits are in memory (reset when the server restarts, not shared between workers).
- Tests ran without your real style.css, so I never saw the real navbar/footer styling or icons (CDN blocked in my sandbox).

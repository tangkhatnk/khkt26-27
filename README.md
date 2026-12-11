# Viễn Du

Viễn Du is a study and focus app for secondary-school students. Each study session is a train trip: you set a goal, board with a ticket, and the train runs across a map while you focus. The app runs in the browser, and Electron packages the same web app for Windows. Manual focus works without an account or a network connection.

The production web app is at <https://viendu.vercel.app>.

## Run locally

Use Node.js 24 LTS and npm 11, the versions GitHub Actions uses. npm 10 may reject the lockfile while it resolves peer dependencies.

```bash
npm ci
npm --prefix backend ci
npm --prefix backend run db:generate
npm start
```

`npm start` starts the local API, the database and the web app at `http://localhost:8084`. `npm run dev` and `npm run web` do the same. If Viễn Du services are already running and healthy, the script reuses them; if another program holds one of the ports, it reports an error that says what to do. Keep the terminal open while the server runs.

Manual study and local OCR work offline. Sign in only for account sync or administration. AI features need a backend `GEMINI_API_KEY` (see [Gemini key](#gemini-key)).

## A study session

You start by describing what you want to learn. The app can suggest a plan, which you review or edit, and you can add study material that you have reviewed.

On first use, a two-part survey asks for the learning goal, topic, preferred duration and optional context. A four-step guide then points at the real workspace controls. Progress is saved locally, and you can pause, resume or reopen the guide. It works offline, sends no AI requests, and never interrupts a focus session or its timer.

Before the session starts, a boarding ticket shows the goal, the current station and route, your carriage, a trip code, and the focus, break and total times. **Lên tàu** (board) starts the trip.

Focus can run for 1 to 240 minutes and starts without an account, a network connection or a generated plan. The train scene runs behind the timer and the current plan step. Leaving the focus view counts once as a distraction, and fog covers the scene until you come back; returning resumes the timer straight away. The app respects reduced-motion settings. AI actions that need the network never block starting or finishing an ordinary session.

You can add up to 10 **Trạm dừng chân** (rest stops) of 1 to 30 minutes each. They are spread evenly through the study time and start and end on their own, and the train waits at a rest stop while one runs. Break time is added to the trip's wall-clock length, but it does not count toward focus quality or XP, and the journal and trip history show it separately. There is no free pause button: leaving during study still counts as a distraction, while an absence that falls entirely inside a scheduled break does not.

The home page shows the current station and how many focused minutes remain until the next of five stations. When a session ends, the summary opens with the train pulling into the last station, or stopping short of it if you ended early.

## Journal and progress

The learning journal is private to its owner. It shows each session as a page, two pages side by side on desktop and one page at a time on a phone. A page lists the distractions, the valid focus time as a percentage of elapsed study time (scheduled rest excluded), and the question score. The journal keeps the assessment apart from the focus and distraction figures.

Focus labels use three bands: 80% and above, 50 to 79%, and below 50%. They describe the session; they are not a clinical assessment or a combined grade.

**Kinh nghiệm toa** (carriage experience) is accumulated valid study time. Every 60 seconds is 1 XP, and leftover seconds carry forward. Quiz scores and distraction counts neither add nor remove XP, and time away from focus earns none.

When an assessment stores its questions, wrong answers point to **Kiến thức cần ôn** (topics to review) based on the concepts tested. A perfect score only covers that set of questions. Older assessments that stored only a score cannot show which answers were wrong.

## Study material and OCR

The revision library keeps notes, extracted text, file metadata and review state in the current owner's local workspace, whether that owner is a guest or an account. Original files stay in browser memory only, so after a reload you have to import a file again before AI can read it. Notes and files are kept apart, so editing your notes never replaces a source.

You can import scanned PDFs and PNG, JPG, WebP or BMP images. Local OCR recognizes Vietnamese and English on the device. Selectable PDF text is kept as is, and pages with little usable text go through OCR one by one. The OCR workers, language data and WebAssembly ship with the app and load from the same origin. Cancelling an import or switching owners discards unfinished work.

Import limits:

- 32 MiB per file, 10 files per study workspace, and 50,000 source characters;
- images up to 20 megapixels;
- PDFs up to 20 pages, with 120 seconds of local OCR per file.

When a limit cuts a result short, the result says which limit it hit. Clear, upright scans give the best results. Files that cannot be read still show their name and review status, and they never count as reviewed material. The same goes for missing or unreviewed sources.

## AI features

Every AI feature is optional, and nothing is sent to AI until you choose an AI action. Sending a document for AI reading needs a second confirmation.

- **Đọc bằng AI** (read with AI) is for hard scans and handwriting. Review and edit the transcription before you mark it reviewed. AI reading may report unclear or missing content. It marks reconstructed blurry text as `[suy luận: ...]` and gaps it cannot fill as `[không rõ]`, and inferred text still needs your review.
- The AI planner drafts a goal-first study plan from your goal, using reviewed material when there is some. AI can also prepare revision material from a request. Review and edit any draft before you use it.
- Quiz generation and grading follow the selected plan and your reviewed material. Questions grounded in a source need reviewed material.
- **Giải bài tập bằng AI** (solve exercises with AI) takes a typed exercise or local files and images. Text extraction and OCR run on the device; you can edit the preview, then replace the prompt with it or append it. The prompt is capped at 20,000 characters, and only the text you confirm is sent. Prepared exercises appear during focus, and the solutions unlock only after the server confirms the session is complete.

AI plans and drafts stay private to the owner's workspace. Both the account and guest endpoints return drafts without saving source text to public history.

### Gemini key

AI features use Gemini through the backend. Google AI Studio keys work, including the newer `AQ` authorization keys. For local development, set `GEMINI_API_KEY` in the ignored `backend/.env` and restart the API. For hosting, set it in the backend service environment. Never put the key in a `VITE_*` variable. Local OCR does not need it.

On Vercel, files over 3 MiB go to a private Vercel Blob store first. The API deletes each file right after reading it, and unread uploads expire after a day.

### Guest AI

Guests can use AI without an account while online. Guest AI uses a short-lived private credential and session state in Redis. Private decks, answer keys, exercise state and detailed feedback expire after seven days. They are not moved into an account later, and they are not stored in `Session.quiz` or in public history. Anonymous history may keep a limited session summary, without AI prompts or detailed answer feedback.

Guest requests are checked against daily quotas per IP, per credential, per task and overall before any provider call. Set the `GUEST_AI_*` limits listed in `backend/.env.example`. These are internal usage units, not billed tokens. Guest AI in production needs Redis and a backend `GEMINI_API_KEY`.

## Accounts and session history

An account is for sync and administration. The profile, opened from your name or avatar, shows your own study totals, recent trips, journey progress and sync status.

**Lịch sử phiên học** (session history) lists saved sessions, including guest summaries stored on the server. Each public entry contains:

- HMAC trip and tester codes;
- a goal summary of up to 200 characters;
- the topic, timing and breaks;
- a coarse device category and the distraction count;
- any session score the history contract allows.

The goal summary is shown automatically, so keep private details out of your goals. Email addresses, account IDs, study materials and detailed answers are not sent as separate fields, and no source material, prompt, answer or detailed AI feedback is added to this history. Guest AI decks and feedback stay in private Redis state. The history exports to CSV, up to the latest 10,000 sessions.

Group features are retired. New group-management requests return HTTP `410 feature-retired`. Stored group and trip records are kept and can still be read, and a group session that was already running can finish and settle.

## Admin reporting

Admin access stays closed until an account is listed in the backend `ADMIN_USER_IDS` variable or holds a persistent grant in the database. Put comma-separated account UUIDs from `users.id` in the backend configuration only, then restart the API. These bootstrap administrators are protected recovery accounts: the panel cannot edit, demote, suspend or delete them, and they can grant persistent admin access to other accounts. Emptying the variable removes only the bootstrap grants. The server checks the live account on every admin request, and a role sent by the client grants nothing.

To reach the panel, open your profile and go to **Khu vực quản trị**. Administrators see **Mở khu vực quản trị**. Other accounts can copy their account ID and check access again once the server configuration changes.

Reports cover study timing, progress, group summaries and graded quiz totals. They leave out private goals, documents and quiz feedback, use UTC, and look at up to 20,000 recent sessions per selected period. A capped result is marked as capped.

Administrators can edit display names, change roles, suspend accounts and delete them recoverably. Every change needs a reason, is rejected if the record changed in the meantime, and adds an entry to an append-only audit log. Deleting an account keeps its study history, revokes persistent admin access and login sessions, and blocks login. Restoring it requires a fresh login and does not bring back admin access, and a separate suspension stays in force. Keep learner content, private goals, documents and quiz answers out of audit reasons.

To try account search, reports, pagination, changes, audit history, CSV export and error states without a real API, use [the isolated admin fixture](docs/ADMIN_FIXTURE.md). It listens only on loopback port 5194 and uses synthetic `example.invalid` accounts.

## Production build and hosting

The preview server also uses port 8084, so stop the development server first.

```bash
npm run build:web
npm run preview
```

The build goes to `dist/`. Production runs on Vercel; see the [Vercel setup guide](docs/VERCEL.md). The root Dockerfile still builds one service that serves both the web app and the API, as described in the [Railway setup guide](docs/RAILWAY.md), but production no longer runs on Railway. [Web and Windows operations](docs/WEB_DESKTOP.md) covers hosting in more detail.

## Windows app

```bash
npm run build:web
npm --prefix desktop ci
npm --prefix desktop run package:win
```

The installer is written to `desktop/release/`. For a local desktop build that talks to an online backend, set `VITE_API_URL` in the root `.env` or in the build environment. GitHub Actions uses `https://viendu.vercel.app/api/v1` unless the repository variable `VITE_API_URL` overrides it. On pushes to `main`, the **Build Windows app** workflow builds the installer and a ZIP of the web app; download them from its `Vien-Du-Windows` artifact.

To open the desktop build locally, first build `dist/` and install the desktop dependencies, then run the command below in its own terminal. It keeps running until you close the Electron app.

```bash
npm --prefix desktop start
```

[Web and Windows operations](docs/WEB_DESKTOP.md) also covers backend deployment and building the Windows app on macOS.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Report security problems privately as described in [SECURITY.md](SECURITY.md). Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

Viễn Du is released under the [MIT License](LICENSE).

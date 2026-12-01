# NYAYA AI v2.1 — local login edition

## Deploy on Render

1. Push the project source to GitHub with `render.yaml` and `Dockerfile` at the repository root. Keep `.env` and `.nyaya-data/` out of Git.
2. In the Render Dashboard, select **New → Blueprint** and connect the repository. Supply your current working Gemini key for `GEMINI_API_KEY` when prompted. For an existing service, set it under **Environment**. Use a rotated key if your previous push exposed one.
3. After the deploy succeeds, open the service's HTTPS URL. Share the generated `NYAYA_SIGNUP_CODE` from the service's **Environment** tab privately with the people who should be able to create accounts.

The Blueprint uses the paid Starter plan and a 1 GB persistent disk for accounts. Keep a single service instance. Accounts survive restarts and deployments. Sessions and generated audio links expire when the server restarts. Browser preferences are specific to the browser and site. The container installs Poppler, Tesseract with English, Bengali and Hindi data, and eSpeak NG. Use fictional or anonymized documents in this hosted demo.

Render supplies the public origin and the listening port. If you use a custom domain, set `PUBLIC_BASE_URL` to its HTTPS origin and use that URL to access the app.

## Run locally

Dark navy/electric-blue dashboard preserved from the original project. The fragile React/Vite/Express package setup has been replaced by a dependency-free Node.js HTTP server and browser JavaScript. You do not need to install npm packages, and there is only one terminal to run. This is an authenticated local demonstration, not a production prison information system. The original dashboard and all processing features are retained.

## 1. Run in VS Code (Mac)

1. Extract the ZIP into a NEW folder. Do not mix these files with the old project.
2. In VS Code choose File → Open Folder → `NYAYA-AI-With-Login`.
3. Choose Terminal → New Terminal. Run `node -v`. Use Node.js 22 LTS (or Node 20.12+; Node 22 recommended).
4. Run `npm run dev` (do not also run `npm run server`).
5. Open http://localhost:5173 in Chrome or another modern browser.

The login screen opens first. Click **Create account**, enter your name, email address and a password (at least eight characters), confirm the password and submit. Sign-up opens the dashboard. Log out and sign in again with the same email and password. The built-in fictional sample works after login, with no API key and no npm installation. If port 5173 is occupied, stop your old project's terminal using Ctrl+C. Alternatively copy `.env.example` to `.env` and change `PORT`; use the URL shown in the terminal.

### Updating from the previous corrected ZIP

Keep your old folder unchanged. Extract this ZIP into a new folder. Copy your own `.env` file from the old project into the new folder (not `.env.example`), keeping the API key private. The Homebrew tools you already installed remain available; no need to reinstall them. Old guest preferences/history remain in the original browser storage, and are not automatically imported into newly created accounts. Use only one server on port 5173 at a time.

### Local authentication

- The new login and signup screens use real server-side account checks. Credentials are persisted in `.nyaya-data/accounts.json` with salted scrypt password hashes; do not delete that directory if you want to retain accounts. Never share or commit it. Run only one server per account directory.
- Sessions use random tokens and HttpOnly, SameSite=Strict cookies. Sessions expire after 12 hours or when the server stops; accounts remain. Logout invalidates the current session and its generated audio links. Other devices can still use unguessable audio links before expiry or revocation, without logging in. The workspace and processing APIs remain local-only and require login.
- Profile display name, language, reminder notes and anonymous history labels are scoped by local account ID in browser storage; they are not encrypted or synchronized, and are not secure against people with access to the same browser/OS account. Full text and results remain in the current tab. Use fictional/anonymized data only.
- No cloud authentication, verified email, password recovery or production identity verification is included. Use a unique demo password, not a password from another service. The server is designed for a single local machine; do not expose it to the public internet. For production, use a managed authentication provider, HTTPS and private storage.

## 2. Try all core features without an API key

- Dashboard → Try fictional bail order → Generate explanation.
- Translation → বাংলা or हिन्दी → Translate current explanation.
- Audio & QR → check the fictional/anonymized sharing box → Generate audio & QR. Press play or download the actual WAV. Open player to test the QR destination on the computer.
- Legal Assistant → ask “When is the hearing?” or “What is the bond amount?”. The offline sample uses explicitly labelled keyword-based Q&A. For general questions on arbitrary documents, use Gemini.
- Bail Tracker → save a date and a non-confidential note. Profile/Settings and history use account-scoped local browser storage.

The fictional sample is deliberately pretranslated in all three languages and includes bundled synthesized WAV files so the demo does not depend on a network or TTS installation. The audio files are generated with an offline synthetic voice, not human narration. They are not real prisoner records. Use the built-in sample for a reliable no-key demo.

## 3. Enable PDF, scanned PDF, OCR and general audio generation

For macOS with Homebrew already installed, open a separate terminal and run:

```bash
brew install poppler tesseract tesseract-lang espeak-ng
```

If `brew` is not installed, follow the official instructions at https://brew.sh/ (your macOS version must be supported). Restart VS Code if the tools are not found, then restart NYAYA AI. Settings → Refresh checks will show the detected programs.

For Debian/Ubuntu (including WSL), use:

```bash
sudo apt update
sudo apt install poppler-utils tesseract-ocr tesseract-ocr-ben tesseract-ocr-hin espeak-ng
```

On other platforms, install the equivalent Poppler, Tesseract with `eng`, `ben`, `hin` data, and eSpeak NG binaries and ensure they are on PATH. Check `pdftotext -v`, `tesseract --list-langs`, and `espeak-ng --version`.

Upload Document → choose the original document's OCR language, then browse a file. Digital PDFs are parsed locally; pages with little text are rasterized and OCR'd. Image OCR supports English, Bengali, Hindi, or mixed. Review/correct extracted text before generating an explanation. Use the sample PDF and sample scan provided in the UI or `demo/`. Limits: 15 MB, 20 PDF pages, 30,000 text characters, and 5,000 characters per generated audio file. Split large documents. OCR does not guarantee accurate recognition, especially handwriting or complex scripts. You can always paste text or upload TXT without installing these utilities.

## 4. Enable general-document AI and translation

The demo's pretranslated fictional example does not need a key; arbitrary-document AI does.

1. Go to https://aistudio.google.com/apikey and create your own Gemini API key.
2. In VS Code, copy `.env.example` to `.env` in the project root (the folder containing package.json). On Mac you can run `cp .env.example .env`.
3. Open `.env`, paste your own key after `GEMINI_API_KEY=` and save. Do not share it or include it in screenshots or Git.
4. `GEMINI_MODEL=gemini-3.5-flash-lite` is the current default; model access depends on your account. If unavailable, choose an accessible text-generation model from AI Studio and update the value. Documentation: https://ai.google.dev/gemini-api/docs/models
5. Stop the old server with Ctrl+C and run `npm run dev` again.
6. Check Settings. "Configured" means the key exists, not that it has been validated. Upload or paste a fictional/anonymized document, tick the Gemini consent checkbox, and generate an explanation. Translation is now a separate action, not just a language selector. AI Q&A uses the selected source. API quotas, billing, network access, and model availability may affect requests. The app displays actionable errors and never substitutes fake results for arbitrary documents.

## 5. Scan audio QR from a phone

By default the server listens only on localhost. A QR pointing to localhost will work on the same computer but not a phone.

1. Connect the laptop and phone to the same **trusted private Wi-Fi**.
2. Stop the server (Ctrl+C) and run `npm run share` instead of `npm run dev`.
3. Open `http://localhost:5173` on your computer, generate a new explanation and then a new audio QR. The link now uses the computer's LAN IP address.
4. Scan with the phone camera; open the generated audio player and press play. Keep the laptop server running. Allow Node inbound connections on your private network if your firewall prompts you. Guest networks, hotspot isolation, VPNs, and firewalls can prevent access.
5. If the auto-detected IP is wrong, set `PUBLIC_BASE_URL=http://YOUR-LAPTOP-LAN-IP:5173` in `.env`, restart in share mode and generate again. Do not expose this server to the public internet. Remote devices can access only unguessable audio/QR/player routes; they cannot access the local workspace or AI API. Audio links expire after one hour, can be revoked, and are held in memory only. Anyone with the link can listen, so use fictional or anonymized material only. QR generation creates a real URL, not the explanation text.

## 6. Tests and limitations

Run `npm test` from the project folder (no package installation needed). See `TEST-RESULTS.txt` for the test results from the development environment. The test suite starts separate servers on ports 5198 and 5199 with temporary account databases, and exercises authentication and the offline workflow. Tests for optional local native tools are skipped if those tools are unavailable. Front-end JavaScript was syntax-checked, and static assets and backend endpoints were tested. Browser UI automation was attempted but blocked by the environment’s administrator policy; interactive login on your own browser still needs a smoke test. See TEST-RESULTS.txt for the exact test coverage. Live Gemini calls were not tested because no key was provided and external network access was unavailable. Actual scanning on a phone and macOS-specific installations must be verified on your own devices.

- This edition includes local authentication. No Supabase, cloud storage, court integration, push notifications or production access control are included.
- History persists anonymous labels, analysis date and language; full text/results are held only in the current browser tab, not stored as confidential records across sessions. User-entered reminder notes and profile names persist locally, so avoid identifying information.
- OCR temp files are cleaned up after normal requests. Audio files for generated documents are held in server memory; short-lived local temp files are removed after normal generation. A crash may leave temporary files on disk. This is not certified secure storage.
- General text processing sends text to Gemini only after consent. Do not use real confidential legal documents or personal information. Free-tier data handling and provider conditions may differ by account.
- AI is not a lawyer; translations and summaries can be wrong. Verify original documents with a qualified lawyer. The offline sample and demo Q&A are not legal advice.

## Project structure

```
index.html            HTML entry
public/app.js         interactive front end
public/styles.css     original blue theme, adjusted
server/index.js       HTTP server, OCR, Gemini, speech, audio and QR routes
server/auth.js        Local account and session management
public/login.html     Login and signup screen
public/login.js       Authentication form logic
public/login.css      Login styling
tests/auth.test.js    Authentication tests
.nyaya-data/          Created at runtime; private local accounts (do not share)
vendor/QRCode/        bundled MIT-licensed QR generator
vendor/LICENSE        license notice
demo/                 fictional source, PDF, scan and sample audio
tests/api.test.js      automated integration tests
.env.example          safe API configuration template
TEST-RESULTS.txt      recorded checks
```

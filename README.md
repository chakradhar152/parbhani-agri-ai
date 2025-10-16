# Notes Wala CAET Parbhani

This repository is a GitHub-ready project for **Notes Wala — CAET Parbhani**.
It includes a frontend (public/) and a Node.js backend (server.js) with demo Firebase + OpenAI integration.

## Structure
```
NotesWala-CAET-Parbhani/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── server.js
├── package.json
├── .env.example
└── README.md
```

## Quick start (local)
1. Copy `.env.example` to `.env` and fill your values:
   - `OPENAI_API_KEY` (from OpenAI)
   - `ADMIN_UPLOAD_TOKEN` (choose a secret token)
   - `FIREBASE_BUCKET` (optional, for Firebase Storage)
2. Place your `serviceAccountKey.json` (from Firebase Console) in project root if you want Firebase features.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start server:
   ```bash
   npm start
   ```
5. Open `http://localhost:3000` in browser.

## Deploy to Render
1. Push repository to GitHub.
2. Create a new Web Service on Render and connect to the repo.
3. In Render Environment variables add:
   - `OPENAI_API_KEY`
   - `ADMIN_UPLOAD_TOKEN`
   - `FIREBASE_BUCKET` (if used)
4. Deploy. Render will run `npm start` by default.

## Security notes
- Never put `OPENAI_API_KEY` or Firebase service account JSON in public commits.
- Use Firebase Authentication and server-side token verification for production admin endpoints.

If you want, I can:
- Deploy this repository to Render for you (you'll need to provide `OPENAI_API_KEY` in Render environment and serviceAccount JSON for Firebase).
- Or provide step-by-step screenshots for Render setup.

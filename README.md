# LearNex AI — Final No-Src Version

This version intentionally has NO `src` folder. All frontend files are at the repository root.

## Files

- `index.html`
- `main.jsx`
- `style.css`
- `server.js`
- `package.json`
- `vite.config.js`
- `.env.example`

## Render

Root Directory: leave empty.

Build Command:
`npm install && npm run build`

Start Command:
`npm start`

Environment Variable:
`GEMINI_API_KEY` = your Google Gemini API key.

## Gemini model

This build uses the current stable Gemini 3.6 Flash model ID:
`gemini-3.6-flash`

The server uses the Gemini Interactions API and keeps the API key on the server.

## UI

Includes the requested rounded LearNex interface, triangular three-circle logo, rounded suggestion chips with plus icons, rounded chat composer with plus/attachment, microphone and send buttons, typing indicator, Bengali/English educational behavior, and a large left side drawer opened by the hamburger button.


### Mobile UI
Responsive mobile-first layout. Visible UI does not name a specific language; the assistant can still reply in the user's language based on their message.


See `REQUIREMENTS.md` for the complete project requirements and final verification checklist.

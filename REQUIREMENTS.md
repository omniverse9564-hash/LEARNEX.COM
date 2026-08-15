# LearNex AI — Complete Requirements and Final Verification

This document records the requirements carried forward from the project work.

## 1. AI purpose
- LearNex AI is an educational assistant for a website.
- Main focus: education.
- Priority subject: Mathematics, with careful step-by-step solutions.
- Also cover Science, Chemistry, Geography, and History.
- Coding ability is not required as a core feature.
- The assistant should communicate in English or Bengali based on the language used by the user.
- The UI must NOT display a Bengali-language label or Bengali-language wording before the user uses Bengali.
- If the user writes in Bengali, the AI should answer naturally in Bengali.
- If the user writes in English, the AI should answer in English.
- Answers should be clean and should not contain decorative Markdown symbols such as #, *, bullet symbols, backticks, or code fences.

## 2. Main UI design
- Mobile-first and responsive.
- Smooth, clean, rounded interface.
- White/very-light background with soft shadows and rounded cards.
- Header with hamburger menu, LearNex AI branding, educational-assistant status, and Clear button.
- Large welcome area similar to the supplied reference design.
- Rounded suggestion chips with plus icons.
- Assistant message area with rounded response bubbles.
- Fixed rounded chat composer at the bottom.

## 3. Chat composer
- Plus button on the left.
- Microphone/voice button.
- Send button.
- Rounded input field.
- Enter sends a message; Shift+Enter creates a new line.
- Voice input uses browser Speech Recognition when available.
- Plus opens the device file picker for an attachment selection.
- Composer is sized for mobile touch use.

## 4. LearNex logo
- Three circles only.
- Circles form a clean triangular arrangement:
  one centered on top, two aligned below.
- The three circles must remain fixed and symmetrical; no drifting or irregular placement.
- The same logo is used in the header, drawer, and assistant messages.

## 5. Navigation / side menu
- Hamburger opens a large left-side drawer.
- Drawer slides in smoothly.
- Background overlay closes it when tapped.
- Drawer contains LearNex branding and New session / Clear chat actions.
- This must be a real side drawer, not a tiny floating menu.

## 6. Backend and deployment
- No `src` folder.
- All frontend files are at repository root.
- Render Root Directory must remain empty.
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Gemini API key is supplied through the `GEMINI_API_KEY` environment variable.
- API key stays on the server and is not exposed in frontend code.

## 7. Gemini model/API
- Use Gemini 3.6 Flash: `gemini-3.6-flash`.
- Use the Gemini Interactions API.
- Continue conversations with `previous_interaction_id`.
- Do not use deprecated `temperature`, `top_p`, or `top_k` sampling parameters.
- Use `thinking_level` rather than the old thinking-budget parameter.

## 8. Previous errors explicitly corrected
- React dependency missing: fixed by including `react` and `react-dom` in dependencies.
- Incorrect `src` nesting: removed; `main.jsx` and `style.css` are at repository root.
- Vite could not resolve `/src/main.jsx`: fixed by using root `index.html` and root `main.jsx`.
- Old unavailable Gemini 2.5 Flash model reference: replaced with `gemini-3.6-flash`.
- UI CSS changes not appearing: the final package contains the complete root `style.css`.
- Missing plus/microphone/send controls: included directly in `main.jsx`.
- Unstable three-circle logo: replaced with fixed inline SVG circles.
- Small floating menu issue: replaced with a large left-side drawer.
- Mobile layout issues: responsive CSS added for small screens.
- Accidental visible Bengali-language UI wording: removed from the visible frontend copy.

## 9. Final root files
- `.env.example`
- `README.md`
- `REQUIREMENTS.md`
- `index.html`
- `main.jsx`
- `style.css`
- `server.js`
- `package.json`
- `vite.config.js`

There is intentionally NO `src` directory.

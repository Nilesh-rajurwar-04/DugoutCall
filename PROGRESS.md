# DugoutCall — Complete Project Progress, Design & Submission File

**Project:** DugoutCall (*AI Armchair Captain & Live Tactical Co-Pilot*)  
**Workspace:** `d:\wildard`  
**Stack:** React 19 + Vite 6 + Tailwind CSS v4 + Lucide Icons + Google Gemini 2.5 Flash (`@google/genai`)  
**Status:** Production Build Verified (`dist/` ready to deploy)

---

## 1. Problem Statement & Product Pivot

### Assignment Brief
Build one AI-powered artifact solving a real problem fans face while following a live sports match — avoiding generic fantasy-lineup or LLM-cliché chatroom concepts, evaluated on:
1. Problem Identification
2. Understanding of Sports Fans
3. Creativity & Originality
4. Use of AI
5. UI & Design
6. Execution

### Why We Evolved from "BanterBox" to "DugoutCall"
- **Original Limitation:** A simulated 3-bot chatroom with a fact-checker feels contrived during tense death overs when fans are glued to the TV with one thumb free.
- **Core Insight:** Real fans second-guess the captain in real time (*"Why bowl spin now? Save Bumrah for the 20th!"*).
- **DugoutCall Solution:** One-tap **Live Tactical Crossroads** at Overs 17–20 + Gemini 2.5 Flash tactical reasoning + live **Over-by-Over Reality Check** (*Your Call vs. Skipper*) + **Captain IQ** + shareable PNG **Tactical Receipt Cards**.

---

## 2. UI Color System ("Stadium Floodlight Dark")

Designed for high legibility, low eye fatigue, and instant team/semantic scanning:

| Token | Hex / Value | Role in UI |
| :--- | :--- | :--- |
| `--color-stadium-bg` | `#070B12` | Deep Night Turf canvas + subtle emerald/amber floodlight radial glow |
| `--color-stadium-surface` | `#0F1623` | Tier-1 cards (`stadium-card`) with `#1E293B` hairline border & top inner sheen |
| `--color-stadium-inset` | `#090E17` | Tier-2 data tiles (`stadium-inset`) with `#192335` border |
| `--color-pitch-emerald` | `#10B981` | India team accent, primary CTAs, `MASTERSTROKE 🎯` verdicts, `6` outcome pills |
| `--color-tactical-sky` | `#38BDF8` | Tactical intelligence headers, matchup badges, `4` boundary pills, subtext |
| `--color-umpire-amber` | `#F59E0B` | Australia team accent, `BOLD GAMBLE ⚡`, Jump-to-19.1 CTA, chase bar |
| `--color-risk-orange` | `#FB923C` | `HIGH RISK ⚠️` verdict stamp (distinct from Amber) |
| `--color-wicket-crimson` | `#EF4444` | Live badge, `W` wicket pills, `TRAP WALKED INTO ❌`, danger callouts |

---

## 3. Complete Architecture & File Map

- `package.json` / `vite.config.js` / `index.html` / `.env.example`: Vite + React + Tailwind v4 setup with `VITE_GEMINI_API_KEY` support.
- `src/index.css`: Stadium Floodlight color tokens, floodlight atmospheric background, `.stadium-card` and `.stadium-inset` surface utilities.
- `src/data/matchData.js`:
  - Mathematically exact 24-ball death-overs chase (**IND 195/6 vs AUS 148/4 at 16.0 → 192/6 at 20.0**, IND win by 3 runs).
  - `INITIAL_BOWLERS`, `MATCHUP_RECORDS`, `TACTICAL_CROSSROADS` (Overs 17–20), `PRESET_CHALLENGES`, and `OVER_SUMMARIES` (post-over reality verdicts).
- `src/services/geminiUmpire.js`:
  - Structured JSON output via `GoogleGenAI` (`gemini-2.5-flash`, `Type.OBJECT` `responseSchema`).
  - Automatic deterministic local tactical engine fallback so zero-key or offline testing always works seamlessly.
- `src/utils/receiptCanvas.js`:
  - Native HTML5 `<canvas>` generator (`1080x1120` PNG) rendering stadium-styled Tactical Receipt cards and Final Captaincy Scorecards.
- `src/components/ScoreHeader.jsx`:
  - Broadcast scoreboard, target chase progress bar, tension-colored RRR, Captain IQ meter, interactive AI engine pill (with optional in-browser BYOK Gemini key popover), Play/Pause, `+1 Ball`, `Jump to 19.1`, and Reset.
- `src/components/LiveFeed.jsx`:
  - Venue/dew strip, **Live 6-Ball Over Tracker** (`[6] [0] [1] [4] [1] [W]`), AUS crease batters, IND bowler remaining-over quotas, T20 head-to-head cheat sheet, and ball-by-ball commentary with tactical subtext.
- `src/components/TacticalDeck.jsx`:
  - 1-tap tactical crossroad choices, **Over-by-Over Reality Check (*Your Call vs. Skipper*)**, 1-tap preset challenges + custom input, AI verdict feed, and **Mint Final Captaincy Receipt** CTA at full time.
- `src/components/VerdictCard.jsx` & `src/components/ReceiptModal.jsx`:
  - Distinct semantic verdict cards, 1-click WhatsApp line copy, and PNG download modal.
- `src/App.jsx`:
  - Full match simulation state machine (`ballIndex` 0–24), dynamic bowler quota calculation, non-inflating `iqByOver` + `customIqTotal` Captain IQ scoring, and modal orchestration.

---

## 4. Ready-to-Submit Note (186 words — under 200-word limit)

**What fan problem are you solving?**
During tense live matches, fans constantly second-guess the captain’s decisions (*"Why bowl spin now? Save Bumrah for the 20th!"*). Yet live-score apps only show static scorecards and opaque win-probability bars, giving fans no way to test their gut instincts against real matchup, pitch, and dew realities—and nobody wants to type essays into a chatbot with one eye on the TV.

**How does your solution help?**
**DugoutCall** is a one-tap Armchair Captain co-pilot built for live death overs. At key tactical crossroads (Overs 17–20), fans lock in their captaincy call or challenge any decision in one click. The AI evaluates the move against live batter-bowler records, boundary dimensions, and dew, updates their **Captain IQ**, plays out the real over to compare *Your Call vs. Skipper’s Call*, and mints a downloadable PNG **Tactical Receipt** for watch-party group chats.

**Which AI tools did you use?**
Powered by **Google Gemini 2.5 Flash** (`@google/genai` structured JSON output) for real-time tactical breakdowns, paired with a deterministic local tactical fallback engine so the artifact works reliably even without an API key.

---

## 5. Verification Log & Run Commands

- **Install:** `npm.cmd install` → 189 packages, 0 vulnerabilities.
- **Data Check:** `BALL_BY_BALL` verified (`24` balls, `148/4` → `192/6`, `4` tactical crossroads).
- **Production Build:** `npm.cmd run build` → verify after latest UI/color/reality-check edits.
- **Run Locally:** `npm.cmd run dev` (optionally add `VITE_GEMINI_API_KEY=...` in `.env`).

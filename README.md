# IRON LEDGER — Daily Engineering Accountability

A dark, moody RPG / Soulslike-inspired **Daily Engineering Accountability** quest log built with **Next.js (App Router), TypeScript, and Tailwind CSS**. Designed to be completed in under 60 seconds every night—desktop or mobile—while keeping your **Google Sheet** as the single source of truth via a deployed **Google Apps Script Web App**.

- **Repository:** `https://github.com/mehul-raj-garg/DAILY-LOG.git`
- **Target Google Sheet:** [Daily Engineering Log Sheet](https://docs.google.com/spreadsheets/d/1B0kOU3ZHSPXo5k91NJSOEidstXZZyT1nDXk7jzHDXFE/edit)

---

## Features

- **Under-60s Daily Quest Form:**
  - Time worked chips (`0h` Rest / Missed Day, `1h`, `2h`, `3h+`)
  - Multi-select quest tags (`AutoForge-ML`, `INTERVALS`, `Technical foundations`, `Academics / DSA`)
  - What exactly did you do? *(required for `>0h`)*
  - Quest Reward / Loot Claimed *(accomplished)*
  - Boss / Debuff Encountered *(optional blockers)*
  - Automatic date (`YYYY-MM-DD`) and timestamp attachment
- **Gamification & Tactical HUD:**
  - **XP & Leveling:** `0h` = 0 XP · `1h` = 50 XP · `2h` = 120 XP · `3h+` = 200 XP
  - **Ranks:** `Novice` → `Apprentice` → `Engineer` → `Architect` → `Grandmaster`
  - **Quest Flame & Streaks:** Active consecutive-day streak (`>= 1h` logged) + **Best Streak** badge
  - **Category Mastery Bars:** Separate XP, hours, rank, and neglect alerts across all 4 tracks
  - **Ember Calendar (Heatmap):** 30D / 60D / 90D intensity grid with hover inspector
  - **Quest Chronicle:** Filterable history feed (by category or rest days) + offline pending retry queue
  - **Quest Complete Confirmation:** Dark-fantasy completion modal with `+XP gained`, updated streak, level-up badge, and grounded motivational line
- **Server-Side Google Sheets Sync:**
  - `APPS_SCRIPT_URL` and `APPS_SCRIPT_SECRET` stay strictly server-side behind `/api/logs`
  - Built-in localStorage fallback queue with manual **Retry** if the network or sheet write fails
  - Optional one-click **Sample Preview** mode when `.env.local` is not configured yet

---

## 1. Local Setup

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` with your deployed Google Apps Script Web App values:

```env
APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
APPS_SCRIPT_SECRET=your_shared_secret_token_here
```

> **Security:** Never commit `.env.local` and never prefix these variables with `NEXT_PUBLIC_`.

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 2. One-Time Google Apps Script Web App Setup

No Google Cloud Service Account is required. Use the included script in [`apps-script/Code.gs`](./apps-script/Code.gs):

1. Open your [Target Google Sheet](https://docs.google.com/spreadsheets/d/1B0kOU3ZHSPXo5k91NJSOEidstXZZyT1nDXk7jzHDXFE/edit).
2. Click **Extensions → Apps Script**.
3. Replace the contents of `Code.gs` with [`apps-script/Code.gs`](./apps-script/Code.gs).
4. In Apps Script, open **Project Settings → Script Properties** and add:
   - `APPS_SCRIPT_SECRET` → a strong random token (must match `.env.local`).
   - *(Optional)* `SHEET_NAME` → exact tab name (defaults to the first sheet tab).
5. Click **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Authorize permissions when prompted, then copy the generated Web App URL (ending in `/exec`) into `APPS_SCRIPT_URL`.
7. First write automatically creates the header row if the sheet is empty:
   ```
   Date | Timestamp | Hours Worked | Category | What I Did | Accomplished | Blockers | XP Earned | Streak Count
   ```

> **Tip:** If you edit `Code.gs` later, deploy a **new version** via **Deploy → Manage deployments → Edit → New version** so the `/exec` URL picks up changes.

---

## 3. Backend API Contract (`/api/logs`)

### `GET /api/logs`
- Optional query param: `?limit=31` (integer `1..2000`)
- Proxies server-side to `${APPS_SCRIPT_URL}?token=${APPS_SCRIPT_SECRET}` (plus `&limit=...`)
- Returns:
  ```json
  {
    "ok": true,
    "count": 12,
    "logs": [
      {
        "Date": "2026-12-29",
        "Timestamp": "2026-12-29T18:30:00.000Z",
        "Hours Worked": "2h",
        "Category": "AutoForge-ML",
        "What I Did": "...",
        "Accomplished": "...",
        "Blockers": "...",
        "XP Earned": 120,
        "Streak Count": 4
      }
    ]
  }
  ```

### `POST /api/logs`
- Validates input, computes authoritative `xpEarned` from `hoursWorked`, and forwards JSON to `APPS_SCRIPT_URL` (following redirects):
  ```json
  {
    "token": "<APPS_SCRIPT_SECRET>",
    "date": "YYYY-MM-DD",
    "hoursWorked": "2h",
    "category": ["AutoForge-ML"],
    "whatIDid": "...",
    "accomplished": "...",
    "blockers": "...",
    "xpEarned": 120,
    "streakCount": 4
  }
  ```

---

## 4. Deploy to Vercel

1. Push this project to GitHub:
   ```bash
   git init
   git branch -M main
   git remote add origin https://github.com/mehul-raj-garg/DAILY-LOG.git
   git add .
   git commit -m "Initial commit: Iron Ledger daily accountability RPG"
   git push -u origin main
   ```
2. Import the repository in [Vercel](https://vercel.com).
3. Add Environment Variables in **Project Settings → Environment Variables**:
   - `APPS_SCRIPT_URL`
   - `APPS_SCRIPT_SECRET`
4. Deploy. Open the URL on your phone and **Add to Home Screen** for a native-feeling 30-second nightly check-in.

---

## 5. XP & Leveling Reference

| Hours Worked | Quest Tier | XP Earned | Streak Effect |
| --- | --- | --- | --- |
| `0h` | Rest / Missed | `0 XP` | Cleanly pauses/resets active streak |
| `1h` | Skirmish | `+50 XP` | Extends streak |
| `2h` | Expedition | `+120 XP` | Extends streak |
| `3h+` | Boss Raid | `+200 XP` | Extends streak |

- Level curve: Level `n → n + 1` requires `200 + (n - 1) × 80` XP.
- Rank thresholds: **Novice** (LVL 1), **Apprentice** (LVL 3), **Engineer** (LVL 6), **Architect** (LVL 10), **Grandmaster** (LVL 15).

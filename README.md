# Riversails Gym AI Coach

Mobile-first Progressive Web App (PWA) built with **Vite + React + TypeScript + Tailwind CSS**, custom-engineered around the audited equipment inside **Riversails Condominium Gym** (plus a toggleable **External / Full Commercial Gym** mode).

## Audited Riversails Equipment Inventory
- **Life Fitness Optima Dual Series (3 machines):** Multi-Press (Flat Chest / Incline / Overhead Shoulder), Lat Pulldown / Seated Row, Leg Extension / Seated Leg Curl (`15–195 lb` stack in `15 lb` / ~`6.8 kg` increments)
- **BH Fitness All-in-One Smith Machine + Dual-Cable Functional Trainer:** 16-position numbered twin pulley stacks, guided `15 kg` Smith bar + rubber Olympic plate pairs (`2.5, 5, 10, 20 kg`), multi-grip pull-up bar, rack-mounted dip bars, landmine pivot, V-bar, triceps rope, seated row V-handle, single D-handles, wide lat bar, short straight/EZ cable bar, and ankle strap
- **Free Weights & Benches:** Aspire `1–10 kg` vertical tower (`1 kg` steps), Gymost 3-tier dumbbell rack (`12–20 kg` in `2 kg` steps, `25 kg`, `30 kg` pairs), 2× adjustable benches, 2× stability balls, and floor mats
- **Cardio & Mobility Zone:** 5× Gymost Incline Treadmills, Gymost LED Stepmill / Stair Climber, HSR Ultra Foldable Rower, Gymost Upright & Recumbent Bikes, 2× Gymost Ellipticals, and Impulse IT7004 Assisted Stretch Trainer

## Features
- **72-Hour Fatigue & Daily Workout Recommender:** Tracks rolling 72-hour muscle recovery weighted by volume & RPE, recommends today's optimal split (Push / Pull / Legs / Upper / Lower / Full Body), and calculates double-progression weights rounded to exact available Riversails increments (with Warm-Up Ramp sets for compounds).
- **Dual-Panel Exercise Visuals & Full Encyclopedia:** Studio-lit **Start Position → Peak Contraction** PNG visuals in `public/exercises/` with automatic offline high-contrast biomechanical SVG fallbacks, plus 4-step numbered execution, exact seat/pulley/bench setup, common mistakes, and safety cues.
- **Real-Time "Swap / Busy" Alternatives:** Instant offline replacements grouped by open station, "Weight Occupied?" rep/tempo recalculator, and live **Ask AI Coach (`gemini-3.8-flash`)** floor-constraint solver.
- **One-Handed Set Logger & Google Sheets Sync:** Instant `localStorage` + IndexedDB offline persistence, floating Rest Timer with audio chime, post-workout AI coaching review (`gemini-3.8-flash`), Google Apps Script Web App sync (`Workout_Logs` + `AI_Feedback` tabs), and JSON/CSV backup/restore.

## Quick Start (Local & Phone Preview)
```bash
npm install
npm run dev
```
Open on your desktop at `http://localhost:5173/` or directly on your phone over the same Wi-Fi using the printed **Network** URL, then tap **Share → Add to Home Screen** (iOS) or **Install App** (Android).

## Environment Variables (Optional — also configurable inside **Gym & Sync** tab)
Copy `.env.example` to `.env`:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_SHEETS_WEBAPP_URL=https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec
```

## Automatic GitHub Pages Deployment
1. Create a GitHub repository and push this folder (`*.HEIC` and `*.MP4` reference files are excluded automatically by `.gitignore`):
   ```bash
   git init -b main
   git add .
   git commit -m "Initial build: Riversails Gym AI Coach PWA"
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. In GitHub → **Settings → Pages → Source**, select **GitHub Actions**.
3. *(Optional)* Add `VITE_GEMINI_API_KEY` and `VITE_SHEETS_WEBAPP_URL` under **Settings → Secrets and variables → Actions** — or paste them directly inside the app's **Gym & Sync** tab on your phone.

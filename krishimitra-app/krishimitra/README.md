# KrishiMitra — Smart Crop & Fertilizer Recommendation App

A mobile-first web app that helps farmers pick a crop and get fertilizer
recommendations with price, days-to-effect, and organic alternatives.

## Stack (matches the brief)
- **Frontend:** React + Vite + Tailwind CSS v4, mobile-first, bottom tab nav
- **Backend:** FastAPI (Python), JWT auth, bcrypt password hashing
- **Database:** SQLite (`backend/app/krishimitra.db`, created automatically)
- **ML:** scikit-learn RandomForest — one model for crop recommendation, one
  for fertilizer recommendation
- **Fertilizer master data:** `backend/ml/fertilizer_master.csv` (price, days
  to visible effect, organic alternative, application notes)

## ⚠️ About the Kaggle datasets
This was built in a sandboxed environment whose network allowlist covers
package registries (PyPI, npm, GitHub) but not `kaggle.com`, so the two
Kaggle datasets named in the brief couldn't be downloaded directly here.

To keep the ML pipeline real and working end-to-end, `backend/ml/generate_synthetic_data.py`
generates a synthetic dataset with **the exact same column names** as the
real Kaggle datasets, based on rough/illustrative agronomic ranges per crop.
The models are trained and genuinely working (crop model ~95% test accuracy,
fertilizer model ~73% on the synthetic data) — but they are not trained on
the real Kaggle data yet.

**To swap in the real data:** download the two CSVs from Kaggle yourself and
drop them into `backend/ml/` as:
- `crop_recommendation.csv` (columns: `N,P,K,temperature,humidity,ph,rainfall,label`)
- `fertilizer_recommendation.csv` (columns: `Soil_Type,Crop_Type,N,P,K,Moisture,Fertilizer`)

Then re-run:
```bash
cd backend/ml
python3 train_model.py
```
`train_model.py` automatically prefers the real CSVs over the synthetic ones
if it finds them.

## Running it locally

### Backend
```bash
cd backend
pip install -r requirements.txt
cd ml && python3 train_model.py && cd ..   # trains + saves the models
cd app
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Visit `http://localhost:5173`. The frontend reads the API URL from `.env`
(`VITE_API_URL`, defaults to `http://localhost:8000`).

## What's implemented
- Register / Login / Forgot Password (security question: favorite fruit,
  answer is bcrypt-hashed, not stored in plain text) + optional phone/email
  backup contact
- Crop selection grid with icons (12 crops)
- Optional soil N-P-K / pH / rainfall / moisture inputs, with regional
  averages used as a fallback when the farmer doesn't know their numbers
- ML-driven fertilizer recommendation, ranked by model confidence
- Fertilizer cards: price per kg/bag, days-to-visible-effect (shown as a
  growth-ring indicator), organic alternative, application notes
- Price disclaimer shown on every results screen
- History of past crop selections
- Thumbs up/down feedback loop per fertilizer, saved to the database
- Basic English / Hindi / Telugu toggle for navigation and key headings
  (`frontend/src/i18n.jsx` — small dictionary, easy to extend)
- Earthy green/brown/harvest-yellow visual style, large tap targets, icons
  over text, bottom tab bar

## What's intentionally NOT built (flagged, not silently skipped)
- **Weather widget:** needs a weather API key (e.g. OpenWeatherMap) this
  environment doesn't have. The dashboard has a clear slot to add it —
  wire it into `Dashboard.jsx` once you have a key.
- **Voice input/output:** out of scope for this pass; would use the Web
  Speech API on the frontend.
- **Offline mode / caching last recommendation:** not implemented; would use
  a service worker + IndexedDB.
- **Full multilingual coverage:** only nav + headline strings are
  translated so far, not every screen.
- **Government scheme info:** flagged as nice-to-have in the brief, not built.

## Security notes
- Passwords and the security-question answer are both bcrypt-hashed.
- JWT secret is read from `KRISHIMITRA_SECRET` env var in production —
  change the default dev value in `backend/app/auth.py` before deploying.
- CORS is wide open (`allow_origins=["*"]`) for local development — restrict
  this to your real frontend origin before deploying.

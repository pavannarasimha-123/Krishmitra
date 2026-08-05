import os
import sys
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from database import get_db, init_db
from auth import hash_value, verify_value, create_token, get_current_user

ML_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "ml")

app = FastAPI(title="KrishiMitra API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://krishimitra-app.onrender.com"],  # tighten to your real frontend origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- Load ML artifacts + fertilizer master data at startup ----------
crop_model = joblib.load(os.path.join(ML_DIR, "crop_model.pkl"))
fert_model = joblib.load(os.path.join(ML_DIR, "fertilizer_model.pkl"))
soil_encoder = joblib.load(os.path.join(ML_DIR, "soil_encoder.pkl"))
crop_encoder = joblib.load(os.path.join(ML_DIR, "crop_encoder.pkl"))
fert_master = pd.read_csv(os.path.join(ML_DIR, "fertilizer_master.csv"))

KNOWN_CROPS = sorted(fert_master["crop_type"].unique().tolist())
KNOWN_SOILS = sorted(soil_encoder.classes_.tolist())

# Regional average fallback values (approximate, used when a farmer doesn't
# know their soil test numbers)
REGIONAL_DEFAULTS = dict(N=80, P=40, K=40, ph=6.5, moisture=45)


@app.on_event("startup")
def on_startup():
    init_db()


# ---------------------- Schemas ----------------------
class RegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=8)
    security_answer: str = Field(min_length=1)
    phone_or_email: Optional[str] = None
    preferred_language: Optional[str] = "en"


class LoginRequest(BaseModel):
    username: str
    password: str


class ForgotPasswordCheckRequest(BaseModel):
    username: str
    security_answer: str


class ResetPasswordRequest(BaseModel):
    username: str
    security_answer: str
    new_password: str = Field(min_length=8)


class RecommendRequest(BaseModel):
    crop: str
    soil_type: Optional[str] = None
    N: Optional[float] = None
    P: Optional[float] = None
    K: Optional[float] = None
    ph: Optional[float] = None
    rainfall: Optional[float] = None
    moisture: Optional[float] = None


class FeedbackRequest(BaseModel):
    fertilizer_name: str
    crop: str
    worked: bool
    notes: Optional[str] = None


# ---------------------- Auth routes ----------------------
@app.post("/api/register")
def register(req: RegisterRequest):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT id FROM users WHERE username = ?", (req.username,))
    if cur.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Username already taken")

    pw_hash = hash_value(req.password)
    # normalize the security answer (case/whitespace) before hashing so
    # recovery isn't defeated by trivial formatting differences
    answer_hash = hash_value(req.security_answer.strip().lower())

    cur.execute(
        "INSERT INTO users (username, password_hash, security_answer_hash, phone_or_email, preferred_language) "
        "VALUES (?, ?, ?, ?, ?)",
        (req.username, pw_hash, answer_hash, req.phone_or_email, req.preferred_language),
    )
    conn.commit()
    user_id = cur.lastrowid
    conn.close()
    token = create_token(user_id, req.username)
    return {"token": token, "username": req.username}


@app.post("/api/login")
def login(req: LoginRequest):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE username = ?", (req.username,))
    user = cur.fetchone()
    conn.close()
    if not user or not verify_value(req.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    token = create_token(user["id"], user["username"])
    return {"token": token, "username": user["username"]}


@app.post("/api/forgot-password/verify")
def forgot_password_verify(req: ForgotPasswordCheckRequest):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE username = ?", (req.username,))
    user = cur.fetchone()
    conn.close()
    if not user or not verify_value(req.security_answer.strip().lower(), user["security_answer_hash"]):
        raise HTTPException(status_code=400, detail="That answer doesn't match our records")
    return {"verified": True}


@app.post("/api/forgot-password/reset")
def forgot_password_reset(req: ResetPasswordRequest):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE username = ?", (req.username,))
    user = cur.fetchone()
    if not user or not verify_value(req.security_answer.strip().lower(), user["security_answer_hash"]):
        conn.close()
        raise HTTPException(status_code=400, detail="That answer doesn't match our records")
    new_hash = hash_value(req.new_password)
    cur.execute("UPDATE users SET password_hash = ? WHERE id = ?", (new_hash, user["id"]))
    conn.commit()
    conn.close()
    return {"reset": True}


# ---------------------- Reference data ----------------------
@app.get("/api/crops")
def list_crops():
    return {"crops": KNOWN_CROPS}


@app.get("/api/soil-types")
def list_soil_types():
    return {"soil_types": KNOWN_SOILS}


# ---------------------- Recommendation ----------------------
@app.post("/api/recommend")
def recommend(req: RecommendRequest, user=Depends(get_current_user)):
    crop = req.crop.strip().lower()
    if crop not in KNOWN_CROPS:
        raise HTTPException(status_code=400, detail=f"Unknown crop '{req.crop}'")

    soil_type = req.soil_type if req.soil_type in KNOWN_SOILS else KNOWN_SOILS[0]
    n_val = req.N if req.N is not None else REGIONAL_DEFAULTS["N"]
    p_val = req.P if req.P is not None else REGIONAL_DEFAULTS["P"]
    k_val = req.K if req.K is not None else REGIONAL_DEFAULTS["K"]
    moisture = req.moisture if req.moisture is not None else REGIONAL_DEFAULTS["moisture"]
    used_defaults = req.N is None or req.P is None or req.K is None

    soil_enc_val = soil_encoder.transform([soil_type])[0]
    crop_enc_val = crop_encoder.transform([crop])[0] if crop in crop_encoder.classes_ else 0

    X = pd.DataFrame([{
        "Soil_Type_enc": soil_enc_val,
        "Crop_Type_enc": crop_enc_val,
        "N": n_val, "P": p_val, "K": k_val, "Moisture": moisture,
    }])
    predicted_fert = fert_model.predict(X)[0]

    # pull enrichment data (price, days-to-effect, organic alt) for the top
    # prediction plus any other master-data rows for this crop, ranked by
    # model confidence when available
    proba = dict(zip(fert_model.classes_, fert_model.predict_proba(X)[0]))
    crop_rows = fert_master[fert_master["crop_type"] == crop]

    candidates = crop_rows.copy()
    candidates["confidence"] = candidates["fertilizer_name"].map(proba).fillna(0.0)
    candidates = candidates.sort_values("confidence", ascending=False)

    if candidates.empty:
        raise HTTPException(status_code=404, detail="No fertilizer data available for this crop yet")

    recommendations = []
    for _, row in candidates.iterrows():
        recommendations.append({
            "fertilizer_name": row["fertilizer_name"],
            "price_per_kg": row["price_per_kg"],
            "price_per_bag_50kg": row["price_per_bag_50kg"],
            "days_to_visible_effect": row["days_to_visible_effect"],
            "organic_alternative": row["organic_alternative"],
            "application_notes": row["application_notes"],
            "is_top_pick": row["fertilizer_name"] == predicted_fert,
        })

    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO crop_selections (user_id, crop, n_value, p_value, k_value, ph_value, rainfall_value, soil_type) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (int(user["sub"]), crop, n_val, p_val, k_val, req.ph, req.rainfall, soil_type),
    )
    conn.commit()
    conn.close()

    return {
        "crop": crop,
        "soil_type_used": soil_type,
        "used_regional_defaults": used_defaults,
        "top_pick": predicted_fert,
        "recommendations": recommendations,
        "price_disclaimer": "Prices are indicative market averages and vary by region and season.",
    }


@app.get("/api/history")
def history(user=Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        "SELECT crop, soil_type, created_at FROM crop_selections WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
        (int(user["sub"]),),
    )
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()
    return {"history": rows}


@app.post("/api/feedback")
def submit_feedback(req: FeedbackRequest, user=Depends(get_current_user)):
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO feedback (user_id, fertilizer_name, crop, worked, notes) VALUES (?, ?, ?, ?, ?)",
        (int(user["sub"]), req.fertilizer_name, req.crop, int(req.worked), req.notes),
    )
    conn.commit()
    conn.close()
    return {"saved": True}


@app.get("/api/health")
def health():
    return {"status": "ok"}

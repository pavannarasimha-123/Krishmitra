"""
Generates synthetic training data that mirrors the schema of the two Kaggle
datasets referenced in the spec:

1. Crop Recommendation Dataset (N, P, K, temperature, humidity, ph, rainfall -> label)
2. Fertilizer Recommendation Dataset (soil type, crop type, N, P, K, moisture -> fertilizer)

NOTE: This sandbox's network is restricted to package registries (pypi, npm, github)
and cannot reach kaggle.com. Rather than block on that, this script builds a
statistically reasonable synthetic stand-in with the exact same column names as the
real datasets, so `train_model.py` and the rest of the pipeline run end-to-end today.

TO USE THE REAL DATA: download the two CSVs from Kaggle yourself and drop them in
this `ml/` folder as `crop_recommendation.csv` and `fertilizer_recommendation.csv`
(same column names as below) — `train_model.py` will use them automatically instead
of the synthetic files if they're present.
"""
import numpy as np
import pandas as pd

rng = np.random.default_rng(42)

CROPS = ["rice", "wheat", "maize", "cotton", "sugarcane", "mungbean",
         "banana", "mango", "grapes", "coffee", "coconut", "jute"]

SOIL_TYPES = ["Sandy", "Loamy", "Clayey", "Black", "Red"]

# Approximate agronomic ranges per crop for (N, P, K, temp, humidity, ph, rainfall)
# Rough/illustrative ranges, not authoritative agronomy data.
CROP_PROFILES = {
    "rice":      dict(N=(80,120), P=(35,60),  K=(35,55),  temp=(22,32), hum=(70,90), ph=(5.5,7.0), rain=(150,300)),
    "wheat":     dict(N=(60,100), P=(30,60),  K=(20,40),  temp=(12,25), hum=(45,65), ph=(6.0,7.5), rain=(50,120)),
    "maize":     dict(N=(70,110), P=(35,60),  K=(25,45),  temp=(18,30), hum=(50,70), ph=(5.8,7.2), rain=(60,150)),
    "cotton":    dict(N=(60,100), P=(30,55),  K=(30,55),  temp=(21,34), hum=(40,65), ph=(5.8,8.0), rain=(60,120)),
    "sugarcane": dict(N=(90,140), P=(40,70),  K=(40,70),  temp=(21,35), hum=(60,85), ph=(6.0,7.5), rain=(100,200)),
    "mungbean":  dict(N=(20,40),  P=(35,60),  K=(15,30),  temp=(25,35), hum=(60,80), ph=(6.2,7.2), rain=(40,90)),
    "banana":    dict(N=(80,120), P=(60,90),  K=(180,220),temp=(23,32), hum=(70,90), ph=(6.0,7.0), rain=(100,200)),
    "mango":     dict(N=(15,35),  P=(15,35),  K=(25,45),  temp=(24,35), hum=(45,65), ph=(5.5,7.5), rain=(60,150)),
    "grapes":    dict(N=(15,25),  P=(120,140),K=(190,210),temp=(15,30), hum=(55,75), ph=(6.0,7.0), rain=(30,80)),
    "coffee":    dict(N=(90,120), P=(15,35),  K=(25,45),  temp=(18,28), hum=(60,80), ph=(6.0,7.0), rain=(150,250)),
    "coconut":   dict(N=(20,40),  P=(15,35),  K=(30,50),  temp=(25,34), hum=(70,90), ph=(5.5,7.0), rain=(120,250)),
    "jute":      dict(N=(60,100), P=(35,55),  K=(35,55),  temp=(23,33), hum=(70,90), ph=(6.0,7.0), rain=(140,220)),
}

FERTILIZERS_BY_CROP = {
    "rice": ["Urea", "DAP", "MOP"],
    "wheat": ["Urea", "DAP", "SSP"],
    "maize": ["Urea", "DAP", "MOP"],
    "cotton": ["Urea", "DAP", "MOP"],
    "sugarcane": ["Urea", "SSP", "MOP"],
    "mungbean": ["DAP", "SSP", "MOP"],
    "banana": ["Urea", "MOP", "SSP"],
    "mango": ["Urea", "SSP", "MOP"],
    "grapes": ["SSP", "MOP", "Urea"],
    "coffee": ["Urea", "DAP", "MOP"],
    "coconut": ["Urea", "MOP", "SSP"],
    "jute": ["Urea", "DAP", "MOP"],
}


def gen_crop_recommendation(n_per_crop=120):
    rows = []
    for crop, prof in CROP_PROFILES.items():
        for _ in range(n_per_crop):
            rows.append({
                "N": round(rng.uniform(*prof["N"]), 1),
                "P": round(rng.uniform(*prof["P"]), 1),
                "K": round(rng.uniform(*prof["K"]), 1),
                "temperature": round(rng.uniform(*prof["temp"]), 2),
                "humidity": round(rng.uniform(*prof["hum"]), 2),
                "ph": round(rng.uniform(*prof["ph"]), 2),
                "rainfall": round(rng.uniform(*prof["rain"]), 2),
                "label": crop,
            })
    df = pd.DataFrame(rows).sample(frac=1, random_state=1).reset_index(drop=True)
    return df


def gen_fertilizer_recommendation(n_per_crop=80):
    rows = []
    for crop, prof in CROP_PROFILES.items():
        ferts = FERTILIZERS_BY_CROP[crop]
        for _ in range(n_per_crop):
            n_val = rng.uniform(*prof["N"])
            p_val = rng.uniform(*prof["P"])
            k_val = rng.uniform(*prof["K"])
            # crude rule to make the label learnable: whichever nutrient is
            # relatively most deficient vs its profile midpoint drives the pick
            mid = {
                "N": np.mean(prof["N"]), "P": np.mean(prof["P"]), "K": np.mean(prof["K"])
            }
            deficits = {"N": mid["N"] - n_val, "P": mid["P"] - p_val, "K": mid["K"] - k_val}
            driver = max(deficits, key=deficits.get)
            fert = {"N": ferts[0], "P": ferts[1] if len(ferts) > 1 else ferts[0],
                     "K": ferts[2] if len(ferts) > 2 else ferts[0]}[driver]
            rows.append({
                "Soil_Type": rng.choice(SOIL_TYPES),
                "Crop_Type": crop,
                "N": round(n_val, 1),
                "P": round(p_val, 1),
                "K": round(k_val, 1),
                "Moisture": round(rng.uniform(20, 70), 1),
                "Fertilizer": fert,
            })
    df = pd.DataFrame(rows).sample(frac=1, random_state=2).reset_index(drop=True)
    return df


if __name__ == "__main__":
    crop_df = gen_crop_recommendation()
    fert_df = gen_fertilizer_recommendation()
    crop_df.to_csv("crop_recommendation_synthetic.csv", index=False)
    fert_df.to_csv("fertilizer_recommendation_synthetic.csv", index=False)
    print("Wrote crop_recommendation_synthetic.csv:", crop_df.shape)
    print("Wrote fertilizer_recommendation_synthetic.csv:", fert_df.shape)

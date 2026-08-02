"""
Trains two scikit-learn RandomForest classifiers:
  1. crop_model: (N, P, K, temperature, humidity, ph, rainfall) -> recommended crop
  2. fertilizer_model: (Soil_Type, Crop_Type, N, P, K, Moisture) -> recommended fertilizer

Uses the real Kaggle CSVs if present in this folder (crop_recommendation.csv /
fertilizer_recommendation.csv with the columns documented in generate_synthetic_data.py),
otherwise falls back to the generated synthetic data. See generate_synthetic_data.py
for why the synthetic fallback exists in this sandbox.
"""
import os
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

import generate_synthetic_data as gen

HERE = os.path.dirname(os.path.abspath(__file__))


def load_crop_df():
    real_path = os.path.join(HERE, "crop_recommendation.csv")
    if os.path.exists(real_path):
        print("Using real Kaggle crop_recommendation.csv")
        return pd.read_csv(real_path)
    print("Kaggle crop_recommendation.csv not found - using synthetic stand-in data")
    return gen.gen_crop_recommendation()


def load_fert_df():
    real_path = os.path.join(HERE, "fertilizer_recommendation.csv")
    if os.path.exists(real_path):
        print("Using real Kaggle fertilizer_recommendation.csv")
        return pd.read_csv(real_path)
    print("Kaggle fertilizer_recommendation.csv not found - using synthetic stand-in data")
    return gen.gen_fertilizer_recommendation()


def train_crop_model():
    df = load_crop_df()
    X = df[["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]]
    y = df["label"]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0)
    clf = RandomForestClassifier(n_estimators=200, random_state=0)
    clf.fit(X_train, y_train)
    acc = accuracy_score(y_test, clf.predict(X_test))
    print(f"Crop model accuracy: {acc:.3f}")
    joblib.dump(clf, os.path.join(HERE, "crop_model.pkl"))
    return clf


def train_fertilizer_model():
    df = load_fert_df()
    soil_enc = LabelEncoder().fit(df["Soil_Type"])
    crop_enc = LabelEncoder().fit(df["Crop_Type"])
    df["Soil_Type_enc"] = soil_enc.transform(df["Soil_Type"])
    df["Crop_Type_enc"] = crop_enc.transform(df["Crop_Type"])

    X = df[["Soil_Type_enc", "Crop_Type_enc", "N", "P", "K", "Moisture"]]
    y = df["Fertilizer"]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0)
    clf = RandomForestClassifier(n_estimators=200, random_state=0)
    clf.fit(X_train, y_train)
    acc = accuracy_score(y_test, clf.predict(X_test))
    print(f"Fertilizer model accuracy: {acc:.3f}")

    joblib.dump(clf, os.path.join(HERE, "fertilizer_model.pkl"))
    joblib.dump(soil_enc, os.path.join(HERE, "soil_encoder.pkl"))
    joblib.dump(crop_enc, os.path.join(HERE, "crop_encoder.pkl"))
    return clf


if __name__ == "__main__":
    train_crop_model()
    train_fertilizer_model()
    print("Models saved to", HERE)

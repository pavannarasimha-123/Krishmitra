import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, getUsername } from "../api";
import { useLang } from "../i18n";
import CropIcon from "../components/CropIcon";
import BottomNav from "../components/BottomNav";

export default function Dashboard() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [crops, setCrops] = useState([]);
  const [soilTypes, setSoilTypes] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [showSoilForm, setShowSoilForm] = useState(false);
  const [soil, setSoil] = useState({ N: "", P: "", K: "", ph: "", rainfall: "", soil_type: "", moisture: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.crops().then((d) => setCrops(d.crops)).catch(() => {});
    api.soilTypes().then((d) => setSoilTypes(d.soil_types)).catch(() => {});
  }, []);

  const submit = async () => {
    if (!selectedCrop) return;
    setLoading(true);
    setError("");
    try {
      const payload = { crop: selectedCrop };
      if (showSoilForm) {
        for (const key of ["N", "P", "K", "ph", "rainfall", "moisture"]) {
          if (soil[key] !== "") payload[key] = parseFloat(soil[key]);
        }
        if (soil.soil_type) payload.soil_type = soil.soil_type;
      }
      const data = await api.recommend(payload);
      navigate("/results", { state: { data } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-wheat-50 pb-28">
      <div className="bg-forest-700 text-wheat-50 px-6 pt-10 pb-6 rounded-b-3xl">
        <p className="text-forest-100">Namaste,</p>
        <h1 className="font-display font-bold text-2xl">{getUsername() || "Farmer"} 👋</h1>
      </div>

      <div className="px-6 mt-6">
        <h2 className="font-display font-bold text-lg text-forest-900 mb-3">{t("selectCrop")}</h2>
        <div className="grid grid-cols-3 gap-3">
          {crops.map((crop) => (
            <button
              key={crop}
              onClick={() => setSelectedCrop(crop)}
              className={`flex flex-col items-center gap-1 rounded-2xl py-3 border-2 transition ${
                selectedCrop === crop
                  ? "bg-forest-700 border-forest-700 text-wheat-50"
                  : "bg-white border-forest-100 text-forest-900"
              }`}
            >
              <CropIcon crop={crop} className="w-8 h-8" />
              <span className="text-xs font-semibold capitalize">{crop}</span>
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowSoilForm((s) => !s)}
          className="mt-5 text-sm font-semibold text-forest-700 underline"
        >
          {showSoilForm ? "Hide soil details" : t("haveSoilData")}
        </button>

        {showSoilForm && (
          <div className="mt-3 bg-white rounded-2xl border-2 border-forest-100 p-4 grid grid-cols-2 gap-3">
            <SoilInput label="Nitrogen (N)" value={soil.N} onChange={(v) => setSoil({ ...soil, N: v })} />
            <SoilInput label="Phosphorus (P)" value={soil.P} onChange={(v) => setSoil({ ...soil, P: v })} />
            <SoilInput label="Potassium (K)" value={soil.K} onChange={(v) => setSoil({ ...soil, K: v })} />
            <SoilInput label="Soil pH" value={soil.ph} onChange={(v) => setSoil({ ...soil, ph: v })} />
            <SoilInput label="Rainfall (mm)" value={soil.rainfall} onChange={(v) => setSoil({ ...soil, rainfall: v })} />
            <SoilInput label="Moisture (%)" value={soil.moisture} onChange={(v) => setSoil({ ...soil, moisture: v })} />
            <label className="col-span-2 flex flex-col gap-1">
              <span className="text-xs font-semibold text-soil-800">Soil type</span>
              <select
                value={soil.soil_type}
                onChange={(e) => setSoil({ ...soil, soil_type: e.target.value })}
                className="rounded-lg border-2 border-forest-100 px-3 py-2 bg-wheat-50"
              >
                <option value="">Not sure</option>
                {soilTypes.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <p className="col-span-2 text-xs text-soil-600">
              Don't know these? Leave them blank -- we'll use regional averages instead.
            </p>
          </div>
        )}

        {error && <p className="text-clay-500 font-medium text-sm mt-3">{error}</p>}

        <button
          onClick={submit}
          disabled={!selectedCrop || loading}
          className="w-full mt-6 font-display font-bold text-lg bg-harvest-500 text-white rounded-2xl py-4 shadow active:scale-[0.98] transition disabled:opacity-50"
        >
          {loading ? "Thinking..." : t("getRecommendation")}
        </button>
      </div>

      <BottomNav />
    </div>
  );
}

function SoilInput({ label, value, onChange }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-semibold text-soil-800">{label}</span>
      <input
        type="number" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border-2 border-forest-100 px-3 py-2 bg-wheat-50"
      />
    </label>
  );
}

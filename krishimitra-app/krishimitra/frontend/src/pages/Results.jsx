import { useLocation, useNavigate } from "react-router-dom";
import { useLang } from "../i18n";
import { api } from "../api";
import FertilizerCard from "../components/FertilizerCard";
import BottomNav from "../components/BottomNav";
import CropIcon from "../components/CropIcon";

export default function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { t } = useLang();
  const data = state?.data;

  if (!data) {
    return (
      <div className="min-h-screen bg-wheat-50 flex flex-col items-center justify-center px-6 text-center">
        <p className="text-soil-600 mb-4">No recommendation to show yet.</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="font-display font-bold bg-forest-700 text-wheat-50 rounded-2xl px-6 py-3"
        >
          Pick a crop
        </button>
      </div>
    );
  }

  const handleFeedback = (fertilizer_name, worked) => {
    api.feedback({ fertilizer_name, crop: data.crop, worked }).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-wheat-50 pb-28">
      <div className="bg-forest-700 text-wheat-50 px-6 pt-10 pb-8 rounded-b-3xl flex items-center gap-3">
        <div className="bg-wheat-50/15 rounded-2xl p-2">
          <CropIcon crop={data.crop} className="w-9 h-9" />
        </div>
        <div>
          <p className="text-forest-100 text-sm">{t("recommendedFor")}</p>
          <h1 className="font-display font-bold text-2xl capitalize">{data.crop}</h1>
        </div>
      </div>

      <div className="px-6 mt-5 flex flex-col gap-4">
        {data.used_regional_defaults && (
          <p className="text-xs text-soil-600 bg-wheat-100 rounded-xl p-3">
            You didn't enter soil test values, so this uses typical regional averages for {data.crop}.
            For a more precise result, add your soil N-P-K numbers on the home screen.
          </p>
        )}

        {data.recommendations.map((item) => (
          <FertilizerCard key={item.fertilizer_name} item={item} onFeedback={handleFeedback} />
        ))}

        <p className="text-xs text-soil-600 text-center mt-2">⚠️ {t("priceDisclaimer")}</p>
      </div>

      <BottomNav />
    </div>
  );
}

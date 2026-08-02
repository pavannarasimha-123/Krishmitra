import { useNavigate } from "react-router-dom";
import { getUsername, clearSession } from "../api";
import { useLang } from "../i18n";
import BottomNav from "../components/BottomNav";

export default function Profile() {
  const navigate = useNavigate();
  const { t, lang, changeLang } = useLang();

  const logout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-wheat-50 pb-28">
      <div className="bg-forest-700 text-wheat-50 px-6 pt-10 pb-6 rounded-b-3xl">
        <h1 className="font-display font-bold text-2xl">{t("profile")}</h1>
      </div>

      <div className="px-6 mt-6 flex flex-col gap-5">
        <div className="bg-white rounded-2xl border-2 border-forest-100 p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-forest-700 text-wheat-50 flex items-center justify-center font-display font-bold text-xl">
            {(getUsername() || "F")[0].toUpperCase()}
          </div>
          <p className="font-display font-semibold text-lg text-forest-900">{getUsername()}</p>
        </div>

        <div className="bg-white rounded-2xl border-2 border-forest-100 p-4">
          <p className="font-semibold text-soil-800 mb-2">Language</p>
          <div className="flex gap-2">
            {[["en", "English"], ["hi", "हिन्दी"], ["te", "తెలుగు"]].map(([code, label]) => (
              <button
                key={code}
                onClick={() => changeLang(code)}
                className={`flex-1 rounded-xl py-2 text-sm font-semibold border-2 ${
                  lang === code ? "bg-forest-700 text-wheat-50 border-forest-700" : "border-forest-100 text-soil-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={logout}
          className="font-display font-bold text-lg bg-clay-500 text-white rounded-2xl py-4 shadow active:scale-[0.98] transition"
        >
          Log Out
        </button>
      </div>

      <BottomNav />
    </div>
  );
}

import { Link } from "react-router-dom";
import { useLang } from "../i18n";

export default function Landing() {
  const { t, lang, changeLang } = useLang();
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-forest-100 via-wheat-50 to-wheat-50 relative overflow-hidden">
      {/* simple friendly farmland illustration instead of a stock photo */}
      <svg viewBox="0 0 400 200" className="absolute top-0 left-0 w-full h-40 opacity-90" preserveAspectRatio="xMidYMid slice">
        <circle cx="340" cy="40" r="28" fill="var(--color-harvest-500)" />
        <path d="M0 160 Q100 120 200 155 T400 150 V200 H0 Z" fill="var(--color-forest-500)" />
        <path d="M0 175 Q120 150 220 178 T400 172 V200 H0 Z" fill="var(--color-forest-700)" />
      </svg>

      <div className="flex justify-end p-4 relative z-10">
        <select
          value={lang}
          onChange={(e) => changeLang(e.target.value)}
          className="bg-white/80 rounded-full px-3 py-1 text-sm font-medium border border-forest-100"
        >
          <option value="en">English</option>
          <option value="hi">हिन्दी</option>
          <option value="te">తెలుగు</option>
        </select>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10 -mt-6">
        <div className="w-20 h-20 rounded-3xl bg-forest-700 flex items-center justify-center shadow-lg mb-4">
          <svg viewBox="0 0 24 24" className="w-11 h-11 text-wheat-50">
            <path d="M12 21c-4-1-7-4-7-9 5 0 7 2 7 6 0-4 2-6 7-6 0 5-3 8-7 9z" fill="currentColor" />
          </svg>
        </div>
        <h1 className="font-display font-extrabold text-4xl text-forest-900">{t("appName")}</h1>
        <p className="text-center text-soil-600 mt-2 max-w-xs">{t("tagline")}</p>

        <div className="w-full max-w-xs mt-10 flex flex-col gap-3">
          <Link
            to="/login"
            className="text-center font-display font-bold text-lg bg-forest-700 text-wheat-50 rounded-2xl py-4 shadow active:scale-[0.98] transition"
          >
            {t("login")}
          </Link>
          <Link
            to="/register"
            className="text-center font-display font-bold text-lg bg-harvest-500 text-white rounded-2xl py-4 shadow active:scale-[0.98] transition"
          >
            {t("register")}
          </Link>
        </div>
      </div>
    </div>
  );
}

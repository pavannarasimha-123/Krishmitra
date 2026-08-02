import { useLang } from "../i18n";

function parseMidDays(rangeStr) {
  const nums = (rangeStr.match(/\d+/g) || ["7"]).map(Number);
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function GrowthRing({ days }) {
  const max = 21;
  const pct = Math.min(days / max, 1);
  const r = 22;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - pct);
  return (
    <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90 shrink-0">
      <circle cx="28" cy="28" r={r} fill="none" stroke="var(--color-forest-100)" strokeWidth="5" />
      <circle
        cx="28" cy="28" r={r} fill="none"
        stroke="var(--color-harvest-500)" strokeWidth="5" strokeLinecap="round"
        strokeDasharray={circumference} strokeDashoffset={offset}
      />
    </svg>
  );
}

export default function FertilizerCard({ item, onFeedback }) {
  const { t } = useLang();
  const days = parseMidDays(item.days_to_visible_effect);

  return (
    <div
      className={`rounded-2xl p-4 bg-white border-2 shadow-sm ${
        item.is_top_pick ? "border-harvest-500" : "border-forest-100"
      }`}
    >
      <div className="flex items-start gap-4">
        <div className="relative flex items-center justify-center">
          <GrowthRing days={days} />
          <span className="absolute font-display font-bold text-soil-950 text-sm rotate-0">
            {Math.round(days)}d
          </span>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-display font-bold text-lg text-forest-900">{item.fertilizer_name}</h3>
            {item.is_top_pick && (
              <span className="text-xs font-semibold bg-harvest-500 text-white px-2 py-0.5 rounded-full">
                {t("topPick")}
              </span>
            )}
          </div>
          <p className="text-sm text-soil-600">
            {t("daysToEffect")} <span className="font-semibold">{item.days_to_visible_effect}</span>
          </p>
          <div className="flex gap-4 mt-1 text-sm">
            <span>₹{item.price_per_kg}<span className="text-soil-600">/kg</span></span>
            <span>₹{item.price_per_bag_50kg}<span className="text-soil-600">/50kg bag</span></span>
          </div>
        </div>
      </div>

      <p className="text-sm mt-3 text-soil-800 bg-wheat-100 rounded-lg p-2">{item.application_notes}</p>

      <div className="mt-3 border-t border-forest-100 pt-3">
        <p className="text-sm font-display font-semibold text-forest-700 mb-1">🌱 {t("boostNaturally")}</p>
        <p className="text-sm text-soil-800">{item.organic_alternative}</p>
      </div>

      {onFeedback && (
        <div className="mt-3 flex items-center gap-3 border-t border-forest-100 pt-3">
          <span className="text-sm text-soil-600">{t("didItWork")}</span>
          <button
            onClick={() => onFeedback(item.fertilizer_name, true)}
            className="text-sm font-semibold px-3 py-1 rounded-full bg-forest-100 text-forest-700 active:scale-95"
          >
            👍 {t("yes")}
          </button>
          <button
            onClick={() => onFeedback(item.fertilizer_name, false)}
            className="text-sm font-semibold px-3 py-1 rounded-full bg-wheat-100 text-soil-600 active:scale-95"
          >
            👎 {t("no")}
          </button>
        </div>
      )}
    </div>
  );
}

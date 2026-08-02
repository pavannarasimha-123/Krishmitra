import { useEffect, useState } from "react";
import { api } from "../api";
import { useLang } from "../i18n";
import CropIcon from "../components/CropIcon";
import BottomNav from "../components/BottomNav";

export default function History() {
  const { t } = useLang();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.history().then((d) => setRows(d.history)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-wheat-50 pb-28">
      <div className="bg-forest-700 text-wheat-50 px-6 pt-10 pb-6 rounded-b-3xl">
        <h1 className="font-display font-bold text-2xl">{t("history")}</h1>
      </div>

      <div className="px-6 mt-5 flex flex-col gap-3">
        {loading && <p className="text-soil-600">Loading...</p>}
        {!loading && rows.length === 0 && (
          <p className="text-soil-600 text-center mt-10">No past selections yet -- get your first recommendation from Home.</p>
        )}
        {rows.map((row, i) => (
          <div key={i} className="bg-white rounded-2xl border-2 border-forest-100 p-3 flex items-center gap-3">
            <div className="bg-forest-100 rounded-xl p-2">
              <CropIcon crop={row.crop} className="w-6 h-6 text-forest-700" />
            </div>
            <div className="flex-1">
              <p className="font-display font-semibold capitalize text-forest-900">{row.crop}</p>
              <p className="text-xs text-soil-600">{row.soil_type} soil</p>
            </div>
            <p className="text-xs text-soil-600">{new Date(row.created_at).toLocaleDateString()}</p>
          </div>
        ))}
      </div>

      <BottomNav />
    </div>
  );
}

import { NavLink } from "react-router-dom";
import { useLang } from "../i18n";

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M3 11L12 4l9 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5 10v9a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1v-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const HistoryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <path d="M3 12a9 9 0 109-9 9 9 0 00-6.36 2.64L3 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3 3v5h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ProfileIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
    <path d="M4 20c0-4 4-6 8-6s8 2 8 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export default function BottomNav() {
  const { t } = useLang();
  const items = [
    { to: "/dashboard", label: t("home"), Icon: HomeIcon },
    { to: "/history", label: t("history"), Icon: HistoryIcon },
    { to: "/profile", label: t("profile"), Icon: ProfileIcon },
  ];
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-wheat-50 border-t-2 border-forest-100 flex justify-around items-stretch py-1 shadow-[0_-2px_10px_rgba(0,0,0,0.06)] z-20">
      {items.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 py-2 px-4 min-w-[80px] rounded-xl transition-colors ${
              isActive ? "text-forest-700" : "text-soil-600/70"
            }`
          }
        >
          <Icon />
          <span className="text-xs font-semibold font-display">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

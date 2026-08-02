import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api, setSession } from "../api";
import { useLang } from "../i18n";

export default function Login() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login({ username, password });
      setSession(data.token, data.username);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-wheat-50 flex flex-col px-6 py-10">
      <h1 className="font-display font-extrabold text-2xl text-forest-900 mb-1">{t("login")}</h1>
      <p className="text-soil-600 mb-6">Welcome back to KrishiMitra.</p>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-soil-800 text-sm">Username</span>
          <input
            value={username} onChange={(e) => setUsername(e.target.value)} required
            className="rounded-xl border-2 border-forest-100 focus:border-forest-500 outline-none px-4 py-3 bg-white text-base"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-soil-800 text-sm">Password</span>
          <input
            type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
            className="rounded-xl border-2 border-forest-100 focus:border-forest-500 outline-none px-4 py-3 bg-white text-base"
          />
        </label>

        {error && <p className="text-clay-500 font-medium text-sm">{error}</p>}

        <button
          type="submit" disabled={loading}
          className="mt-2 font-display font-bold text-lg bg-forest-700 text-wheat-50 rounded-2xl py-4 shadow active:scale-[0.98] transition disabled:opacity-60"
        >
          {loading ? "Logging in..." : t("login")}
        </button>
      </form>

      <div className="flex justify-between mt-4 text-sm">
        <Link to="/forgot-password" className="text-forest-700 font-semibold">Forgot password?</Link>
        <Link to="/register" className="text-forest-700 font-semibold">Create account</Link>
      </div>
    </div>
  );
}

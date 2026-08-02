import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: ask question, 2: reset
  const [username, setUsername] = useState("");
  const [answer, setAnswer] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const verify = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.forgotVerify({ username, security_answer: answer });
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setLoading(true);
    try {
      await api.forgotReset({ username, security_answer: answer, new_password: newPassword });
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-wheat-50 flex flex-col px-6 py-10">
      <h1 className="font-display font-extrabold text-2xl text-forest-900 mb-1">Forgot Password</h1>
      <p className="text-soil-600 mb-6">
        {step === 1 ? "Answer your security question to continue." : "Choose a new password."}
      </p>

      {step === 1 ? (
        <form onSubmit={verify} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-semibold text-soil-800 text-sm">Username</span>
            <input
              value={username} onChange={(e) => setUsername(e.target.value)} required
              className="rounded-xl border-2 border-forest-100 focus:border-forest-500 outline-none px-4 py-3 bg-white text-base"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-semibold text-soil-800 text-sm">What is your favorite fruit?</span>
            <input
              value={answer} onChange={(e) => setAnswer(e.target.value)} required
              className="rounded-xl border-2 border-forest-100 focus:border-forest-500 outline-none px-4 py-3 bg-white text-base"
            />
          </label>
          {error && <p className="text-clay-500 font-medium text-sm">{error}</p>}
          <button
            type="submit" disabled={loading}
            className="mt-2 font-display font-bold text-lg bg-forest-700 text-wheat-50 rounded-2xl py-4 shadow active:scale-[0.98] transition disabled:opacity-60"
          >
            {loading ? "Checking..." : "Verify"}
          </button>
        </form>
      ) : (
        <form onSubmit={reset} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-semibold text-soil-800 text-sm">New Password</span>
            <input
              type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required
              className="rounded-xl border-2 border-forest-100 focus:border-forest-500 outline-none px-4 py-3 bg-white text-base"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-semibold text-soil-800 text-sm">Confirm New Password</span>
            <input
              type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required
              className="rounded-xl border-2 border-forest-100 focus:border-forest-500 outline-none px-4 py-3 bg-white text-base"
            />
          </label>
          {error && <p className="text-clay-500 font-medium text-sm">{error}</p>}
          <button
            type="submit" disabled={loading}
            className="mt-2 font-display font-bold text-lg bg-forest-700 text-wheat-50 rounded-2xl py-4 shadow active:scale-[0.98] transition disabled:opacity-60"
          >
            {loading ? "Saving..." : "Reset Password"}
          </button>
        </form>
      )}

      <p className="text-center text-soil-600 mt-6">
        <Link to="/login" className="text-forest-700 font-semibold">Back to Log In</Link>
      </p>
    </div>
  );
}

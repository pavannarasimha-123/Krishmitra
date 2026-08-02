import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api, setSession } from "../api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "", password: "", confirm: "", security_answer: "", phone_or_email: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords don't match.");
      return;
    }
    if (!form.security_answer.trim()) {
      setError("Please answer the security question -- it's used to recover your password.");
      return;
    }
    setLoading(true);
    try {
      const data = await api.register({
        username: form.username,
        password: form.password,
        security_answer: form.security_answer,
        phone_or_email: form.phone_or_email || null,
      });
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
      <h1 className="font-display font-extrabold text-2xl text-forest-900 mb-1">Create Account</h1>
      <p className="text-soil-600 mb-6">Join KrishiMitra in a minute.</p>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Username" value={form.username} onChange={update("username")} required />
        <Field label="Password" type="password" value={form.password} onChange={update("password")} required
               hint="At least 8 characters" />
        <Field label="Confirm Password" type="password" value={form.confirm} onChange={update("confirm")} required />
        <Field
          label="Security question: What is your favorite fruit?"
          value={form.security_answer}
          onChange={update("security_answer")}
          required
          hint="Used if you ever forget your password"
        />
        <Field
          label="Phone or email (optional, recommended)"
          value={form.phone_or_email}
          onChange={update("phone_or_email")}
          hint="Backup recovery -- a single security question can be guessed"
        />

        {error && <p className="text-clay-500 font-medium text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 font-display font-bold text-lg bg-forest-700 text-wheat-50 rounded-2xl py-4 shadow active:scale-[0.98] transition disabled:opacity-60"
        >
          {loading ? "Creating..." : "Create Account"}
        </button>
      </form>

      <p className="text-center text-soil-600 mt-6">
        Already have an account? <Link to="/login" className="text-forest-700 font-semibold">Log In</Link>
      </p>
    </div>
  );
}

function Field({ label, hint, ...props }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="font-semibold text-soil-800 text-sm">{label}</span>
      <input
        {...props}
        className="rounded-xl border-2 border-forest-100 focus:border-forest-500 outline-none px-4 py-3 bg-white text-base"
      />
      {hint && <span className="text-xs text-soil-600">{hint}</span>}
    </label>
  );
}

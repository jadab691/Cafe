import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginAdmin } from "../../services/admin";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, admin } = await loginAdmin({ email, password });
      localStorage.setItem("adminToken", token);
      localStorage.setItem("admin", JSON.stringify(admin));
      navigate("/admin/dashboard");
    } catch (requestError) {
      setError(requestError.message || "Could not sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f1f8f3] px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-emerald-100 bg-white p-7 shadow-xl shadow-emerald-100/60 sm:p-9">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-xl font-black text-white">C</span>
          <span className="text-xl font-black">Cafe<span className="text-emerald-600">.</span></span>
        </Link>
        <p className="mt-8 text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">Administrator portal</p>
        <h1 className="mt-2 text-3xl font-black">Sign in</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Use the administrator credentials configured for this cafe.
        </p>

        {error && <p role="alert" className="mt-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-bold text-slate-700">
            Email
            <input required type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
          </label>
          <label className="block text-sm font-bold text-slate-700">
            Password
            <input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
          </label>
          <button disabled={loading} className="h-12 w-full rounded-xl bg-emerald-600 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60">
            {loading ? "Signing in..." : "Sign in to admin"}
          </button>
        </form>
      </section>
    </main>
  );
}

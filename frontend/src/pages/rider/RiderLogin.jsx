import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginRider } from "../../services/riders";

export default function RiderLogin() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!phone.trim() || !password.trim()) {
      setError("Enter your phone number and password.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { token, rider } = await loginRider({ phone: phone.trim(), password });
      localStorage.setItem("riderToken", token);
      localStorage.setItem("rider", JSON.stringify(rider));
      localStorage.setItem("riderOnline", String(rider.isAvailable));
      navigate("/rider/dashboard");
    } catch (requestError) {
      setError(requestError.message || "Could not sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-[#edf7f1] lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-emerald-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="absolute bottom-20 left-10 h-52 w-52 rounded-full bg-lime-300/10 blur-3xl" />
        <Link to="/" className="relative z-10 flex items-center gap-3 text-xl font-black">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500">C</span>
          Cafe<span className="-ml-3 text-emerald-400">.</span>
        </Link>
        <div className="relative z-10 max-w-lg">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-emerald-300">
            Delivery Partner
          </p>
          <h1 className="mt-4 text-5xl font-black leading-tight">
            Deliver fresh.<br />Earn every day.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-emerald-100/75">
            Accept nearby orders, follow live directions and keep your delivery schedule moving.
          </p>
        </div>
        <p className="relative z-10 text-sm text-emerald-100/60">
          Cafe Rider Operations · Secure partner access
        </p>
      </section>

      <section className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-2 text-xl font-black">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">C</span>
              Cafe<span className="-ml-2 text-emerald-600">.</span>
            </Link>
          </div>
          <p className="text-sm font-bold text-emerald-700">Rider portal</p>
          <h2 className="mt-2 text-3xl font-black text-slate-900">Welcome back</h2>
          <p className="mt-2 text-sm text-slate-500">Sign in to manage today's deliveries.</p>

          {error && (
            <div className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <label className="block text-sm font-bold text-slate-700">
              Phone number
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="01712-345678"
                className="mt-2 h-13 w-full rounded-xl border border-emerald-100 bg-white px-4 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="mt-2 h-13 w-full rounded-xl border border-emerald-100 bg-white px-4 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="h-13 w-full rounded-xl bg-emerald-600 px-5 font-bold text-white shadow-lg shadow-emerald-100 transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in to rider portal"}
            </button>
          </form>
          <p className="mt-5 text-center text-sm text-slate-500">
            New delivery partner?{" "}
            <Link to="/rider/register" className="font-bold text-emerald-700 hover:text-emerald-800">
              Create an account
            </Link>
          </p>
          <Link
            to="/"
            className="mt-6 block text-center text-sm font-bold text-slate-400 hover:text-emerald-700"
          >
            ← Back to cafe website
          </Link>
        </div>
      </section>
    </main>
  );
}

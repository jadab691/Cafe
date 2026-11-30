import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerRider } from "../../services/riders";

export default function RiderRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", phone: "", password: "", vehicle: "", registrationCode: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, rider } = await registerRider(form);
      localStorage.setItem("riderToken", token);
      localStorage.setItem("rider", JSON.stringify(rider));
      localStorage.setItem("riderOnline", "false");
      navigate("/rider/dashboard");
    } catch (requestError) {
      setError(requestError.message || "Could not create your account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#edf7f1] px-4 py-10">
      <section className="w-full max-w-lg rounded-3xl border border-emerald-100 bg-white p-6 shadow-xl shadow-emerald-100/60 sm:p-9">
        <Link to="/rider/login" className="text-sm font-bold text-emerald-700">← Rider sign in</Link>
        <p className="mt-7 text-sm font-bold text-emerald-700">Join Cafe delivery</p>
        <h1 className="mt-2 text-3xl font-black">Create rider account</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Register with your phone number and delivery details.
        </p>

        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-bold">
            Full name
            <input required name="name" value={form.name} onChange={update} autoComplete="name" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-500" />
          </label>
          <label className="block text-sm font-bold">
            Phone number
            <input required type="tel" name="phone" value={form.phone} onChange={update} autoComplete="tel" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-500" />
          </label>
          <label className="block text-sm font-bold">
            Password
            <input required type="password" minLength={8} name="password" value={form.password} onChange={update} autoComplete="new-password" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-500" />
            <span className="mt-1 block text-xs font-normal text-slate-400">Use at least 8 characters.</span>
          </label>
          <label className="block text-sm font-bold">
            Vehicle
            <input name="vehicle" value={form.vehicle} onChange={update} placeholder="Bike · DH-4821" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-500" />
          </label>
          <label className="block text-sm font-bold">
            Rider registration code
            <input required type="password" name="registrationCode" value={form.registrationCode} onChange={update} autoComplete="off" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-500" />
            <span className="mt-1 block text-xs font-normal text-slate-400">Get this code from your cafe administrator.</span>
          </label>
          <button disabled={loading} className="h-12 w-full rounded-xl bg-emerald-600 font-bold text-white hover:bg-emerald-700 disabled:opacity-60">
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
      </section>
    </main>
  );
}

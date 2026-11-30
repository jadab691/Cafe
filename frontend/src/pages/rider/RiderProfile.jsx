import { useEffect, useState } from "react";
import RiderLayout from "./RiderLayout";
import { getRider, updateRider } from "../../services/riders";

const emptyProfile = {
  name: "",
  phone: "",
  vehicle: "",
  notificationsEnabled: true,
  gpsEnabled: true,
  rating: 0,
  completedDeliveries: 0,
};

export default function RiderProfile() {
  const token = localStorage.getItem("riderToken");
  const [form, setForm] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    getRider(token)
      .then(({ rider }) => {
        if (active) setForm({ ...emptyProfile, ...rider });
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Could not load rider profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const { rider } = await updateRider(token, {
        name: form.name,
        phone: form.phone,
        vehicle: form.vehicle,
        notificationsEnabled: form.notificationsEnabled,
        gpsEnabled: form.gpsEnabled,
      });
      setForm({ ...emptyProfile, ...rider });
      localStorage.setItem("rider", JSON.stringify(rider));
      setSaved(true);
    } catch (requestError) {
      setError(requestError.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const initials = form.name
    ? form.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()
    : "R";

  return (
    <RiderLayout>
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Account</p>
        <h1 className="mt-1 text-3xl font-black">Rider Profile</h1>
      </div>

      {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
      {saved && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800">Profile updated successfully.</p>}

      {loading ? (
        <p role="status" className="mt-7 rounded-2xl bg-white p-8 text-center text-sm text-slate-500">Loading profile...</p>
      ) : (
        <form onSubmit={save}>
          <section className="mt-7 rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-600 text-2xl font-black text-white shadow-lg shadow-emerald-100">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-black">{form.name}</h2>
                  <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">Rider</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">Delivery Partner</p>
                <p className="mt-1 text-sm font-bold text-emerald-700">{Number(form.rating).toFixed(1)} ★ · {form.completedDeliveries} completed deliveries</p>
              </div>
            </div>
          </section>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-emerald-100 bg-white p-5 sm:p-6">
              <h2 className="font-black">Personal details</h2>
              <div className="mt-5 space-y-4">
                <label className="block text-sm font-bold text-slate-600">
                  Full name
                  <input required value={form.name} onChange={(event) => update("name", event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-500" />
                </label>
                <label className="block text-sm font-bold text-slate-600">
                  Phone number
                  <input required type="tel" value={form.phone} onChange={(event) => update("phone", event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-500" />
                </label>
                <label className="block text-sm font-bold text-slate-600">
                  Vehicle
                  <input value={form.vehicle} onChange={(event) => update("vehicle", event.target.value)} placeholder="Bike · DH-4821" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-500" />
                </label>
              </div>
            </section>

            <section className="rounded-3xl border border-emerald-100 bg-white p-5 sm:p-6">
              <h2 className="font-black">App settings</h2>
              <div className="mt-5 divide-y divide-slate-100">
                {[
                  ["notificationsEnabled", "Delivery notifications", "Alert for new nearby orders"],
                  ["gpsEnabled", "Live GPS sharing", "Share location during deliveries"],
                ].map(([key, title, description]) => (
                  <div key={key} className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p className="text-sm font-bold">{title}</p>
                      <p className="mt-1 text-xs text-slate-400">{description}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={form[key]}
                      aria-label={title}
                      onClick={() => update(key, !form[key])}
                      className={`relative h-7 w-12 rounded-full transition ${form[key] ? "bg-emerald-600" : "bg-slate-200"}`}
                    >
                      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${form[key] ? "left-6" : "left-1"}`} />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="submit"
                disabled={saving}
                className="mt-5 h-12 w-full rounded-xl bg-emerald-600 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save profile"}
              </button>
            </section>
          </div>
        </form>
      )}
    </RiderLayout>
  );
}

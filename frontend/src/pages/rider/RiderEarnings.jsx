import { useEffect, useState } from "react";
import RiderLayout from "./RiderLayout";
import { getEarnings } from "../../services/riders";

const periods = { Today: "today", Week: "week", Month: "month" };
const money = (value) => `৳${Number(value || 0).toLocaleString("en-BD")}`;

export default function RiderEarnings() {
  const token = localStorage.getItem("riderToken");
  const [period, setPeriod] = useState("Today");
  const [data, setData] = useState({ total: 0, deliveries: 0, transactions: [] });
  const [loadedPeriod, setLoadedPeriod] = useState("");
  const [error, setError] = useState("");
  const loading = loadedPeriod !== period;

  useEffect(() => {
    let active = true;
    getEarnings(token, periods[period])
      .then((result) => {
        if (active) setData(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Could not load earnings.");
      })
      .finally(() => {
        if (active) setLoadedPeriod(period);
      });
    return () => {
      active = false;
    };
  }, [period, token]);

  return (
    <RiderLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Income</p>
          <h1 className="mt-1 text-3xl font-black">Earnings</h1>
        </div>
        <div className="flex rounded-full border border-emerald-100 bg-white p-1">
          {Object.keys(periods).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => { setError(""); setPeriod(item); }}
              className={`rounded-full px-4 py-2 text-xs font-bold ${
                period === item ? "bg-emerald-600 text-white" : "text-slate-500"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}

      <section className="mt-7 overflow-hidden rounded-3xl bg-emerald-950 p-6 text-white sm:p-8">
        <p className="text-sm font-bold text-emerald-300">{period} earnings</p>
        <p className="mt-2 text-4xl font-black">{loading ? "—" : money(data.total)}</p>
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
          <div>
            <p className="text-[10px] font-bold text-emerald-300">COMPLETED DELIVERIES</p>
            <p className="mt-1 text-xl font-black">{loading ? "—" : data.deliveries}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-emerald-300">PERIOD</p>
            <p className="mt-1 text-xl font-black">{period}</p>
          </div>
        </div>
      </section>

      <section className="mt-7">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-black">Recent transactions</h2>
          {!loading && <span className="text-xs font-bold text-emerald-700">{data.transactions.length} deliveries</span>}
        </div>
        <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white">
          {loading ? (
            <p role="status" className="p-8 text-center text-sm text-slate-500">Loading transactions...</p>
          ) : data.transactions.length ? (
            data.transactions.map((transaction) => (
              <article
                key={transaction.orderId}
                className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-emerald-50 p-4 last:border-b-0 sm:grid-cols-[1fr_1fr_auto_auto]"
              >
                <div>
                  <p className="font-black">#{String(transaction.orderId).slice(-6).toUpperCase()}</p>
                  <p className="mt-1 text-xs text-slate-400">{new Date(transaction.deliveredAt).toLocaleString()}</p>
                </div>
                <p className="hidden text-sm text-slate-500 sm:block">Delivery payment</p>
                <span className="hidden rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 sm:inline-flex">{transaction.status}</span>
                <p className="text-right text-lg font-black text-emerald-700">+{money(transaction.amount)}</p>
              </article>
            ))
          ) : (
            <p className="px-4 py-10 text-center text-sm text-slate-500">
              No completed deliveries in this period yet.
            </p>
          )}
        </div>
      </section>
    </RiderLayout>
  );
}

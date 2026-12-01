import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import RiderLayout from "./RiderLayout";
import {
  acceptOrder,
  getActiveOrder,
  getAvailableOrders,
  getEarnings,
} from "../../services/riders";

const money = (value) => `৳${Number(value || 0).toLocaleString("en-BD")}`;
const mapsUrl = (location) => location?.latitude != null && location?.longitude != null
  ? `https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}`
  : "";

export default function RiderDashboard() {
  const token = localStorage.getItem("riderToken");
  const [activeOrder, setActiveOrder] = useState(null);
  const [orders, setOrders] = useState([]);
  const [earnings, setEarnings] = useState({ total: 0, deliveries: 0 });
  const [loading, setLoading] = useState(true);
  const [busyOrder, setBusyOrder] = useState("");
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      const [currentOrder, availableOrders, todayEarnings] = await Promise.all([
        getActiveOrder(token),
        getAvailableOrders(token),
        getEarnings(token, "today"),
      ]);
      setActiveOrder(currentOrder);
      setOrders(availableOrders);
      setEarnings(todayEarnings);
    } catch (requestError) {
      setError(requestError.message || "Could not load delivery information.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getActiveOrder(token),
      getAvailableOrders(token),
      getEarnings(token, "today"),
    ])
      .then(([currentOrder, availableOrders, todayEarnings]) => {
        if (!active) return;
        setActiveOrder(currentOrder);
        setOrders(availableOrders);
        setEarnings(todayEarnings);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Could not load delivery information.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const takeOrder = async (id) => {
    setBusyOrder(id);
    setError("");
    try {
      const order = await acceptOrder(token, id);
      setActiveOrder(order);
      setOrders((current) => current.filter((item) => item._id !== id));
    } catch (requestError) {
      setError(requestError.message || "Could not accept this delivery.");
      await loadDashboard();
    } finally {
      setBusyOrder("");
    }
  };

  return (
    <RiderLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
            Rider workspace
          </p>
          <h1 className="mt-1 text-3xl font-black">Your delivery overview</h1>
          <p className="mt-1 text-sm text-slate-500">Manage active and nearby deliveries.</p>
        </div>
        <Link
          to="/rider/deliveries"
          className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-100 transition hover:bg-emerald-700"
        >
          Open deliveries
        </Link>
      </div>

      {error && (
        <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
          <button type="button" onClick={() => { setError(""); setLoading(true); loadDashboard(); }} className="font-bold underline">Retry</button>
        </div>
      )}

      <dl className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Today's Earnings", money(earnings.total)],
          ["Completed Today", earnings.deliveries],
          ["Rating", "4.9 ★"],
          ["Available Orders", orders.length],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm sm:p-5">
            <dt className="text-xs font-semibold text-slate-500">{label}</dt>
            <dd className="mt-2 text-2xl font-black text-emerald-700">{value}</dd>
          </div>
        ))}
      </dl>

      {loading ? (
        <p role="status" className="mt-8 rounded-2xl border border-emerald-100 bg-white p-8 text-center text-sm text-slate-500">
          Loading your delivery information...
        </p>
      ) : (
        <div className="mt-7 grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
          <section className="overflow-hidden rounded-3xl border border-emerald-200 bg-emerald-950 text-white shadow-xl shadow-emerald-100/40">
            <div className="flex items-start justify-between gap-4 px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">Active delivery</p>
                <h2 className="mt-1 text-xl font-black">
                  {activeOrder ? `#${String(activeOrder._id).slice(-6).toUpperCase()}` : "No active delivery"}
                </h2>
              </div>
              {activeOrder && (
                <span className="rounded-full bg-emerald-400/15 px-3 py-1.5 text-xs font-bold text-emerald-300">
                  {activeOrder.status}
                </span>
              )}
            </div>
            {activeOrder ? (
              <div className="mx-5 mb-5 rounded-2xl bg-white p-5 text-slate-900 sm:mx-6 sm:mb-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold text-slate-400">Deliver to</p>
                    <p className="mt-1 text-lg font-black">{activeOrder.customer?.name}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-500">{activeOrder.customer?.address}</p>
                    {activeOrder.customer?.location?.latitude != null && (
                      <a
                        href={mapsUrl(activeOrder.customer.location)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-block text-sm font-bold text-emerald-700 underline"
                      >
                        Open map route
                      </a>
                    )}
                  </div>
                  <a
                    href={`tel:${activeOrder.customer?.phone || ""}`}
                    className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700"
                  >
                    ☎ Call
                  </a>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                  <div><p className="text-[10px] font-bold text-slate-400">PAYMENT</p><p className="mt-1 font-black">{activeOrder.paymentMethod}</p></div>
                  <div><p className="text-[10px] font-bold text-slate-400">COLLECT</p><p className="mt-1 font-black text-emerald-700">{money(activeOrder.total)}</p></div>
                </div>
                <Link
                  to="/rider/deliveries"
                  className="mt-5 flex h-12 items-center justify-center rounded-xl bg-emerald-600 text-sm font-bold text-white transition hover:bg-emerald-700"
                >
                  Continue delivery
                </Link>
              </div>
            ) : (
              <div className="mx-5 mb-5 rounded-2xl bg-white p-6 text-center text-sm text-slate-500 sm:mx-6 sm:mb-6">
                Accept an available delivery to get started.
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-black">Available nearby</h2>
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
            </div>
            <div className="mt-4 space-y-3">
              {orders.map((order) => (
                <article key={order._id} className="rounded-2xl border border-slate-100 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-emerald-700">#{String(order._id).slice(-6).toUpperCase()}</p>
                      <p className="mt-1 text-sm font-bold">{order.customer?.address}</p>
                      {order.customer?.location?.latitude != null && (
                        <a
                          href={mapsUrl(order.customer.location)}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-block text-xs font-bold text-emerald-700 underline"
                        >
                          View location
                        </a>
                      )}
                      <p className="mt-1 text-xs text-slate-400">{order.items?.length || 0} items · COD</p>
                    </div>
                    <p className="font-black text-emerald-700">{money(order.total)}</p>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(activeOrder) || busyOrder === order._id}
                    onClick={() => takeOrder(order._id)}
                    className="mt-4 h-10 w-full rounded-xl bg-emerald-50 text-sm font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busyOrder === order._id ? "Accepting..." : "Accept order"}
                  </button>
                </article>
              ))}
              {orders.length === 0 && (
                <p className="rounded-2xl bg-emerald-50/70 px-4 py-8 text-center text-sm text-slate-500">
                  {error ? "Available orders could not be loaded." : "No deliveries are available right now."}
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </RiderLayout>
  );
}

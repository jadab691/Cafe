import { useCallback, useEffect, useState } from "react";
import RiderLayout from "./RiderLayout";
import {
  completeOrder,
  getActiveOrder,
  updateOrderStatus,
} from "../../services/riders";

const stages = ["Accepted", "At cafe", "Picked up", "On the way"];
const nextStage = {
  Accepted: "At cafe",
  "At cafe": "Picked up",
  "Picked up": "On the way",
};
const stageAction = {
  Accepted: "Arrived at cafe",
  "At cafe": "Confirm pickup",
  "Picked up": "Start delivery",
  "On the way": "Complete delivery",
};
const money = (value) => `৳${Number(value || 0).toLocaleString("en-BD")}`;
const mapsUrl = (location) => location?.latitude != null && location?.longitude != null
  ? `https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}`
  : "";

export default function RiderDeliveries() {
  const token = localStorage.getItem("riderToken");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");

  const loadOrder = useCallback(async () => {
    try {
      setOrder(await getActiveOrder(token));
    } catch (requestError) {
      setError(requestError.message || "Could not load active delivery.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    getActiveOrder(token)
      .then((currentOrder) => {
        if (active) setOrder(currentOrder);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Could not load active delivery.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const advance = async () => {
    if (!order) return;
    setBusy(true);
    setError("");
    try {
      if (order.status === "On the way") {
        await completeOrder(token, order._id);
        setOrder(null);
        setCompleted(true);
      } else {
        const updated = await updateOrderStatus(
          token,
          order._id,
          nextStage[order.status],
        );
        setOrder(updated);
      }
    } catch (requestError) {
      setError(requestError.message || "Could not update this delivery.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <RiderLayout>
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Delivery center</p>
        <h1 className="mt-1 text-3xl font-black">My Deliveries</h1>
      </div>

      {error && (
        <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
          <button type="button" onClick={() => { setError(""); setLoading(true); loadOrder(); }} className="font-bold underline">Retry</button>
        </div>
      )}

      {loading ? (
        <p role="status" className="mt-8 rounded-2xl bg-white p-8 text-center text-sm text-slate-500">Loading active delivery...</p>
      ) : completed ? (
        <section className="mt-8 rounded-3xl border border-emerald-100 bg-white py-16 text-center shadow-sm">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-700">✓</span>
          <h2 className="mt-5 text-2xl font-black">Delivery completed</h2>
          <p className="mt-2 text-sm text-slate-500">Your completed delivery has been recorded.</p>
          <button
            type="button"
            onClick={() => { setCompleted(false); setLoading(true); loadOrder(); }}
            className="mt-6 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white"
          >
            View current delivery
          </button>
        </section>
      ) : !order ? (
        <section className="mt-8 rounded-3xl border border-emerald-100 bg-white px-5 py-16 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-2xl text-emerald-700">▤</span>
          <h2 className="mt-4 text-xl font-black">No active delivery</h2>
          <p className="mt-2 text-sm text-slate-500">Accept a nearby order from your rider overview.</p>
        </section>
      ) : (
        <div className="mt-7 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <section className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">
            <div className="bg-emerald-950 px-5 py-5 text-white sm:px-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-emerald-300">CURRENT ORDER</p>
                  <h2 className="mt-1 text-xl font-black">#{String(order._id).slice(-6).toUpperCase()}</h2>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold">{order.status}</span>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="grid grid-cols-4 gap-1">
                {stages.map((label, index) => {
                  const currentIndex = stages.indexOf(order.status);
                  return (
                    <div key={label} className="text-center">
                      <div className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-black ${
                        index <= currentIndex ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400"
                      }`}>
                        {index < currentIndex ? "✓" : index + 1}
                      </div>
                      <p className={`mt-2 text-[10px] font-bold ${index <= currentIndex ? "text-emerald-700" : "text-slate-400"}`}>
                        {label}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 grid gap-4 border-y border-slate-100 py-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold text-slate-400">CUSTOMER</p>
                  <p className="mt-1 font-black">{order.customer?.name}</p>
                  <a href={`tel:${order.customer?.phone || ""}`} className="mt-1 inline-block text-sm font-semibold text-emerald-700">{order.customer?.phone}</a>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400">DELIVERY ADDRESS</p>
                  <p className="mt-1 text-sm font-bold leading-6">{order.customer?.address}</p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl bg-emerald-50 p-4">
                <p className="text-xs font-bold text-emerald-700">ORDER ITEMS</p>
                <div className="mt-3 space-y-2 text-sm">
                  {(order.items || []).map((item, index) => (
                    <div key={`${item.name}-${index}`} className="flex justify-between gap-3">
                      <span>{item.quantity}× {item.name}</span>
                      <b>{money(item.unitPrice * item.quantity)}</b>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-emerald-100 pt-3 font-black">
                    <span>Order total · {order.paymentMethod}</span>
                    <span className="text-emerald-700">{money(order.total)}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={busy || !stageAction[order.status]}
                onClick={advance}
                className="mt-5 h-12 w-full rounded-xl bg-emerald-600 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60"
              >
                {busy ? "Updating delivery..." : stageAction[order.status] || "Delivery complete"}
              </button>
            </div>
          </section>

          <aside className="space-y-4">
            {order.customer?.location?.latitude != null && order.customer?.location?.longitude != null ? (
              <a
                href={mapsUrl(order.customer.location)}
                target="_blank"
                rel="noreferrer"
                className="flex h-72 flex-col items-center justify-center rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-100 to-slate-100 text-center transition hover:border-emerald-300"
              >
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-2xl text-white shadow-lg shadow-emerald-200">⌖</span>
                <p className="mt-4 font-black">Open delivery route</p>
                <p className="mt-1 text-xs text-slate-500">Navigate to the customer's assigned location</p>
              </a>
            ) : (
              <div className="flex h-72 items-center justify-center rounded-3xl border border-emerald-100 bg-slate-50 text-center">
                <p className="text-sm font-semibold text-slate-500">No map location was assigned.</p>
              </div>
            )}
            <a href={`tel:${order.customer?.phone || ""}`} className="flex h-12 items-center justify-center rounded-xl border border-emerald-100 bg-white text-sm font-bold text-emerald-700">
              ☎ Call customer
            </a>
          </aside>
        </div>
      )}
    </RiderLayout>
  );
}

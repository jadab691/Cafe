import { useCallback, useEffect, useMemo, useState } from "react";
import AdminLayout from "./AdminLayout";
import {
  PrimaryButton,
  SearchBox,
  SectionTitle,
  StatusPill,
} from "../../components/admin/AdminControls";
import { useSearchParams } from "react-router-dom";
import { getAdminOrders, updateAdminOrder } from "../../services/admin";

const filters = [
  "All",
  "Pending",
  "Cooking",
  "Ready",
  "Accepted",
  "At cafe",
  "Picked up",
  "On the way",
  "Delivered",
  "Cancelled",
];
const money = (value) => `৳${Number(value || 0).toLocaleString("en-BD")}`;
const mapsUrl = (location) => location?.latitude != null && location?.longitude != null
  ? `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`
  : "";

export default function ManageOrders() {
  const token = localStorage.getItem("adminToken");
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState(searchParams.get("status") || "All");
  const [search, setSearch] = useState("");
  const [prepTimes, setPrepTimes] = useState({});
  const [busyOrder, setBusyOrder] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    try {
      const items = await getAdminOrders(token);
      setOrders(items);
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    const refreshOrders = () => getAdminOrders(token)
      .then((items) => {
        if (active) {
          setOrders(items);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Could not load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    refreshOrders();
    const interval = window.setInterval(refreshOrders, 15000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [token]);

  const visible = useMemo(
    () =>
      orders.filter((order) => {
        const customer = order.customer || {};
        const matchesFilter = filter === "All" || order.status === filter;
        const searchable = [
          order._id,
          customer.name,
          customer.phone,
          customer.address,
        ].join(" ").toLowerCase();
        return matchesFilter && searchable.includes(search.toLowerCase());
      }),
    [orders, filter, search],
  );

  const changeStatus = async (order, status) => {
    setBusyOrder(order._id);
    setMessage("");
    setError("");
    try {
      const updated = await updateAdminOrder(token, order._id, {
        status,
        ...(status === "Cooking" ? { prepTime: prepTimes[order._id] || 25 } : {}),
      });
      setOrders((current) => current.map((item) => item._id === updated._id ? { ...item, ...updated } : item));
      setMessage(`Order #${String(updated._id).slice(-6).toUpperCase()} updated to ${updated.status}.`);
    } catch (requestError) {
      setError(requestError.message || "Could not update order.");
    } finally {
      setBusyOrder("");
    }
  };

  return (
    <AdminLayout>
      <SectionTitle
        eyebrow="Kitchen operations"
        title="Manage Orders"
        description="Review customer orders and manage kitchen-to-delivery progress."
        action={
          <span className="rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
            ● Database sync
          </span>
        }
      />

      {message && <div role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{message}</div>}
      {error && (
        <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
          <button type="button" onClick={() => { setLoading(true); loadOrders(); }} className="font-bold underline">Retry</button>
        </div>
      )}

      <div className="mb-4">
        <SearchBox value={search} onChange={setSearch} placeholder="Search order ID, phone or customer..." />
      </div>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {filters.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => {
              setFilter(status);
              setSearchParams(status === "All" ? {} : { status });
            }}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${
              filter === status ? "bg-emerald-600 text-white" : "bg-white text-slate-600"
            }`}
          >
            {status} ({status === "All" ? orders.length : orders.filter((order) => order.status === status).length})
          </button>
        ))}
      </div>

      {loading ? (
        <p role="status" className="border-y border-emerald-100 py-10 text-center text-slate-500">Loading orders...</p>
      ) : (
        <div>
          {visible.map((order) => (
            <article key={order._id} className="border-b border-emerald-100 py-5 first:border-t">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold">
                    Order #{String(order._id).slice(-8).toUpperCase()}
                    <span className="ml-2 text-xs font-medium text-slate-400">{new Date(order.createdAt).toLocaleString()}</span>
                  </h2>
                  <div className="mt-1 flex items-center gap-2">
                    <StatusPill status={order.status} />
                    {order.status === "Pending" && <span className="text-xs font-bold text-orange-700">Action required</span>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-extrabold text-emerald-800">{money(order.total)}</p>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold">{order.paymentMethod}</span>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                <p className="font-bold">{order.customer?.name}</p>
                <p className="text-sm text-slate-600">☎ {order.customer?.phone}</p>
                <p className="text-sm text-slate-500">⌖ {order.customer?.address}</p>
                {order.customer?.location?.latitude != null && order.customer?.location?.longitude != null && (
                  <a
                    href={mapsUrl(order.customer.location)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-sm font-bold text-emerald-700 underline"
                  >
                    Open delivery location on map
                  </a>
                )}
              </div>

              <div className="my-4 space-y-2">
                {(order.items || []).map((item, index) => (
                  <div key={`${item.name}-${index}`} className="flex justify-between gap-3 text-sm">
                    <span><b className="mr-2 rounded bg-emerald-100 px-2 py-1 text-emerald-800">{item.quantity}×</b>{item.name}</span>
                    <span className="font-semibold">{money(item.unitPrice * item.quantity)}</span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-emerald-100 pt-2 text-xs text-slate-500">
                  <span>Delivery fee</span><span>{money(order.deliveryFee)}</span>
                </div>
              </div>

              {order.status === "Pending" && (
                <div className="rounded-xl bg-amber-50 p-3">
                  <div className="mb-2 flex justify-between text-sm font-bold">
                    <label htmlFor={`prep-${order._id}`}>Kitchen prep time</label>
                    <span>{prepTimes[order._id] || order.prepTime || 25} mins</span>
                  </div>
                  <select
                    id={`prep-${order._id}`}
                    value={prepTimes[order._id] || order.prepTime || 25}
                    onChange={(event) => setPrepTimes((current) => ({ ...current, [order._id]: Number(event.target.value) }))}
                    className="w-full rounded-lg border border-amber-100 bg-white px-3 py-2 text-sm"
                  >
                    {[15, 25, 35, 45].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
                  </select>
                  <PrimaryButton disabled={busyOrder === order._id} onClick={() => changeStatus(order, "Cooking")} className="mt-3 w-full">
                    {busyOrder === order._id ? "Updating..." : "Confirm & start cooking"}
                  </PrimaryButton>
                </div>
              )}
              {order.status === "Cooking" && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 p-3">
                  <p className="text-sm font-semibold">Kitchen is preparing this order · ETA {order.prepTime} mins</p>
                  <PrimaryButton disabled={busyOrder === order._id} onClick={() => changeStatus(order, "Ready")}>
                    Mark kitchen ready
                  </PrimaryButton>
                </div>
              )}
              {order.status === "Ready" && (
                <p className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
                  Delivery is available for nearby online riders.
                </p>
              )}
              {["Accepted", "At cafe", "Picked up", "On the way"].includes(order.status) && (
                <div className="rounded-xl bg-blue-50 p-3 text-sm">
                  <p className="font-bold">Rider progress: {order.status}</p>
                  {order.rider && <p className="mt-1 text-slate-600">{order.rider.name} · {order.rider.phone}</p>}
                </div>
              )}
              {order.status === "Delivered" && <p className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Order delivered successfully.</p>}
              {order.status === "Cancelled" && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">Order cancelled.</p>}
            </article>
          ))}
          {visible.length === 0 && (
            <p className="border-y border-emerald-100 py-10 text-center text-slate-500">
              {orders.length ? "No matching orders found." : "No customer orders have been placed yet."}
            </p>
          )}
        </div>
      )}
    </AdminLayout>
  );
}

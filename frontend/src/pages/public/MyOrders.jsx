import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { PackageCheck, ShoppingBag } from "lucide-react";
import { getMyOrders } from "../../services/orders";

const statusClass = {
  Pending: "bg-amber-100 text-amber-800",
  Cooking: "bg-orange-100 text-orange-800",
  Ready: "bg-emerald-100 text-emerald-800",
  Accepted: "bg-blue-100 text-blue-800",
  "At cafe": "bg-blue-100 text-blue-800",
  "Picked up": "bg-indigo-100 text-indigo-800",
  "On the way": "bg-indigo-100 text-indigo-800",
  Delivered: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-700",
};

export default function MyOrders() {
  const token = localStorage.getItem("customerToken");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const refreshOrders = () => getMyOrders(token)
      .then((items) => {
        if (active) {
          setOrders(items);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Could not load your orders.");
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

  if (!token) return <Navigate to="/customer/login" replace />;

  return (
    <main className="min-h-[70vh] bg-stone-50 px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">
          Order history
        </p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">My Orders</h1>

        {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>}

        {loading ? (
          <p role="status" className="mt-8 rounded-2xl bg-white p-10 text-center text-sm text-slate-500">Loading your orders...</p>
        ) : !orders.length ? (
          <section className="mt-8 rounded-3xl border border-orange-100 bg-white p-10 text-center shadow-sm">
            <ShoppingBag size={52} className="mx-auto text-orange-500" />
            <h2 className="mt-5 text-xl font-bold">No orders yet</h2>
            <p className="mt-2 text-slate-500">Your cafe orders will appear here.</p>
            <Link to="/menu" className="mt-6 inline-flex rounded-full bg-orange-500 px-6 py-3 text-sm font-bold text-white hover:bg-orange-600">
              Browse the menu
            </Link>
          </section>
        ) : (
          <div className="mt-8 space-y-4">
            {orders.map((order) => (
              <article key={order._id} className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <PackageCheck size={22} />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Order #{String(order._id).slice(-8).toUpperCase()}
                      </p>
                      <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${statusClass[order.status] || "bg-slate-100 text-slate-700"}`}>
                        {order.status}
                      </span>
                      <p className="mt-2 text-sm text-slate-500">
                        {order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s) · {order.paymentMethod}
                      </p>
                      <ul className="mt-3 space-y-1 text-sm text-slate-600">
                        {order.items.map((item, index) => (
                          <li key={`${item.name}-${index}`}>{item.quantity}× {item.name}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xl font-black text-orange-600">৳{Number(order.total).toLocaleString("en-BD")}</p>
                    <p className="mt-1 text-xs text-slate-400">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

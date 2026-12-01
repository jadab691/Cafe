import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PackageCheck, ShoppingBag } from "lucide-react";
import { getMyOrders, reviewRider } from "../../services/orders";

const stages = [
  "Received",
  "Preparing",
  "Ready",
  "Rider assigned",
  "Picked up",
  "On the way",
  "Delivered",
];

const statusDetails = {
  Pending: { label: "Order received", stage: 0 },
  Cooking: { label: "Being prepared", stage: 1 },
  Ready: { label: "Ready for delivery", stage: 2 },
  Accepted: { label: "Rider assigned", stage: 3 },
  "At cafe": { label: "Rider at cafe", stage: 3 },
  "Picked up": { label: "Picked up by rider", stage: 4 },
  "On the way": { label: "On the way", stage: 5 },
  Delivered: { label: "Delivered", stage: 6 },
  Cancelled: { label: "Cancelled", stage: -1 },
};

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

function OrderCard({ order, onReviewed }) {
  const detail = statusDetails[order.status] || {
    label: order.status,
    stage: -1,
  };
  const items = Array.isArray(order.items) ? order.items : [];
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const [rating, setRating] = useState(order.riderReview?.rating || 0);
  const [comment, setComment] = useState(order.riderReview?.comment || "");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const submitReview = async (event) => {
    event.preventDefault();
    if (!rating || submittingReview) return;
    setSubmittingReview(true);
    setReviewError("");
    try {
      const updated = await reviewRider(
        localStorage.getItem("customerToken"),
        order._id,
        { rating, comment },
      );
      onReviewed(updated);
    } catch (requestError) {
      setReviewError(requestError.message || "Could not submit your rider review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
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
              {detail.label}
            </span>
            <p className="mt-2 text-sm text-slate-500">
              {itemCount} item(s) · {order.paymentMethod}
            </p>
            {order.customer?.address && (
              <p className="mt-2 text-sm text-slate-600">
                Delivery: {order.customer.address}
              </p>
            )}
          </div>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xl font-black text-orange-600">
            ৳{Number(order.total).toLocaleString("en-BD")}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
      </div>

      <ol
        aria-label={`Order progress: ${detail.label}`}
        className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4 lg:grid-cols-7"
      >
        {stages.map((stage, index) => {
          const complete = detail.stage >= index;
          return (
            <li
              key={stage}
              aria-current={detail.stage === index ? "step" : undefined}
              className={`flex items-center gap-2 text-xs font-semibold ${
                complete ? "text-emerald-700" : "text-slate-400"
              }`}
            >
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] ${
                complete ? "bg-emerald-100" : "bg-slate-100"
              }`}>
                {complete ? "✓" : index + 1}
              </span>
              {stage}
            </li>
          );
        })}
      </ol>

      <ul className="mt-5 space-y-1 border-t border-slate-100 pt-4 text-sm text-slate-600">
        {items.map((item, index) => (
          <li key={`${item.name}-${index}`}>{item.quantity}× {item.name}</li>
        ))}
      </ul>

      {order.status === "Delivered" && order.rider && (
        <section className="mt-5 rounded-xl border border-orange-100 bg-orange-50/40 p-4">
          {order.riderReview?.reviewedAt ? (
            <div>
              <p className="text-sm font-bold text-slate-900">
                Your review for {order.rider.name}
              </p>
              <p className="mt-2 text-lg text-orange-500" aria-label={`${order.riderReview.rating} out of 5 stars`}>
                {"★".repeat(order.riderReview.rating)}{"☆".repeat(5 - order.riderReview.rating)}
              </p>
              {order.riderReview.comment && (
                <p className="mt-1 text-sm text-slate-600">{order.riderReview.comment}</p>
              )}
            </div>
          ) : (
            <form onSubmit={submitReview}>
              <p className="text-sm font-bold text-slate-900">
                Review rider {order.rider.name}
              </p>
              <div className="mt-3 flex gap-1" aria-label="Choose a rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`${value} star${value === 1 ? "" : "s"}`}
                    className={`text-2xl ${value <= rating ? "text-orange-500" : "text-slate-300"}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                maxLength={500}
                rows={2}
                placeholder="Share feedback about your rider"
                className="mt-3 w-full rounded-lg border border-orange-100 bg-white px-3 py-2 text-sm outline-none focus:border-orange-400"
              />
              {reviewError && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">{reviewError}</p>}
              <button
                type="submit"
                disabled={!rating || submittingReview}
                className="mt-3 rounded-full bg-orange-500 px-5 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submittingReview ? "Submitting..." : "Submit review"}
              </button>
            </form>
          )}
        </section>
      )}
    </article>
  );
}

export default function OrderHistory({ title = "My Orders" }) {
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

  return (
    <section>
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">
        Order history
      </p>
      <h2 className="mt-2 text-2xl font-black sm:text-3xl">{title}</h2>

      {error && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p role="status" className="mt-6 rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
          Loading your orders...
        </p>
      ) : !orders.length ? (
        <section className="mt-6 rounded-3xl border border-orange-100 bg-white p-10 text-center shadow-sm">
          <ShoppingBag size={48} className="mx-auto text-orange-500" />
          <h3 className="mt-5 text-xl font-bold">No orders yet</h3>
          <p className="mt-2 text-slate-500">Your cafe orders will appear here.</p>
          <Link to="/menu" className="mt-6 inline-flex rounded-full bg-orange-500 px-6 py-3 text-sm font-bold text-white hover:bg-orange-600">
            Browse the menu
          </Link>
        </section>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              onReviewed={(updated) => setOrders((current) =>
                current.map((item) => item._id === updated._id ? updated : item),
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}

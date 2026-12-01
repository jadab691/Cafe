import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { SectionTitle } from "../../components/admin/AdminControls";
import { getRiderReviews } from "../../services/admin";

export default function Reviews() {
  const token = localStorage.getItem("adminToken");
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getRiderReviews(token)
      .then((items) => {
        if (active) setReviews(items);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Could not load rider reviews.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;
  const fiveStarCount = reviews.filter((review) => review.rating === 5).length;
  const needsAttention = reviews.filter((review) => review.rating <= 2).length;

  return (
    <AdminLayout>
      <SectionTitle
        eyebrow="Customer Feedback"
        title="Reviews & Ratings"
        description="Monitor rider reviews and customer satisfaction."
        action={<span className="rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">★ {average.toFixed(1)} Avg Rating</span>}
      />

      <dl className="mb-8 grid grid-cols-1 gap-4 border-y border-orange-100 py-5 md:grid-cols-3">
        <div className="border-l-2 border-orange-200 pl-4">
          <dt className="text-sm font-semibold text-slate-500">Total Reviews</dt>
          <dd className="mt-2 text-3xl font-extrabold text-slate-900">{reviews.length}</dd>
        </div>
        <div className="border-l-2 border-orange-200 pl-4">
          <dt className="text-sm font-semibold text-slate-500">5-Star Reviews</dt>
          <dd className="mt-2 text-3xl font-extrabold text-slate-900">{fiveStarCount}</dd>
        </div>
        <div className="border-l-2 border-orange-200 pl-4">
          <dt className="text-sm font-semibold text-slate-500">Needs Attention</dt>
          <dd className="mt-2 text-3xl font-extrabold text-red-600">{needsAttention}</dd>
        </div>
      </dl>

      <section aria-labelledby="recent-feedback-heading">
        <h2 id="recent-feedback-heading" className="mb-4 text-lg font-extrabold text-slate-900">Recent Feedback</h2>
        {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
        {loading && <p role="status" className="py-8 text-center text-sm text-slate-500">Loading rider reviews...</p>}
        <div className="divide-y divide-orange-100 border-y border-orange-100">
          {!loading && !reviews.length && (
            <p className="py-8 text-center text-sm text-slate-500">No rider reviews yet.</p>
          )}
          {reviews.map((review) => (
            <article key={review.id} className="flex flex-col gap-3 py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">{review.customer}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(review.date).toLocaleString()} · Rider {review.rider?.name || "Unknown"} · Order #{String(review.orderId).slice(-8).toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-orange-500 text-lg">
                    {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                  </span>
                </div>
              </div>
              <p className="text-sm text-slate-700 italic border-l-4 border-orange-200 pl-3">"{review.comment}"</p>
            </article>
          ))}
        </div>
      </section>
    </AdminLayout>
  );
}
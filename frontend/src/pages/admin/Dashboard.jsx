import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { SectionTitle } from "../../components/admin/AdminControls";
import { getAdminOrders } from "../../services/admin";
import {
  DashboardMetrics,
  OrderPipeline,
  PendingOrdersNotice,
  QuickActions,
  RecentOrders,
} from "./DashboardSections";

export default function Dashboard() {
  const token = localStorage.getItem("adminToken");
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAdminOrders(token)
      .then((items) => {
        if (active) setOrders(items);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Could not load dashboard orders.");
      });
    return () => {
      active = false;
    };
  }, [token]);
  const pending = orders.filter((order) => order.status === "Pending").length;

  return (
    <AdminLayout>
      <SectionTitle
        eyebrow="Menu operations"
        title="Admin Dashboard"
        description="Your kitchen overview at a glance."
        action={
          <span className="rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
            ● Kitchen Online
          </span>
        }
      />

      {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
      <PendingOrdersNotice count={pending} />
      <DashboardMetrics orders={orders} />

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <OrderPipeline orders={orders} />
        <QuickActions />
      </div>

      <RecentOrders orders={orders.slice(0, 5)} />
    </AdminLayout>
  );
}

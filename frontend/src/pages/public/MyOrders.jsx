import { Navigate } from "react-router-dom";
import OrderHistory from "../../components/customer/OrderHistory";

export default function MyOrders() {
  const token = localStorage.getItem("customerToken");

  if (!token) return <Navigate to="/customer/login" replace />;

  return (
    <main className="min-h-[70vh] bg-stone-50 px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <h1 className="sr-only">My Orders</h1>
        <OrderHistory />
      </div>
    </main>
  );
}

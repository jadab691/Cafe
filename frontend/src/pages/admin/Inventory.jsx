import { useMemo, useState } from "react";
import AdminLayout from "./AdminLayout";
import { PrimaryButton, SearchBox, SectionTitle } from "../../components/admin/AdminControls";

const initialItems = [
  { id: 1, name: "Beef patties", category: "Protein", stock: 18, unit: "packs", minimum: 24, status: "Low" },
  { id: 2, name: "Mozzarella cheese", category: "Dairy", stock: 32, unit: "kg", minimum: 15, status: "Good" },
  { id: 3, name: "Burger buns", category: "Bakery", stock: 8, unit: "packs", minimum: 20, status: "Critical" },
  { id: 4, name: "Fresh tomatoes", category: "Produce", stock: 14, unit: "kg", minimum: 12, status: "Good" },
  { id: 5, name: "Pasta shells", category: "Dry goods", stock: 11, unit: "kg", minimum: 18, status: "Low" },
  { id: 6, name: "Lemon syrup", category: "Beverage", stock: 26, unit: "bottles", minimum: 10, status: "Good" },
];

export default function Inventory() {
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [notice, setNotice] = useState("");

  const visible = useMemo(
    () =>
      items.filter(
        (item) =>
          (filter === "All" || item.status === filter) &&
          `${item.name} ${item.category}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [items, filter, search],
  );

  const restock = (id) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              stock: item.stock + item.minimum,
              status: "Good",
            }
          : item,
      ),
    );
    setNotice("Inventory quantity updated successfully.");
  };

  return (
    <AdminLayout>
      <SectionTitle
        eyebrow="Supply operations"
        title="Inventory"
        description="Track ingredients, low-stock alerts and replenishment."
        action={
          <span className="rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
            {items.filter((item) => item.status !== "Good").length} items need attention
          </span>
        }
      />

      {notice && (
        <div className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800">
          {notice}
        </div>
      )}

      <dl className="mb-6 grid grid-cols-3 gap-3 rounded-2xl border border-emerald-100 bg-white p-5">
        <div>
          <dt className="text-xs text-slate-500">Total Items</dt>
          <dd className="mt-1 text-2xl font-black">{items.length}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Low Stock</dt>
          <dd className="mt-1 text-2xl font-black text-orange-600">
            {items.filter((item) => item.status === "Low").length}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Critical</dt>
          <dd className="mt-1 text-2xl font-black text-red-600">
            {items.filter((item) => item.status === "Critical").length}
          </dd>
        </div>
      </dl>

      <div className="mb-4"><SearchBox value={search} onChange={setSearch} placeholder="Search ingredient or category..." /></div>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {["All", "Good", "Low", "Critical"].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${
              filter === item ? "bg-emerald-600 text-white" : "bg-white text-slate-600"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white">
        {visible.map((item) => (
          <article
            key={item.id}
            className="grid gap-4 border-b border-emerald-50 p-4 last:border-b-0 sm:grid-cols-[1fr_auto_auto] sm:items-center"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">{item.category}</p>
              <h2 className="mt-1 font-black">{item.name}</h2>
              <p className="mt-1 text-xs text-slate-500">
                Minimum threshold: {item.minimum} {item.unit}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xl font-black">{item.stock} <span className="text-xs font-semibold text-slate-500">{item.unit}</span></p>
              <span
                className={`mt-1 inline-flex rounded-full px-2 py-1 text-[10px] font-bold ${
                  item.status === "Good"
                    ? "bg-emerald-100 text-emerald-800"
                    : item.status === "Low"
                      ? "bg-orange-100 text-orange-800"
                      : "bg-red-100 text-red-700"
                }`}
              >
                {item.status}
              </span>
            </div>
            <PrimaryButton
              type="button"
              onClick={() => restock(item.id)}
              className="px-4"
            >
              Restock
            </PrimaryButton>
          </article>
        ))}
        {visible.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">No inventory items match this filter.</p>
        )}
      </div>
    </AdminLayout>
  );
}

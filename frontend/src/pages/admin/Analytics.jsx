import { useMemo, useState } from "react";
import AdminLayout from "./AdminLayout";
import { SectionTitle } from "../../components/admin/AdminControls";

const salesByPeriod = {
  Today: { revenue: "৳24,850", orders: "68", average: "৳365", growth: "+14.2%" },
  "7 Days": { revenue: "৳168,420", orders: "462", average: "৳364", growth: "+8.7%" },
  "30 Days": { revenue: "৳712,900", orders: "1,946", average: "৳366", growth: "+21.4%" },
};

const bars = [42, 55, 48, 68, 62, 82, 74, 92, 78, 96, 88, 100];
const categories = [
  { name: "Burgers", share: 42, revenue: "৳298,600" },
  { name: "Pizza", share: 27, revenue: "৳192,500" },
  { name: "Pasta", share: 18, revenue: "৳128,200" },
  { name: "Drinks", share: 13, revenue: "৳93,600" },
];

export default function Analytics() {
  const [period, setPeriod] = useState("Today");
  const summary = useMemo(() => salesByPeriod[period], [period]);

  return (
    <AdminLayout>
      <SectionTitle
        eyebrow="Performance"
        title="Sales Analytics"
        description="Understand sales, popular categories and peak order hours."
        action={
          <div className="flex rounded-full border border-emerald-100 bg-white p-1">
            {Object.keys(salesByPeriod).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPeriod(item)}
                className={`rounded-full px-3 py-2 text-xs font-bold transition ${
                  period === item
                    ? "bg-emerald-600 text-white"
                    : "text-slate-500 hover:text-emerald-700"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        }
      />

      <dl className="grid grid-cols-2 gap-3 rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-orange-50 p-5 lg:grid-cols-4">
        {[
          ["Net Revenue", summary.revenue],
          ["Completed Orders", summary.orders],
          ["Average Order", summary.average],
          ["Revenue Growth", summary.growth],
        ].map(([label, value]) => (
          <div key={label} className="border-l-2 border-emerald-200 pl-3">
            <dt className="text-xs font-semibold text-slate-500">{label}</dt>
            <dd className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <section className="rounded-3xl border border-emerald-100 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Revenue</p>
              <h2 className="mt-1 text-lg font-black">Hourly order value</h2>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              Peak: 8 PM
            </span>
          </div>
          <div className="mt-8 flex h-52 items-end gap-2 border-b border-slate-100 px-1">
            {bars.map((height, index) => (
              <div
                key={index}
                className="group flex h-full flex-1 items-end"
                title={`${index + 9}:00 - ৳${height * 240}`}
              >
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-300 transition group-hover:from-orange-500 group-hover:to-orange-200"
                  style={{ height: `${height}%` }}
                />
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between text-[10px] font-bold text-slate-400">
            <span>9 AM</span><span>1 PM</span><span>5 PM</span><span>9 PM</span>
          </div>
        </section>

        <section className="rounded-3xl border border-emerald-100 bg-white p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Sales mix</p>
          <h2 className="mt-1 text-lg font-black">Top categories</h2>
          <div className="mt-6 space-y-5">
            {categories.map((category) => (
              <div key={category.name}>
                <div className="flex items-end justify-between gap-3">
                  <span className="font-bold">{category.name}</span>
                  <span className="text-xs font-semibold text-slate-500">{category.revenue}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${category.share}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

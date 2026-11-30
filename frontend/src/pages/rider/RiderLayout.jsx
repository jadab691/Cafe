import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, useNavigate } from "react-router-dom";
import { getRider, updateAvailability } from "../../services/riders";

const navItems = [
  { label: "Overview", path: "/rider/dashboard", icon: "▦" },
  { label: "Deliveries", path: "/rider/deliveries", icon: "▤" },
  { label: "Earnings", path: "/rider/earnings", icon: "৳" },
  { label: "Profile", path: "/rider/profile", icon: "♟" },
];

export default function RiderLayout({ children }) {
  const navigate = useNavigate();
  const token = localStorage.getItem("riderToken");
  const [online, setOnline] = useState(
    localStorage.getItem("riderOnline") !== "false",
  );
  const [rider, setRider] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("rider") || "null");
    } catch {
      return null;
    }
  });
  const [availabilityError, setAvailabilityError] = useState("");
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    if (!token) return;
    let active = true;
    getRider(token)
      .then(({ rider: currentRider }) => {
        if (!active) return;
        setRider(currentRider);
        setOnline(currentRider.isAvailable);
        localStorage.setItem("rider", JSON.stringify(currentRider));
        localStorage.setItem("riderOnline", String(currentRider.isAvailable));
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401 || error.status === 404) {
          localStorage.removeItem("riderToken");
          localStorage.removeItem("rider");
          navigate("/rider/login", { replace: true });
        } else {
          setProfileError(error.message || "Could not verify rider session.");
        }
      });
    return () => {
      active = false;
    };
  }, [navigate, token]);

  if (!token) {
    return <Navigate to="/rider/login" replace />;
  }

  const toggleOnline = async () => {
    setAvailabilityError("");
    try {
      const { rider: updatedRider } = await updateAvailability(token, !online);
      setRider(updatedRider);
      setOnline(updatedRider.isAvailable);
      localStorage.setItem("rider", JSON.stringify(updatedRider));
      localStorage.setItem("riderOnline", String(updatedRider.isAvailable));
    } catch (error) {
      setAvailabilityError(error.message || "Could not update availability.");
    }
  };

  const logout = () => {
    localStorage.removeItem("riderToken");
    localStorage.removeItem("rider");
    navigate("/rider/login");
  };

  return (
    <div className="min-h-screen bg-[#f3f8f5] text-slate-900 lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="hidden border-r border-emerald-100 bg-white lg:flex lg:flex-col">
        <Link to="/rider/dashboard" className="flex h-20 items-center gap-3 px-7">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-xl text-white shadow-lg shadow-emerald-100">
            C
          </span>
          <span className="text-xl font-black">
            Cafe<span className="text-emerald-600">.</span>
            <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
              Rider
            </span>
          </span>
        </Link>

        <nav className="flex-1 space-y-1 px-4 py-5">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`
              }
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-xs shadow-sm">
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-emerald-100 p-4">
          <button
            type="button"
            onClick={toggleOnline}
            className={`mb-3 flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold ${
              online
                ? "bg-emerald-600 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <span>{online ? "You are online" : "You are offline"}</span>
            <span className={`h-2.5 w-2.5 rounded-full ${online ? "bg-white" : "bg-slate-400"}`} />
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full rounded-xl px-4 py-2.5 text-left text-sm font-bold text-slate-400 hover:bg-red-50 hover:text-red-600"
          >
            Log out
          </button>
        </div>
      </aside>

      <main className="min-w-0 pb-24 lg:pb-0">
        <header className="flex h-20 items-center justify-between border-b border-emerald-100 bg-white px-4 sm:px-7 lg:px-8">
          <Link to="/rider/dashboard" className="flex items-center gap-2 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 font-black text-white">
              C
            </span>
            <span className="font-black">Cafe<span className="text-emerald-600">.</span></span>
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <button
              type="button"
              onClick={toggleOnline}
              className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${
                online
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${online ? "animate-pulse bg-emerald-500" : "bg-slate-400"}`} />
              {online ? "Online" : "Offline"}
            </button>
            <Link
              to="/rider/profile"
              aria-label="Rider profile"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-black text-emerald-800"
            >
              {rider?.name?.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "R"}
            </Link>
          </div>
        </header>
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-7 lg:px-8 lg:py-8">
          {availabilityError && (
            <p role="alert" className="mb-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-semibold text-red-700">
              {availabilityError}
            </p>
          )}
          {profileError && (
            <p role="alert" className="mb-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-semibold text-red-700">
              {profileError}
            </p>
          )}
          {children}
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 border-t border-emerald-100 bg-white px-2 py-2 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] lg:hidden">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-bold ${
                isActive ? "text-emerald-700" : "text-slate-400"
              }`
            }
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

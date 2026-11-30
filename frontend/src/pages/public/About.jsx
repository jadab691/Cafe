import { Link } from "react-router-dom";
import { Clock3, Heart, Leaf, MapPin, Utensils } from "lucide-react";

const values = [
  {
    icon: Leaf,
    title: "Fresh ingredients",
    text: "We choose quality ingredients and prepare every plate with care.",
  },
  {
    icon: Heart,
    title: "Made with love",
    text: "Warm hospitality and thoughtful service are at the heart of our cafe.",
  },
  {
    icon: Clock3,
    title: "Always on time",
    text: "Fast preparation and reliable delivery keep your meal at its best.",
  },
];

export default function About() {
  return (
    <main className="min-h-screen bg-[#fffdf8] text-slate-900">
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-amber-50 px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-orange-600">
              Our story
            </p>
            <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">
              A neighborhood cafe for
              <span className="text-orange-500"> everyday cravings.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Cafe brings comforting classics and fresh favorites together
              in one welcoming place. From the first bite to the last sip,
              every order is made to brighten your day.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/menu"
                className="rounded-full bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:bg-orange-600"
              >
                Explore our menu
              </Link>
              <Link
                to="/contact"
                className="rounded-full border border-orange-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 transition hover:border-orange-400"
              >
                Get in touch
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-orange-200/70 blur-2xl" />
            <img
              src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=85"
              alt="Friends enjoying a meal at Cafe"
              className="relative h-[420px] w-full rounded-[2.5rem] object-cover shadow-2xl shadow-orange-100"
            />
            <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-orange-100 bg-white px-5 py-4 shadow-xl">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                <Utensils size={21} />
              </span>
              <div>
                <p className="text-xl font-black">Fresh daily</p>
                <p className="text-xs font-semibold text-slate-500">Made for every appetite</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">
              Why choose us
            </p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              Good food is only the beginning
            </h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {values.map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="rounded-3xl border border-orange-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                  <Icon size={22} />
                </span>
                <h3 className="mt-5 text-xl font-bold">{title}</h3>
                <p className="mt-2 leading-7 text-slate-500">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 rounded-[2rem] bg-slate-900 px-7 py-9 text-white sm:px-10 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-orange-400">Visit us</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Your table is waiting.</h2>
            <p className="mt-2 flex items-center gap-2 text-slate-300">
              <MapPin size={17} className="text-orange-400" />
              Gulshan, Dhaka · Open daily, 10 AM–11 PM
            </p>
          </div>
          <Link
            to="/menu"
            className="shrink-0 rounded-full bg-orange-500 px-6 py-3 text-center text-sm font-bold transition hover:bg-orange-600"
          >
            Order something delicious
          </Link>
        </div>
      </section>
    </main>
  );
}

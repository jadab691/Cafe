import { useState } from "react";
import { Clock3, Mail, MapPin, Phone } from "lucide-react";

export default function Contact() {
  const [sent, setSent] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <main className="min-h-screen bg-[#fffdf8] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">
            Contact us
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
            How can we help?
          </h1>
          <p className="mt-4 text-lg leading-8 text-slate-600">
            Questions, feedback or a special request? We would love to hear from you.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
          <section className="space-y-4">
            {[
              { icon: MapPin, title: "Visit", text: "Gulshan Avenue, Dhaka" },
              { icon: Phone, title: "Call", text: "+880 1700 000 000" },
              { icon: Mail, title: "Email", text: "support@cafe.com" },
              { icon: Clock3, title: "Hours", text: "Every day, 10 AM–11 PM" },
            ].map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="flex items-center gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-500">{title}</p>
                  <p className="mt-0.5 font-bold text-slate-900">{text}</p>
                </div>
              </article>
            ))}
          </section>

          <section className="rounded-3xl border border-orange-100 bg-white p-6 shadow-lg sm:p-8">
            {sent ? (
              <div className="flex min-h-80 flex-col items-center justify-center text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
                  ✓
                </span>
                <h2 className="mt-5 text-2xl font-black">Message received</h2>
                <p className="mt-2 max-w-sm text-slate-500">
                  Thanks for reaching out. Our cafe team will respond shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 rounded-full border border-orange-200 px-5 py-2.5 text-sm font-bold text-orange-600"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-bold text-slate-700">
                  Name
                  <input
                    required
                    name="name"
                    placeholder="Your name"
                    className="mt-2 h-12 w-full rounded-xl border border-stone-200 px-4 font-normal outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                  />
                </label>
                <label className="text-sm font-bold text-slate-700">
                  Email
                  <input
                    required
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    className="mt-2 h-12 w-full rounded-xl border border-stone-200 px-4 font-normal outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                  />
                </label>
                <label className="text-sm font-bold text-slate-700 sm:col-span-2">
                  Message
                  <textarea
                    required
                    name="message"
                    rows="6"
                    placeholder="Tell us how we can help..."
                    className="mt-2 w-full resize-none rounded-xl border border-stone-200 px-4 py-3 font-normal outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                  />
                </label>
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-xl bg-orange-500 px-6 py-3.5 font-bold text-white shadow-lg shadow-orange-100 transition hover:bg-orange-600"
                >
                  Send message
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

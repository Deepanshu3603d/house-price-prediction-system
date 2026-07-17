import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "House Price Prediction System" },
      {
        name: "description",
        content:
          "Estimate the market price of a house using a machine learning model.",
      },
    ],
  }),
  component: Index,
});

type FormState = {
  area: string;
  bedrooms: string;
  bathrooms: string;
  stories: string;
  parking: string;
  mainroad: string;
  guestroom: string;
  basement: string;
  hotwaterheating: string;
  airconditioning: string;
  prefarea: string;
  furnishingstatus: string;
};

const initial: FormState = {
  area: "",
  bedrooms: "",
  bathrooms: "",
  stories: "",
  parking: "",
  mainroad: "yes",
  guestroom: "no",
  basement: "no",
  hotwaterheating: "no",
  airconditioning: "yes",
  prefarea: "no",
  furnishingstatus: "furnished",
};

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

const labelCls =
  "mb-1.5 block text-sm font-medium text-slate-700";

function Index() {
  const [form, setForm] = useState<FormState>(initial);
  const [loading, setLoading] = useState(false);
  const [price, setPrice] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const set =
    (k: keyof FormState) =>
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) =>
      setForm((f) => ({
        ...f,
        [k]: e.target.value,
      }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();

    setLoading(true);
    setError(null);
    setPrice(null);

    try {
      const payload = {
        area: Number(form.area),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        stories: Number(form.stories),
        parking: Number(form.parking),
        mainroad: form.mainroad,
        guestroom: form.guestroom,
        basement: form.basement,
        hotwaterheating: form.hotwaterheating,
        airconditioning: form.airconditioning,
        prefarea: form.prefarea,
        furnishingstatus: form.furnishingstatus,
      };

      const response = await fetch("/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Prediction failed");
      }

      setPrice(result.price);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  const formatted =
    price !== null
      ? new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }).format(price)
      : null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-3xl">

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">

          <h1 className="text-center text-4xl font-bold mb-3">
            🏠 House Price Prediction System
          </h1>

          <p className="text-center text-slate-600 mb-8">
            Predict house prices using your Machine Learning model.
          </p>

          <form onSubmit={onSubmit} className="space-y-6">

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

              {[
                { key: "area", label: "Area (sq ft)" },
                { key: "bedrooms", label: "Bedrooms" },
                { key: "bathrooms", label: "Bathrooms" },
                { key: "stories", label: "Stories" },
                { key: "parking", label: "Parking Spaces" },
              ].map((item) => (
                <div key={item.key}>
                  <label className={labelCls}>{item.label}</label>

                  <input
                    type="number"
                    required
                    className={inputCls}
                    value={form[item.key as keyof FormState]}
                    onChange={set(item.key as keyof FormState)}
                  />
                </div>
              ))}

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

              {[
                ["mainroad", "Main Road"],
                ["guestroom", "Guest Room"],
                ["basement", "Basement"],
                ["hotwaterheating", "Hot Water Heating"],
                ["airconditioning", "Air Conditioning"],
                ["prefarea", "Preferred Area"],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className={labelCls}>{label}</label>

                  <select
                    className={inputCls}
                    value={form[key as keyof FormState]}
                    onChange={set(key as keyof FormState)}
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
              ))}

              <div className="md:col-span-2 lg:col-span-3">

                <label className={labelCls}>
                  Furnishing Status
                </label>

                <select
                  className={inputCls}
                  value={form.furnishingstatus}
                  onChange={set("furnishingstatus")}
                >
                  <option value="furnished">Furnished</option>
                  <option value="semi-furnished">
                    Semi-Furnished
                  </option>
                  <option value="unfurnished">
                    Unfurnished
                  </option>
                </select>

              </div>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition"
            >
              {loading ? "Predicting..." : "Predict Price"}
            </button>

          </form>

          {error && (
            <div className="mt-6 p-4 rounded-xl bg-red-100 text-red-700">
              {error}
            </div>
          )}

          {formatted && (
            <div className="mt-8 p-6 rounded-2xl bg-blue-600 text-center text-white">

              <p className="text-lg">
                Predicted House Price
              </p>

              <h2 className="text-5xl font-bold mt-2">
                {formatted}
              </h2>

            </div>
          )}

        </div>

      </div>
    </main>
  );
}
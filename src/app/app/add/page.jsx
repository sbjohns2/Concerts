"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import ArtistAutocomplete from "@/components/ArtistAutocomplete";
import {
  COST_FIELDS,
  formatCurrency,
  funLabel,
  num,
  totalCost,
} from "@/lib/concertMath";

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC",
];

const emptyForm = {
  concert_name: "",
  artist: "",
  artist_image_url: "",
  venue: "",
  city: "",
  state: "",
  concert_date: "",
  distance_from_home: "",
  hours_at_event: "",
  notes: "",
  ticket_cost: "",
  ticket_fees: "",
  parking_cost: "",
  food_drink_cost: "",
  merchandise_cost: "",
  lodging_cost: "",
  travel_cost: "",
  other_cost: "",
  fun_rating: 7,
};

function Field({ label, hint, required, children, htmlFor }) {
  return (
    <label className="form-control w-full" htmlFor={htmlFor}>
      <div className="label py-1">
        <span className="label-text font-medium">
          {label}
          {required ? <span className="text-error"> *</span> : null}
        </span>
      </div>
      {children}
      {hint ? (
        <div className="label py-0">
          <span className="label-text-alt opacity-70">{hint}</span>
        </div>
      ) : null}
    </label>
  );
}

export default function AddConcertPage() {
  const { supabase, user } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const liveTotal = useMemo(() => totalCost(form), [form]);

  const update = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!supabase || !user) {
      setError("You need to be signed in to save a concert.");
      return;
    }

    if (!form.concert_name || !form.artist || !form.venue || !form.city || !form.state || !form.concert_date) {
      setError("Please fill in the required fields marked with *.");
      return;
    }

    let artistImageUrl = (form.artist_image_url || "").trim();
    if (!artistImageUrl && form.artist.trim()) {
      try {
        const res = await fetch(
          `/api/artist-search?q=${encodeURIComponent(form.artist.trim())}&limit=1`
        );
        const data = await res.json();
        artistImageUrl = data.results?.[0]?.picture || "";
      } catch {
        /* best-effort; save without photo */
      }
    }

    const payload = {
      user_id: user.id,
      concert_name: form.concert_name.trim(),
      artist: form.artist.trim(),
      artist_image_url: artistImageUrl || null,
      venue: form.venue.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      concert_date: form.concert_date,
      distance_from_home: num(form.distance_from_home),
      hours_at_event: num(form.hours_at_event) || 1,
      ticket_cost: num(form.ticket_cost),
      ticket_fees: num(form.ticket_fees),
      parking_cost: num(form.parking_cost),
      food_drink_cost: num(form.food_drink_cost),
      merchandise_cost: num(form.merchandise_cost),
      lodging_cost: num(form.lodging_cost),
      travel_cost: num(form.travel_cost),
      other_cost: num(form.other_cost),
      fun_rating: Math.max(1, Math.min(10, parseInt(form.fun_rating, 10) || 1)),
      notes: form.notes?.trim() || null,
    };

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from("concerts").insert(payload);
      if (insertError) throw insertError;
      setSuccess(`"${payload.concert_name}" was saved. Total cost: ${formatCurrency(liveTotal)}.`);
      setForm(emptyForm);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      setError(err?.message || "Could not save concert. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold">Add a concert</h2>
        <p className="opacity-70">
          Log the show, the spending, and the vibe. The total cost updates as you type.
        </p>
      </div>

      {success ? (
        <div role="alert" className="alert alert-success">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="stroke-current shrink-0 h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>{success}</span>
        </div>
      ) : null}

      {error ? (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* CONCERT DETAILS */}
        <section className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="card-title">Concert details</h3>
                <p className="text-sm opacity-70">Who played, where, and when.</p>
              </div>
              <span className="badge badge-primary badge-outline">Step 1</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 mt-4">
              <Field label="Concert name" required htmlFor="concert_name" hint="e.g. The Eras Tour, Night 2">
                <input
                  id="concert_name"
                  className="input input-bordered w-full"
                  value={form.concert_name}
                  onChange={(e) => update("concert_name", e.target.value)}
                  required
                />
              </Field>

              <Field
                label="Artist or band"
                required
                htmlFor="artist"
                hint="Type to search — pick a match to attach a photo, or just type any name."
              >
                <ArtistAutocomplete
                  id="artist"
                  value={form.artist}
                  imageUrl={form.artist_image_url}
                  required
                  onChange={({ name, imageUrl }) => {
                    setForm((f) => ({
                      ...f,
                      artist: name,
                      artist_image_url: imageUrl || "",
                    }));
                  }}
                />
              </Field>

              <Field label="Venue" required htmlFor="venue">
                <input
                  id="venue"
                  className="input input-bordered w-full"
                  value={form.venue}
                  onChange={(e) => update("venue", e.target.value)}
                  required
                />
              </Field>

              <Field label="Concert date" required htmlFor="concert_date">
                <input
                  id="concert_date"
                  type="date"
                  className="input input-bordered w-full"
                  value={form.concert_date}
                  onChange={(e) => update("concert_date", e.target.value)}
                  required
                />
              </Field>

              <Field label="City" required htmlFor="city">
                <input
                  id="city"
                  className="input input-bordered w-full"
                  value={form.city}
                  onChange={(e) => update("city", e.target.value)}
                  required
                />
              </Field>

              <Field label="State" required htmlFor="state">
                <select
                  id="state"
                  className="select select-bordered w-full"
                  value={form.state}
                  onChange={(e) => update("state", e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Pick a state
                  </option>
                  {US_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Distance from home (miles)"
                htmlFor="distance_from_home"
                hint="Roughly how far you traveled, one-way or round-trip — your call."
              >
                <input
                  id="distance_from_home"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.1"
                  className="input input-bordered w-full"
                  value={form.distance_from_home}
                  onChange={(e) => update("distance_from_home", e.target.value)}
                />
              </Field>

              <Field
                label="Hours at the event"
                htmlFor="hours_at_event"
                hint="Best guess of how long you were actually there (used for cost per hour)."
              >
                <input
                  id="hours_at_event"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.25"
                  className="input input-bordered w-full"
                  value={form.hours_at_event}
                  onChange={(e) => update("hours_at_event", e.target.value)}
                />
              </Field>

              <div className="md:col-span-2">
                <Field label="Notes" htmlFor="notes" hint="Setlist highlights, who you went with, any drama, etc.">
                  <textarea
                    id="notes"
                    rows={3}
                    className="textarea textarea-bordered w-full"
                    value={form.notes}
                    onChange={(e) => update("notes", e.target.value)}
                  />
                </Field>
              </div>
            </div>
          </div>
        </section>

        {/* COSTS */}
        <section className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="card-title">Costs</h3>
                <p className="text-sm opacity-70">
                  Enter what you spent on each. Leave blank or 0 if it didn&apos;t apply.
                </p>
              </div>
              <div className="stat bg-base-200 rounded-box py-2 px-4">
                <div className="stat-title text-xs">Total so far</div>
                <div className="stat-value text-2xl text-primary">
                  {formatCurrency(liveTotal)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2 mt-4">
              {COST_FIELDS.map((f) => (
                <Field key={f.key} label={f.label} htmlFor={f.key}>
                  <label className="input input-bordered flex items-center gap-2">
                    <span className="opacity-60">$</span>
                    <input
                      id={f.key}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      className="grow"
                      placeholder="0.00"
                      value={form[f.key]}
                      onChange={(e) => update(f.key, e.target.value)}
                    />
                  </label>
                </Field>
              ))}
            </div>
          </div>
        </section>

        {/* FUN RATING */}
        <section className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="card-title">Fun rating</h3>
                <p className="text-sm opacity-70">
                  How fun was this concert? 1 = Terrible Time, 10 = Best Time Ever.
                </p>
              </div>
              <span className="badge badge-secondary badge-outline">Step 3</span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-4">
                <input
                  id="fun_rating"
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  className="range range-primary flex-1"
                  value={form.fun_rating}
                  onChange={(e) => update("fun_rating", parseInt(e.target.value, 10))}
                />
                <div className="text-center w-24">
                  <div className="text-3xl font-bold">{form.fun_rating}</div>
                  <div className="text-xs opacity-70">/ 10</div>
                </div>
              </div>
              <div className="flex justify-between text-[10px] sm:text-xs opacity-60 px-1">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </div>
              <div className="flex items-center justify-between text-xs opacity-70">
                <span>1 — Terrible Time</span>
                <span className="font-semibold opacity-100">
                  {funLabel(form.fun_rating)}
                </span>
                <span>10 — Best Time Ever</span>
              </div>
            </div>
          </div>
        </section>

        {/* SUBMIT */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sticky bottom-2 z-10">
          <div className="card bg-base-100 border border-base-300 shadow-sm grow">
            <div className="card-body py-3 flex-row items-center justify-between">
              <div>
                <div className="text-xs opacity-70">Total concert cost</div>
                <div className="text-xl font-bold text-primary">
                  {formatCurrency(liveTotal)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs opacity-70">Fun rating</div>
                <div className="text-xl font-bold">{form.fun_rating}/10</div>
              </div>
            </div>
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-lg sm:btn-md"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span className="loading loading-spinner loading-sm" /> Saving
              </>
            ) : (
              "Save concert"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

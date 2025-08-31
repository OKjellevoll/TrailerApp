import { useState } from "react";
import { Link } from "react-router-dom";

const LS_KEY = "mock_trailers_v1";

export default function TrailerCard({ trailer, user, onRated }) {
  const [score, setScore] = useState(7);
  const [saving, setSaving] = useState(false);

  function rateTrailerLocally(id, s) {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return;
    const list = JSON.parse(raw);
    const t = list.find((x) => x.id === id);
    if (!t) return;

    const total = t.ratingAvg * t.ratingCount + Number(s);
    t.ratingCount += 1;
    t.ratingAvg = Number((total / t.ratingCount).toFixed(1));
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  }

  async function doRate() {
    setSaving(true);
    try {
      rateTrailerLocally(trailer.id, score);
      onRated?.();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl overflow-hidden bg-white shadow-sm border border-slate-200">
      <Link to={`/trailers/${trailer.id}`}>
        <img
          src={trailer.poster}
          alt="poster"
          className="h-40 w-full object-cover"
        />
      </Link>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold leading-tight">
            <Link to={`/trailers/${trailer.id}`} className="hover:underline">
              {trailer.title}
            </Link>
          </h3>
          <span className="shrink-0 rounded-full bg-emerald-50 text-emerald-700 text-xs px-2 py-1">
            {Number(trailer.ratingAvg).toFixed(1)}/10
          </span>
        </div>

        <p className="mt-1 text-sm text-slate-600">{trailer.description}</p>

        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
          <span className="rounded bg-slate-100 px-2 py-0.5">
            {trailer.genre}
          </span>
          <span className="rounded bg-slate-100 px-2 py-0.5">
            {trailer.ageRating}
          </span>
        </div>

        {user && (
          <div className="mt-3 flex items-center gap-3">
            <input
              aria-label="Rating"
              type="range"
              min="1"
              max="10"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              className="flex-1"
            />
            <button
              onClick={doRate}
              disabled={saving}
              className="rounded-lg bg-emerald-600 text-white px-3 py-1.5 hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving ? "Saving…" : `Rate ${score}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
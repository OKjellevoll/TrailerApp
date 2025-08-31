import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const API_BASE = import.meta.env.VITE_API_URL || "";
const fileUrl = (p) =>
  !p ? "" : p.startsWith("http") ? p : `${API_BASE}/${p.replace(/^\/+/, "")}`;

const LS_KEY = "mock_trailers_v1";

export default function TrailerDetails({ user }) {
  const { id } = useParams();
  const [t, setT] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [summary, setSummary] = useState({ count: 0, avg: 0 });
  const [score, setScore] = useState(7);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  async function load() {
    setLoading(true);
    setErr("");
    try {
      if (API_BASE) {
        const [trRes, rsRes] = await Promise.all([
          fetch(`${API_BASE}/trailers/${id}`),
          fetch(`${API_BASE}/trailers/${id}/ratings`),
        ]);
        if (!trRes.ok) throw new Error(`trailer ${trRes.status}`);
        const tr = await trRes.json();
        const rs = rsRes.ok ? await rsRes.json() : { ratings: [], summary: { count: 0, avg: 0 } };
        setT(mapTrailer(tr));
        setRatings(rs.ratings || []);
        setSummary(rs.summary || { count: 0, avg: 0 });
      } else {
        const data = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
        setT(data.find((x) => x.id === id) || null);
      }
    } catch (e) {
      setErr("Failed to load trailer");
      console.warn(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function postRating() {
    if (!API_BASE) return;
    const token = localStorage.getItem("auth_token") || "";
    const res = await fetch(`${API_BASE}/trailers/${id}/ratings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ score }),
    });
    if (res.ok) {
      const data = await res.json();
      setSummary(data.summary);
      load();
    }
  }

  if (loading) return <p className="text-slate-500">Loading…</p>;
  if (!t) return <p className="text-slate-500">Not found.</p>;

  const firstRendition = t.renditions?.[0]?.path;

  return (
    <div className="space-y-6 text-black">
      {/* video / poster */}
      {t.videoUrl ? (
        <video className="w-full rounded-xl" src={t.videoUrl} controls poster={t.poster} />
      ) : firstRendition ? (
        <video className="w-full rounded-xl" src={fileUrl(firstRendition)} controls />
      ) : (
        <img src={t.poster} alt="poster" className="w-full rounded-xl" />
      )}

      <div>
        <h1 className="text-2xl font-semibold">{t.title || t.movieTitle}</h1>
        {t.status && <p className="text-sm text-slate-600">Status: {t.status}</p>}
        {t.description && <p className="text-slate-700 mt-2">{t.description}</p>}
      </div>

      {API_BASE && (
        <section className="rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Ratings</h2>
            <span className="text-sm text-slate-600">
              {summary.count} ratings • avg {Number(summary.avg || 0).toFixed(1)}/10
            </span>
          </div>

          {user && (
            <div className="mt-3 flex items-center gap-3">
              <input
                type="range"
                min="1"
                max="10"
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
              />
              <button
                onClick={postRating}
                className="rounded-lg bg-red-600 text-white px-3 py-1.5 hover:bg-red-700"
              >
                Rate {score}
              </button>
            </div>
          )}

          <ul className="mt-4 space-y-2">
            {ratings.map((r) => (
              <li key={r.user_id} className="text-sm text-slate-700">
                <span className="font-medium">{r.name || r.email}</span>: {r.score}/10
              </li>
            ))}
            {!ratings.length && <li className="text-sm text-slate-500">No ratings yet.</li>}
          </ul>
        </section>
      )}

      {err && <p className="text-sm text-red-600">{err}</p>}
    </div>
  );
}

function mapTrailer(tr) {
  return {
    id: tr.id,
    movieTitle: tr.movieTitle,
    description: tr.description,
    poster: tr.poster,
    renditions: tr.renditions,
    status: tr.status,
    videoUrl: tr.videoUrl,
  };
}

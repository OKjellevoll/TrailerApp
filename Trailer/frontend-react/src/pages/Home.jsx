import { useEffect, useMemo, useState } from "react";
import TrailerCard from "../components/TrailerCard";

const LS_KEY = "mock_trailers_v1";
const GENRES = [
  "Action",
  "Comedy",
  "Drama",
  "Horror",
  "Sci-Fi",
  "Romance",
  "Animation",
  "Thriller",
  "Adventure",
  "Fantasy",
];
const AGE_RATINGS = ["G", "PG", "PG-13", "R", "NC-17", "MA15+"];

function seed() {
  return [
    {
      id: "t101",
      title: "Skyfalling",
      genre: "Action",
      ageRating: "PG-13",
      description: "Rogue agent, big stunts, bigger explosions.",
      ratingAvg: 8.4,
      ratingCount: 125,
      poster: "https://picsum.photos/seed/skyfall/400/240",
      videoUrl: "",
    },
    {
      id: "t102",
      title: "Laugh Track",
      genre: "Comedy",
      ageRating: "PG",
      description: "A comedian’s worst night turned best story.",
      ratingAvg: 7.2,
      ratingCount: 78,
      poster: "https://picsum.photos/seed/laugh/400/240",
      videoUrl: "",
    },
    {
      id: "t103",
      title: "Moon Colony",
      genre: "Sci-Fi",
      ageRating: "PG-13",
      description: "First city on the moon, last hope for Earth.",
      ratingAvg: 8.9,
      ratingCount: 201,
      poster: "https://picsum.photos/seed/moon/400/240",
      videoUrl: "",
    },
    {
      id: "t104",
      title: "The Sea Below",
      genre: "Drama",
      ageRating: "PG",
      description: "Family, grief, and forgiveness on a fishing trawler.",
      ratingAvg: 8.1,
      ratingCount: 56,
      poster: "https://picsum.photos/seed/sea/400/240",
      videoUrl: "",
    },
  ];
}

export default function Home({ user }) {
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState("All");
  const [age, setAge] = useState("All");
  const [loading, setLoading] = useState(true);
  const [list, setList] = useState([]);

  function ensureSeed() {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) localStorage.setItem(LS_KEY, JSON.stringify(seed()));
  }

  function load() {
    ensureSeed();
    let data = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
    if (q) data = data.filter((t) => t.title.toLowerCase().includes(q.toLowerCase()));
    if (genre !== "All") data = data.filter((t) => t.genre === genre);
    if (age !== "All") data = data.filter((t) => t.ageRating === age);
    data = data.sort((a, b) => b.ratingAvg - a.ratingAvg);
    setList(data);
    setLoading(false);
  }

  // initial load
  useEffect(() => {
    setLoading(true);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // auto-load when filters change
  useEffect(() => {
    setLoading(true);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [genre, age]);

  const topRated = useMemo(() => list.slice(0, 4), [list]);

  return (
    <div className="space-y-8">
      {/* Search & filters */}
      <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="flex-1">
            <label className="text-sm text-slate-600">Search trailers</label>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") load();
              }}
              placeholder="e.g. Moon Colony"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="text-sm text-slate-600">Genre</label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option>All</option>
              {GENRES.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm text-slate-600">Age rating</label>
            <select
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option>All</option>
              {AGE_RATINGS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </div>

          <button
            onClick={load}
            className="h-[42px] sm:h-[40px] rounded-lg bg-emerald-600 text-white px-4 hover:bg-emerald-700"
          >
            Search
          </button>
        </div>
      </section>

      {/* Top rated */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-semibold">Top rated</h2>
        </div>
        {loading ? (
          <p className="text-slate-500">Loading…</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {topRated.map((t) => (
              <TrailerCard key={t.id} trailer={t} user={user} onRated={load} />
            ))}
          </div>
        )}
      </section>

      {/* All results */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-semibold">Results</h2>
          <span className="text-sm text-slate-500">{list.length} items</span>
        </div>
        {loading ? (
          <p className="text-slate-500">Loading…</p>
        ) : list.length === 0 ? (
          <p className="text-slate-500">No trailers found. Try a different search.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {list.map((t) => (
              <TrailerCard key={t.id} trailer={t} user={user} onRated={load} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
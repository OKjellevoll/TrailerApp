import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "";

export default function LoginModal({ onClose, onLogin }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [email, setEmail] = useState("admin@demo.test");
  const [password, setPassword] = useState("changeme");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setErr("");

    try {
      const url = `${API_BASE}/auth/${mode}`;
      const body =
        mode === "register"
          ? { email, password, name: name || undefined }
          : { email, password };

        console.log("API_BASE =", API_BASE);
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const m = await res.json().catch(() => ({}));
        throw new Error(m.error || `${mode} failed`);
      }

      const data = await res.json(); // { token, user }
      localStorage.setItem("auth_token", data.token);
      localStorage.setItem("auth_user", JSON.stringify(data.user));
      onLogin?.(data.user);           // pass the user up to App
      onClose();                      // close modal
    } catch (e) {
      setErr(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 p-4 sm:p-6 overflow-y-auto"
  onClick={onClose}
    >
      <div
        className="mx-auto my-20 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto"
    onClick={(e) => e.stopPropagation()} // keep clicks inside from closing
      >
        <h2 className="text-xl font-semibold">
          {mode === "login" ? "Log in" : "Register"}
        </h2>

        {err && <p className="mt-2 text-sm text-red-600">{err}</p>}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === "register" && (
            <div>
              <label className="text-sm text-slate-600">Name (optional)</label>
              <input
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
              />
            </div>
          )}

          <div>
            <label className="text-sm text-slate-600">Email</label>
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
            />
          </div>

          <div>
            <label className="text-sm text-slate-600">Password</label>
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              minLength={6}
            />
          </div>

          <button
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 text-white py-2 hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading
              ? mode === "login"
                ? "Signing in…"
                : "Creating…"
              : mode === "login"
              ? "Sign in"
              : "Create account"}
          </button>
        </form>

        <div className="mt-3 text-xs text-slate-600">
          {mode === "login" ? (
            <>
              No account?{" "}
              <button
                className="underline"
                onClick={() => setMode("register")}
              >
                Register
              </button>
            </>
          ) : (
            <>
              Have an account?{" "}
              <button className="underline" onClick={() => setMode("login")}>
                Log in
              </button>
            </>
          )}
        </div>

        <button
          onClick={onClose}
          className="mt-4 w-full rounded-lg border border-slate-300 py-2 hover:bg-slate-50"
        >
          Close
        </button>
      </div>
    </div>
  );
}

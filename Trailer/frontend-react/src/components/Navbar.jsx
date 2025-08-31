import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import LoginModal from "./LoginModal";
import { createPortal } from "react-dom";


export default function Navbar({ user, onLogin, onLogout }) {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-red-50/90 backdrop-blur-sm shadow-sm">
      <nav className="container mx-auto max-w-6xl flex items-center justify-between gap-4 px-4 sm:px-6 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-red-600 text-white font-bold">
            T
          </span>
          <span className="text-lg font-semibold tracking-tight text-red-800">
            TrailerApp
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <NavLink
            to="/"
           className={({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm ${isActive ? "text-red-700 font-semibold" : "text-slate-700 hover:text-slate-900"}`
}

          >
            Home
          </NavLink>

          {user && (
            <NavLink
              to="/add"
             className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm ${isActive ? "text-red-700 font-semibold" : "text-slate-700 hover:text-slate-900"}`
            }
            >
              Add trailer
            </NavLink>
          )}

          {!user ? (
            <button
              onClick={() => setShowLogin(true)}
              className="px-3 py-2 rounded-lg text-sm border border-red-200 text-red-800 hover:bg-red-100"
            >
              Log in
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-sm text-slate-700">
                {user.name || user.email}
              </span>
              <button
                onClick={onLogout}
                className="px-3 py-2 rounded-lg text-sm border border-red-200 text-red-800 hover:bg-red-100"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </nav>

      {showLogin &&
        createPortal(
          <LoginModal
            onClose={() => setShowLogin(false)}
            onLogin={(u) => { onLogin(u); setShowLogin(false); }}
          />,
          document.body
        )}
    </header>
  );
}

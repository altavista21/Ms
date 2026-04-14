import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { listenAuth } from "../services/auth";

export default function ProtectedRoute({ children }) {
  // undefined = still checking; null = not logged in; object = logged in
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const unsubscribe = listenAuth((authUser) => {
      setUser(authUser ?? null);
    });
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  // ── Loading spinner ──────────────────────────────────────────────────────
  if (user === undefined) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#f4f7fe]">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
            <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          </div>
          <p className="text-sm font-medium text-slate-500 tracking-wide">Memuat sesi…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

"use client";

import React, { useState, useEffect } from "react";
import { Lock, Phone, User, Building, LogIn, Sparkles, AlertCircle } from "lucide-react";
import { Locale, getDictionary } from "@/lib/i18n";

interface AuthModalProps {
  currentLocale: Locale;
  onSuccess: (user: any) => void;
  onClose: () => void;
}

export default function AuthModal({ currentLocale, onSuccess, onClose }: AuthModalProps) {
  const dict = getDictionary(currentLocale);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [mosqueId, setMosqueId] = useState("");
  const [teamId, setTeamId] = useState("");
  const [mosques, setMosques] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function loadMosques() {
      try {
        const res = await fetch("/api/mosques");
        const json = await res.json();
        if (json.mosques) {
          setMosques(json.mosques);
          if (json.mosques.length > 0) {
            setMosqueId(json.mosques[0].id);
          }
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadMosques();
  }, []);

  const selectedMosque = mosques.find((m) => m.id === mosqueId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const payload =
      mode === "login"
        ? { phone, password }
        : {
            phone,
            password,
            fullName,
            displayName: displayName || undefined,
            mosqueId,
            teamId: teamId || undefined,
          };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Authentication failed");
      } else {
        onSuccess(json.user);
      }
    } catch {
      setErrorMsg("Network error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4 animate-in zoom-in-95">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-2xl bg-[#126B50] text-white flex items-center justify-center mx-auto shadow-sm">
            <span className="font-black text-xl">RF</span>
          </div>
          <h3 className="font-black text-xl text-[#202C35]">
            {mode === "login" ? dict.login : dict.register}
          </h3>
          <p className="text-xs text-gray-400">{dict.tagline}</p>
        </div>

        {/* Tab switch between Login and Register */}
        <div className="flex bg-gray-100 p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setErrorMsg("");
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
              mode === "login" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
            }`}
          >
            {dict.login}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setErrorMsg("");
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
              mode === "register" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
            }`}
          >
            {dict.register}
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">
                  {dict.fullName}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dawud Ali"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">
                  {dict.displayName}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dawud A."
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">
                  {dict.selectMosque}
                </label>
                <select
                  value={mosqueId}
                  onChange={(e) => setMosqueId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold"
                >
                  {mosques.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.subcity})
                    </option>
                  ))}
                </select>
              </div>

              {selectedMosque?.teams?.length > 0 && (
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">
                    {dict.selectTeam} (Optional)
                  </label>
                  <select
                    value={teamId}
                    onChange={(e) => setTeamId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  >
                    <option value="">No Team Assigned Yet</option>
                    {selectedMosque.teams.map((t: any) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">
              {dict.phone}
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="tel"
                required
                placeholder="0911... or +251..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">
              {dict.password}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-duo-primary py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 mt-2"
          >
            <span>{loading ? "Please wait..." : mode === "login" ? dict.login : dict.register}</span>
          </button>
        </form>

        <button
          onClick={onClose}
          className="w-full text-center text-xs text-gray-400 font-semibold hover:text-gray-600"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

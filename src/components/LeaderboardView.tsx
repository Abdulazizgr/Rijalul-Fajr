"use client";

import React, { useState, useEffect } from "react";
import { Trophy, Flame, Building2, Users, Medal, Sparkles } from "lucide-react";
import { Locale, getDictionary } from "@/lib/i18n";

interface LeaderboardViewProps {
  currentLocale: Locale;
}

export default function LeaderboardView({ currentLocale }: LeaderboardViewProps) {
  const dict = getDictionary(currentLocale);
  const [activeCategory, setActiveCategory] = useState<"personal" | "team" | "mosque">("personal");
  const [mosqueSubTab, setMosqueSubTab] = useState<"consistency" | "size">("consistency");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLeaderboard() {
      setLoading(true);
      try {
        const res = await fetch(`/api/leaderboard?type=${activeCategory}`);
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, [activeCategory]);

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {/* Category Tabs: Personal, Team, Mosque */}
      <div className="bg-white rounded-3xl p-2 shadow-sm border border-gray-100 flex gap-1">
        <button
          onClick={() => setActiveCategory("personal")}
          className={`flex-1 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
            activeCategory === "personal"
              ? "bg-[#126B50] text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Flame className="w-4 h-4 text-amber-300" />
          <span>Personal Streaks</span>
        </button>

        <button
          onClick={() => setActiveCategory("team")}
          className={`flex-1 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
            activeCategory === "team"
              ? "bg-[#126B50] text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Teams</span>
        </button>

        <button
          onClick={() => setActiveCategory("mosque")}
          className={`flex-1 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
            activeCategory === "mosque"
              ? "bg-[#126B50] text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Mosques</span>
        </button>
      </div>

      {/* Sub-selector for Fair Mosque Competition */}
      {activeCategory === "mosque" && (
        <div className="flex gap-2">
          <button
            onClick={() => setMosqueSubTab("consistency")}
            className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
              mosqueSubTab === "consistency"
                ? "bg-amber-500 text-white border-amber-600 shadow-sm"
                : "bg-white text-gray-600 border-gray-200"
            }`}
          >
            Fair Play: Consistency Rate %
          </button>
          <button
            onClick={() => setMosqueSubTab("size")}
            className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
              mosqueSubTab === "size"
                ? "bg-amber-500 text-white border-amber-600 shadow-sm"
                : "bg-white text-gray-600 border-gray-200"
            }`}
          >
            Community Size (Total Members)
          </button>
        </div>
      )}

      {/* Leaderboard Table / Cards */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 space-y-3">
        {loading ? (
          <div className="py-16 text-center text-gray-400 font-medium">Loading rankings...</div>
        ) : activeCategory === "personal" ? (
          <div className="space-y-2">
            {data?.items?.map((item: any) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition ${
                  item.rank === 1
                    ? "bg-amber-50/70 border-amber-300"
                    : item.rank === 2
                    ? "bg-slate-50 border-slate-300"
                    : item.rank === 3
                    ? "bg-orange-50/70 border-orange-200"
                    : "bg-white border-gray-100"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full font-black text-xs flex items-center justify-center shrink-0 ${
                      item.rank === 1
                        ? "bg-amber-400 text-amber-900 shadow-sm"
                        : item.rank === 2
                        ? "bg-slate-300 text-slate-800"
                        : item.rank === 3
                        ? "bg-orange-300 text-orange-900"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {item.rank <= 3 ? <Medal className="w-4 h-4" /> : item.rank}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#202C35]">{item.displayName}</h4>
                    <p className="text-xs text-gray-400">
                      {item.mosqueName} • {item.subcity}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-amber-600 font-black text-sm justify-end">
                      <Flame className="w-4 h-4 fill-amber-500" />
                      <span>{item.currentStreak}d</span>
                    </div>
                    <p className="text-[10px] text-gray-400">Longest: {item.longestStreak}d</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : activeCategory === "team" ? (
          <div className="space-y-2">
            {data?.items?.map((t: any) => (
              <div
                key={t.id}
                className="p-3.5 rounded-2xl border border-gray-100 hover:border-emerald-200 bg-white flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-emerald-50 text-[#126B50] font-black text-xs flex items-center justify-center">
                    {t.rank}
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-[#202C35]">{t.teamName}</h4>
                    <p className="text-xs text-gray-400">
                      {t.mosqueName} • {t.memberCount} members
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-sm font-black text-[#126B50]">{t.totalPresent}</span>
                  <p className="text-[10px] uppercase font-bold text-gray-400">Total Fajrs</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Mosque Leaderboard */
          <div className="space-y-2">
            {(mosqueSubTab === "consistency"
              ? data?.byConsistency
              : data?.byCommunitySize
            )?.map((m: any) => (
              <div
                key={m.id}
                className="p-3.5 rounded-2xl border border-gray-100 hover:border-amber-200 bg-white flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-amber-50 text-amber-700 font-black text-xs flex items-center justify-center">
                    {m.rank}
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-[#202C35]">{m.name}</h4>
                    <p className="text-xs text-gray-400">
                      {m.subcity} Sub-city • {m.totalMembers} registered members
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  {mosqueSubTab === "consistency" ? (
                    <>
                      <span className="text-sm font-black text-amber-600">
                        {m.consistencyRate}%
                      </span>
                      <p className="text-[10px] uppercase font-bold text-gray-400">
                        Active Consistency
                      </p>
                    </>
                  ) : (
                    <>
                      <span className="text-sm font-black text-[#126B50]">{m.totalMembers}</span>
                      <p className="text-[10px] uppercase font-bold text-gray-400">Members</p>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

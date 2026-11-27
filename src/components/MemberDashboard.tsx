"use client";

import React from "react";
import { Flame, CheckCircle, XCircle, Clock, Award, Building, Users, Sparkles } from "lucide-react";
import { Locale, getDictionary } from "@/lib/i18n";

interface MemberDashboardProps {
  data: any;
  currentLocale: Locale;
  onNavigateToAchievements: () => void;
  onNavigateToLeaderboard: () => void;
}

export default function MemberDashboard({
  data,
  currentLocale,
  onNavigateToAchievements,
  onNavigateToLeaderboard,
}: MemberDashboardProps) {
  const dict = getDictionary(currentLocale);
  const user = data.user;
  const streak = data.streak || { currentStreak: 0, longestStreak: 0, totalDaysAttended: 0 };
  const todayStatus = data.todayStatus;
  const weekHistory = data.weekHistory || [];
  const achievements = data.achievements || [];

  const nextAchievement = achievements.find((a: any) => !a.isUnlocked) || achievements[0];

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Welcome & Affiliation Banner */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#126B50]">
            As-salamu alaykum
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#202C35]">
            {user.displayName || user.fullName}
          </h2>
          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-gray-500 font-medium">
            <span className="inline-flex items-center gap-1 bg-gray-50 px-2.5 py-1 rounded-full border border-gray-200">
              <Building className="w-3.5 h-3.5 text-[#126B50]" />
              {user.mosque?.name || "Grand Anwar Mosque"}
            </span>
            <span className="inline-flex items-center gap-1 bg-gray-50 px-2.5 py-1 rounded-full border border-gray-200">
              <Users className="w-3.5 h-3.5 text-[#D5AA55]" />
              {user.team?.name || "Team Badr"}
            </span>
          </div>
        </div>

        {/* Big Duolingo-style Streak Badge */}
        <div className="flex flex-col items-center bg-amber-50/80 border border-amber-200 rounded-3xl p-3 sm:px-5 sm:py-3.5 text-center">
          <div className="relative">
            <Flame className="w-9 h-9 sm:w-11 sm:h-11 text-amber-500 fill-amber-500 animate-pulse" />
            <Sparkles className="w-4 h-4 text-amber-400 absolute -top-1 -right-1" />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-amber-600 leading-none mt-1">
            {streak.currentStreak}
          </span>
          <span className="text-[10px] sm:text-xs font-bold uppercase text-amber-700 tracking-wider">
            {dict.days} {dict.streak}
          </span>
        </div>
      </div>

      {/* Today's Fajr Attendance Card */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
          {dict.todaysFajr}
        </h3>

        {todayStatus === "PRESENT" ? (
          <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#126B50] flex items-center justify-center text-white shrink-0">
              <CheckCircle className="w-7 h-7" />
            </div>
            <div>
              <h4 className="font-bold text-emerald-900 text-base">
                Alhamdulillah! Recorded in Congregation
              </h4>
              <p className="text-xs text-emerald-700 mt-0.5">
                Your Fajr attendance is verified for today ({data.today}). Keep the momentum!
              </p>
            </div>
          </div>
        ) : todayStatus === "ABSENT" ? (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-red-500 flex items-center justify-center text-white shrink-0">
              <XCircle className="w-7 h-7" />
            </div>
            <div>
              <h4 className="font-bold text-red-900 text-base">Missed Congregation</h4>
              <p className="text-xs text-red-700 mt-0.5">
                Consistency brings barakah. Insha'Allah renew your intention for tomorrow's Fajr!
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
              <Clock className="w-7 h-7 animate-spin-slow" />
            </div>
            <div>
              <h4 className="font-bold text-gray-800 text-base">Awaiting Attendance Submission</h4>
              <p className="text-xs text-gray-500 mt-0.5">
                Your team supervisor will record congregation attendance shortly after Fajr.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 7-Day Fajr History Calendar */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            {dict.weeklyOverview}
          </h3>
          <span className="text-xs font-bold text-[#126B50]">
            {streak.totalDaysAttended} {dict.days} Total
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {weekHistory.map((item: any, idx: number) => {
            const dateObj = new Date(item.date + "T00:00:00Z");
            const dayName = dateObj.toLocaleDateString("en-US", { weekday: "narrow" });
            const dayNum = dateObj.getDate();
            const isPresent = item.status === "PRESENT";
            const isToday = item.date === data.today;

            return (
              <div
                key={idx}
                className={`flex flex-col items-center p-2.5 rounded-2xl border text-center transition ${
                  isPresent
                    ? "bg-emerald-50 border-emerald-300 text-[#126B50]"
                    : item.status === "ABSENT"
                    ? "bg-red-50 border-red-200 text-red-600"
                    : isToday
                    ? "bg-amber-50 border-amber-300 text-amber-700"
                    : "bg-gray-50 border-gray-200 text-gray-400"
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider">{dayName}</span>
                <span className="text-sm font-black my-1">{dayNum}</span>
                {isPresent ? (
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                ) : item.status === "ABSENT" ? (
                  <XCircle className="w-4 h-4 text-red-400" />
                ) : (
                  <div className="w-4 h-4 rounded-full border-2 border-dashed border-gray-300" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievement Progress Teaser (Duolingo Style) */}
      {nextAchievement && (
        <div
          onClick={onNavigateToAchievements}
          className="bg-gradient-to-r from-[#126B50] to-[#0c4735] text-white rounded-3xl p-5 shadow-sm cursor-pointer hover:shadow-md transition relative overflow-hidden"
        >
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                Next Milestone
              </span>
              <h4 className="text-lg font-black text-amber-300">
                {currentLocale === "am"
                  ? nextAchievement.titleAm
                  : currentLocale === "om"
                  ? nextAchievement.titleOm
                  : nextAchievement.titleEn}
              </h4>
              <p className="text-xs text-emerald-100 max-w-sm">
                {currentLocale === "am"
                  ? nextAchievement.descriptionAm
                  : currentLocale === "om"
                  ? nextAchievement.descriptionOm
                  : nextAchievement.descriptionEn}
              </p>

              {/* Progress bar */}
              <div className="w-48 sm:w-64 bg-black/20 rounded-full h-2.5 mt-2 overflow-hidden border border-white/20">
                <div
                  className="bg-amber-400 h-2.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((nextAchievement.progress / nextAchievement.threshold) * 100)
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
              <Award className="w-8 h-8 text-amber-300" />
            </div>
          </div>
        </div>
      )}

      {/* Quick Action to Leaderboard */}
      <button
        onClick={onNavigateToLeaderboard}
        className="w-full btn-duo-outline py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2"
      >
        <span>View Personal & Mosque Leaderboards</span>
      </button>
    </div>
  );
}

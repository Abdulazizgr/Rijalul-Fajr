"use client";

import React, { useState, useEffect } from "react";
import { Award, Flame, Sun, Crown, Users, Building, Lock, CheckCircle, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";
import { Locale, getDictionary } from "@/lib/i18n";

interface AchievementsViewProps {
  currentLocale: Locale;
  currentUser: any;
}

export default function AchievementsView({ currentLocale, currentUser }: AchievementsViewProps) {
  const dict = getDictionary(currentLocale);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAchievements() {
      try {
        const res = await fetch("/api/dashboard");
        const json = await res.json();
        if (json.achievements) {
          setAchievements(json.achievements);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadAchievements();
  }, []);

  const handleCelebrate = (ach: any) => {
    if (ach.isUnlocked) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#D5AA55", "#126B50", "#f3dc9d"],
      });
    }
  };

  const renderIcon = (name: string, unlocked: boolean) => {
    const className = `w-7 h-7 ${unlocked ? "text-amber-500" : "text-gray-400"}`;
    switch (name) {
      case "Sun":
        return <Sun className={className} />;
      case "Flame":
        return <Flame className={className} />;
      case "Crown":
        return <Crown className={className} />;
      case "Users":
        return <Users className={className} />;
      case "Building":
        return <Building className={className} />;
      default:
        return <Award className={className} />;
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
        <h2 className="text-xl font-black text-[#202C35] flex items-center gap-2">
          <Award className="w-6 h-6 text-amber-500" />
          {dict.achievements}
        </h2>
        <p className="text-xs text-gray-500 font-medium">
          Earn spiritual milestones and badges by holding steadfast to Fajr congregation
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-400">Loading achievements...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {achievements.map((ach) => {
            const isUnlocked = ach.isUnlocked;
            const progress = ach.progress || 0;
            const percent = Math.min(100, Math.round((progress / ach.threshold) * 100));

            return (
              <div
                key={ach.id}
                onClick={() => handleCelebrate(ach)}
                className={`p-4 rounded-3xl border transition select-none cursor-pointer relative overflow-hidden ${
                  isUnlocked
                    ? "bg-white border-amber-300 shadow-sm hover:shadow-md"
                    : "bg-gray-50/70 border-gray-200 opacity-80"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${
                      isUnlocked
                        ? "bg-amber-50 border-amber-300"
                        : "bg-gray-100 border-gray-200"
                    }`}
                  >
                    {renderIcon(ach.iconName, isUnlocked)}
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-[#202C35]">
                        {currentLocale === "am"
                          ? ach.titleAm
                          : currentLocale === "om"
                          ? ach.titleOm
                          : ach.titleEn}
                      </h4>
                      {isUnlocked ? (
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                      )}
                    </div>

                    <p className="text-xs text-gray-500 line-clamp-2">
                      {currentLocale === "am"
                        ? ach.descriptionAm
                        : currentLocale === "om"
                        ? ach.descriptionOm
                        : ach.descriptionEn}
                    </p>

                    {/* Progress Bar */}
                    <div className="pt-2">
                      <div className="flex justify-between text-[10px] font-bold text-gray-400 mb-1">
                        <span>Progress</span>
                        <span>
                          {progress} / {ach.threshold}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${
                            isUnlocked ? "bg-amber-500" : "bg-emerald-600"
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

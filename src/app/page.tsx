"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import MemberDashboard from "@/components/MemberDashboard";
import MosqueAdminDashboard from "@/components/MosqueAdminDashboard";
import SuperAdminDashboard from "@/components/SuperAdminDashboard";
import AttendanceRecorder from "@/components/AttendanceRecorder";
import LeaderboardView from "@/components/LeaderboardView";
import AchievementsView from "@/components/AchievementsView";
import AuthModal from "@/components/AuthModal";
import { Locale, getDictionary } from "@/lib/i18n";
import { Flame, Trophy, Shield, Users, Building2, Sparkles } from "lucide-react";

export default function HomePage() {
  const [currentLocale, setCurrentLocale] = useState<Locale>("en");
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [attendanceTeamId, setAttendanceTeamId] = useState<string | undefined>(undefined);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const dict = getDictionary(currentLocale);

  const fetchSession = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const json = await res.json();
      if (json.user) {
        setCurrentUser(json.user);
        // Load dashboard data
        const dRes = await fetch("/api/dashboard");
        const dJson = await dRes.json();
        setDashboardData(dJson);
      } else {
        // Auto-login default demo member on first visit so user immediately sees rich functional experience!
        handleSwitchDemoUser("+251911000004");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setCurrentUser(null);
    setDashboardData(null);
    setShowAuthModal(true);
  };

  const handleSwitchDemoUser = async (phone: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password: "password123" }),
      });
      const json = await res.json();
      if (json.user) {
        setCurrentUser(json.user);
        const dRes = await fetch("/api/dashboard");
        const dJson = await dRes.json();
        setDashboardData(dJson);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const navigateToAttendanceForTeam = (teamId?: string) => {
    setAttendanceTeamId(teamId);
    setActiveTab("attendance");
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] flex flex-col font-sans text-[#202C35]">
      {/* Navbar with Role Switcher & Language */}
      <Navbar
        currentLocale={currentLocale}
        onLocaleChange={setCurrentLocale}
        currentUser={currentUser}
        onLogout={handleLogout}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onSwitchDemoUser={handleSwitchDemoUser}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 pb-20">
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#126B50] text-white flex items-center justify-center mx-auto mb-3 animate-pulse">
              <span className="font-black text-xl">RF</span>
            </div>
            <p className="text-sm font-bold text-gray-500">Loading Rijalul Fajr...</p>
          </div>
        ) : !currentUser ? (
          <div className="py-20 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-[#126B50] text-white flex items-center justify-center mx-auto shadow-md">
              <span className="font-black text-2xl">RF</span>
            </div>
            <h2 className="text-2xl font-black">{dict.appName}</h2>
            <p className="text-sm text-gray-500 max-w-md mx-auto">{dict.tagline}</p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="btn-duo-primary px-8 py-3 rounded-2xl font-bold"
            >
              {dict.login} / {dict.register}
            </button>
          </div>
        ) : (
          <>
            {activeTab === "dashboard" && (
              <>
                {currentUser.role === "SUPER_ADMIN" ? (
                  <SuperAdminDashboard currentLocale={currentLocale} />
                ) : currentUser.role === "MOSQUE_ADMIN" ? (
                  <MosqueAdminDashboard
                    currentLocale={currentLocale}
                    currentUser={currentUser}
                    onNavigateToAttendance={navigateToAttendanceForTeam}
                  />
                ) : (
                  <MemberDashboard
                    data={dashboardData || {}}
                    currentLocale={currentLocale}
                    onNavigateToAchievements={() => setActiveTab("achievements")}
                    onNavigateToLeaderboard={() => setActiveTab("leaderboard")}
                  />
                )}
              </>
            )}

            {activeTab === "attendance" && (
              <AttendanceRecorder
                currentLocale={currentLocale}
                currentUser={currentUser}
                defaultTeamId={attendanceTeamId}
              />
            )}

            {activeTab === "leaderboard" && (
              <LeaderboardView currentLocale={currentLocale} />
            )}

            {activeTab === "achievements" && (
              <AchievementsView
                currentLocale={currentLocale}
                currentUser={currentUser}
              />
            )}

            {activeTab === "mosques" && (
              <SuperAdminDashboard currentLocale={currentLocale} />
            )}

            {activeTab === "teams" && (
              <MosqueAdminDashboard
                currentLocale={currentLocale}
                currentUser={currentUser}
                onNavigateToAttendance={navigateToAttendanceForTeam}
              />
            )}
          </>
        )}
      </main>

      {/* Auth Modal if triggered */}
      {showAuthModal && (
        <AuthModal
          currentLocale={currentLocale}
          onSuccess={(user) => {
            setCurrentUser(user);
            setShowAuthModal(false);
            fetchSession();
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </div>
  );
}

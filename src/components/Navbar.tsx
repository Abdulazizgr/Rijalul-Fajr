"use client";

import React, { useState, useEffect } from "react";
import {
  Flame,
  Globe,
  LogOut,
  User,
  Shield,
  Building2,
  Users,
  Trophy,
  CheckCircle2,
  CalendarCheck,
} from "lucide-react";
import { Locale, getDictionary } from "@/lib/i18n";

interface NavbarProps {
  currentLocale: Locale;
  onLocaleChange: (loc: Locale) => void;
  currentUser: any;
  onLogout: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onSwitchDemoUser: (phone: string) => void;
}

export default function Navbar({
  currentLocale,
  onLocaleChange,
  currentUser,
  onLogout,
  activeTab,
  onTabChange,
  onSwitchDemoUser,
}: NavbarProps) {
  const dict = getDictionary(currentLocale);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showDemoMenu, setShowDemoMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo & Branding */}
        <div
          onClick={() => onTabChange("dashboard")}
          className="flex items-center gap-2.5 cursor-pointer select-none"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#126B50] flex items-center justify-center text-white shadow-sm border border-[#0c4735]">
            <span className="font-black text-lg">RF</span>
          </div>
          <div>
            <h1 className="font-bold text-lg text-[#202C35] leading-none">
              {dict.appName}
            </h1>
            <p className="text-xs text-gray-500 font-medium">Addis Ababa</p>
          </div>
        </div>

        {/* Top Actions: Streak (Duolingo style) + Language + User Profile */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Quick Demo Role Switcher for seamless testing */}
          <div className="relative">
            <button
              onClick={() => setShowDemoMenu(!showDemoMenu)}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-full bg-emerald-50 text-[#126B50] border border-emerald-200 hover:bg-emerald-100 flex items-center gap-1 transition"
              title="Switch user role for testing"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Role:</span>{" "}
              {currentUser?.role === "SUPER_ADMIN"
                ? "Super Admin"
                : currentUser?.role === "MOSQUE_ADMIN"
                ? "Mosque Admin"
                : currentUser?.role === "TEAM_ADMIN"
                ? "Supervisor"
                : "Member"}
            </button>

            {showDemoMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 text-sm z-50 animate-in fade-in zoom-in-95">
                <p className="text-xs font-bold text-gray-400 px-3 py-1.5 uppercase tracking-wider">
                  Quick Switch Demo Accounts
                </p>
                <button
                  onClick={() => {
                    onSwitchDemoUser("+251911000001");
                    setShowDemoMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-gray-50 flex flex-col"
                >
                  <span className="font-semibold text-gray-800">Ustaz Ahmed (Super Admin)</span>
                  <span className="text-xs text-gray-400">Global mosque management & approvals</span>
                </button>
                <button
                  onClick={() => {
                    onSwitchDemoUser("+251911000002");
                    setShowDemoMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-gray-50 flex flex-col"
                >
                  <span className="font-semibold text-gray-800">Sheikh Ibrahim (Mosque Admin)</span>
                  <span className="text-xs text-gray-400">Grand Anwar Mosque management</span>
                </button>
                <button
                  onClick={() => {
                    onSwitchDemoUser("+251911000003");
                    setShowDemoMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-gray-50 flex flex-col"
                >
                  <span className="font-semibold text-gray-800">Bilal K. (Team Supervisor)</span>
                  <span className="text-xs text-gray-400">Team Badr attendance tracker</span>
                </button>
                <button
                  onClick={() => {
                    onSwitchDemoUser("+251911000004");
                    setShowDemoMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-gray-50 flex flex-col"
                >
                  <span className="font-semibold text-gray-800">Abdulmalik Z. (Member)</span>
                  <span className="text-xs text-gray-400">12-day streak participant</span>
                </button>
              </div>
            )}
          </div>

          {/* Language Selector */}
          <div className="relative">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition flex items-center gap-1"
              aria-label="Change language"
            >
              <Globe className="w-5 h-5" />
              <span className="text-xs font-bold uppercase">{currentLocale}</span>
            </button>
            {showLangMenu && (
              <div className="absolute right-0 mt-2 w-36 bg-white rounded-2xl shadow-xl border border-gray-100 py-1 z-50">
                <button
                  onClick={() => {
                    onLocaleChange("en");
                    setShowLangMenu(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm font-semibold hover:bg-gray-50 ${
                    currentLocale === "en" ? "text-[#126B50] bg-emerald-50" : "text-gray-700"
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => {
                    onLocaleChange("am");
                    setShowLangMenu(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm font-semibold hover:bg-gray-50 ${
                    currentLocale === "am" ? "text-[#126B50] bg-emerald-50" : "text-gray-700"
                  }`}
                >
                  አማርኛ (Amharic)
                </button>
                <button
                  onClick={() => {
                    onLocaleChange("om");
                    setShowLangMenu(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm font-semibold hover:bg-gray-50 ${
                    currentLocale === "om" ? "text-[#126B50] bg-emerald-50" : "text-gray-700"
                  }`}
                >
                  Afaan Oromoo
                </button>
              </div>
            )}
          </div>

          {/* User Signout */}
          {currentUser && (
            <button
              onClick={onLogout}
              className="p-2 rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-50 transition"
              title={dict.logout}
            >
              <LogOut className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs for Mobile and Desktop */}
      <nav className="max-w-5xl mx-auto px-4 flex gap-1 sm:gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => onTabChange("dashboard")}
          className={`px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition ${
            activeTab === "dashboard"
              ? "bg-[#126B50] text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          {dict.dashboard}
        </button>

        {currentUser && ["SUPER_ADMIN", "MOSQUE_ADMIN", "TEAM_ADMIN"].includes(currentUser.role) && (
          <button
            onClick={() => onTabChange("attendance")}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap flex items-center gap-1.5 transition ${
              activeTab === "attendance"
                ? "bg-[#126B50] text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            {dict.attendance}
          </button>
        )}

        <button
          onClick={() => onTabChange("leaderboard")}
          className={`px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap flex items-center gap-1.5 transition ${
            activeTab === "leaderboard"
              ? "bg-[#126B50] text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Trophy className="w-4 h-4" />
          {dict.leaderboard}
        </button>

        <button
          onClick={() => onTabChange("achievements")}
          className={`px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap flex items-center gap-1.5 transition ${
            activeTab === "achievements"
              ? "bg-[#126B50] text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Flame className="w-4 h-4 text-[#D5AA55]" />
          {dict.achievements}
        </button>

        {currentUser && currentUser.role === "SUPER_ADMIN" && (
          <button
            onClick={() => onTabChange("mosques")}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap flex items-center gap-1.5 transition ${
              activeTab === "mosques"
                ? "bg-[#126B50] text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Building2 className="w-4 h-4" />
            {dict.mosques}
          </button>
        )}

        {currentUser && ["SUPER_ADMIN", "MOSQUE_ADMIN"].includes(currentUser.role) && (
          <button
            onClick={() => onTabChange("teams")}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap flex items-center gap-1.5 transition ${
              activeTab === "teams"
                ? "bg-[#126B50] text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Users className="w-4 h-4" />
            {dict.teams}
          </button>
        )}
      </nav>
    </header>
  );
}

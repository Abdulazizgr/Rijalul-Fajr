"use client";

import React, { useState, useEffect } from "react";
import { Building2, Users, CalendarCheck, Plus, CheckCircle, ArrowRight } from "lucide-react";
import { Locale, getDictionary } from "@/lib/i18n";

interface MosqueAdminDashboardProps {
  currentLocale: Locale;
  currentUser: any;
  onNavigateToAttendance: (teamId?: string) => void;
}

export default function MosqueAdminDashboard({
  currentLocale,
  currentUser,
  onNavigateToAttendance,
}: MosqueAdminDashboardProps) {
  const dict = getDictionary(currentLocale);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // New Team Modal State
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamDescription, setTeamDescription] = useState("");

  // New Member Modal State
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [memberFullName, setMemberFullName] = useState("");
  const [memberDisplayName, setMemberDisplayName] = useState("");
  const [memberPhone, setMemberPhone] = useState("");
  const [memberTeamId, setMemberTeamId] = useState("");

  const loadDashboard = async () => {
    try {
      const res = await fetch("/api/dashboard");
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) return;

    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: teamName.trim(),
          description: teamDescription.trim() || undefined,
        }),
      });

      if (res.ok) {
        setShowTeamModal(false);
        setTeamName("");
        setTeamDescription("");
        loadDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegisterMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberFullName.trim() || !memberPhone.trim()) return;

    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: memberFullName.trim(),
          displayName: memberDisplayName.trim() || undefined,
          phone: memberPhone.trim(),
          teamId: memberTeamId || undefined,
        }),
      });

      if (res.ok) {
        setShowMemberModal(false);
        setMemberFullName("");
        setMemberDisplayName("");
        setMemberPhone("");
        setMemberTeamId("");
        loadDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-gray-400">Loading Mosque Dashboard...</div>;
  }

  const mosque = data?.mosque;
  const metrics = data?.metrics || {};

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Mosque Header */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#126B50]">
            Mosque Administration Portal
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#202C35]">
            {mosque?.name || "Mosque Dashboard"}
          </h2>
          <p className="text-xs text-gray-400 font-medium mt-0.5">
            {mosque?.subcity} Sub-city • Cutoff Time: {mosque?.attendanceCutoffTime || "09:00"} EAT
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowTeamModal(true)}
            className="btn-duo-outline px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-[#126B50]" />
            <span>New Team</span>
          </button>
          <button
            onClick={() => setShowMemberModal(true)}
            className="btn-duo-primary px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Register Member</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 text-center">
          <span className="text-2xl font-black text-[#126B50]">{metrics.totalMembers || 0}</span>
          <p className="text-xs font-bold uppercase text-gray-400 mt-1">Community Members</p>
        </div>
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 text-center">
          <span className="text-2xl font-black text-[#202C35]">{metrics.totalTeams || 0}</span>
          <p className="text-xs font-bold uppercase text-gray-400 mt-1">Active Teams</p>
        </div>
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 text-center">
          <span className="text-2xl font-black text-emerald-600">{metrics.todayPresent || 0}</span>
          <p className="text-xs font-bold uppercase text-gray-400 mt-1">Today's Congregation</p>
        </div>
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 text-center">
          <span className="text-2xl font-black text-amber-500">{metrics.participationRate || 0}%</span>
          <p className="text-xs font-bold uppercase text-gray-400 mt-1">Attendance Rate</p>
        </div>
      </div>

      {/* Mosque Teams List */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Mosque Teams ({mosque?.teams?.length || 0})
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {mosque?.teams?.map((team: any) => (
            <div
              key={team.id}
              className="p-4 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:border-emerald-300 transition flex items-center justify-between gap-3"
            >
              <div>
                <h4 className="font-bold text-sm text-[#202C35]">{team.name}</h4>
                <p className="text-xs text-gray-400">{team.description || "Active community squad"}</p>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full inline-block mt-1.5">
                  {team._count?.members || 0} members
                </span>
              </div>

              <button
                onClick={() => onNavigateToAttendance(team.id)}
                className="btn-duo-outline p-2.5 rounded-xl text-[#126B50] hover:text-[#0c4735] transition"
                title="Mark Attendance for this team"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Create Team Modal */}
      {showTeamModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-gray-800">Create Mosque Team</h3>
            <form onSubmit={handleCreateTeam} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Team Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Team Badr"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Youth brotherhood squad"
                  value={teamDescription}
                  onChange={(e) => setTeamDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowTeamModal(false)}
                  className="px-4 py-2 text-sm text-gray-500 font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-duo-primary px-5 py-2 rounded-xl text-sm font-bold">
                  Create Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Member Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-gray-800">Register Community Member</h3>
            <form onSubmit={handleRegisterMember} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dawud Ali"
                  value={memberFullName}
                  onChange={(e) => setMemberFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Display Name (Leaderboard)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dawud A."
                  value={memberDisplayName}
                  onChange={(e) => setMemberDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 0911223344 or +251..."
                  value={memberPhone}
                  onChange={(e) => setMemberPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Assign to Team
                </label>
                <select
                  value={memberTeamId}
                  onChange={(e) => setMemberTeamId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                >
                  <option value="">Select a team (Optional)</option>
                  {mosque?.teams?.map((t: any) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowMemberModal(false)}
                  className="px-4 py-2 text-sm text-gray-500 font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-duo-primary px-5 py-2 rounded-xl text-sm font-bold">
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

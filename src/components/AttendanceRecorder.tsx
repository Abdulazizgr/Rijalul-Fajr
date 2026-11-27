"use client";

import React, { useState, useEffect } from "react";
import {
  CalendarCheck,
  Check,
  X,
  Clock,
  Send,
  Users,
  AlertCircle,
  Wifi,
  WifiOff,
  History,
  Sparkles,
} from "lucide-react";
import confetti from "canvas-confetti";
import { Locale, getDictionary } from "@/lib/i18n";
import { saveToOfflineQueue, flushOfflineQueue } from "@/lib/offlineSync";

interface MemberAttendanceState {
  memberId: string;
  fullName: string;
  displayName: string;
  currentStreak: number;
  status: "PRESENT" | "ABSENT" | null;
  initialStatus: "PRESENT" | "ABSENT" | null;
}

interface AttendanceRecorderProps {
  currentLocale: Locale;
  currentUser: any;
  defaultTeamId?: string;
}

export default function AttendanceRecorder({
  currentLocale,
  currentUser,
  defaultTeamId,
}: AttendanceRecorderProps) {
  const dict = getDictionary(currentLocale);
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [teams, setTeams] = useState<any[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>(defaultTeamId || "");
  const [teamData, setTeamData] = useState<any>(null);
  const [members, setMembers] = useState<MemberAttendanceState[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error" | "offline"; message: string } | null>(null);
  const [isOnline, setIsOnline] = useState(true);

  // Audit reason dialog state
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [auditReason, setAuditReason] = useState("");

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => {
      setIsOnline(true);
      flushOfflineQueue();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Fetch available teams
  useEffect(() => {
    async function loadTeams() {
      try {
        const res = await fetch("/api/teams");
        const json = await res.json();
        if (json.teams && json.teams.length > 0) {
          setTeams(json.teams);
          if (!selectedTeamId) {
            setSelectedTeamId(defaultTeamId || json.teams[0].id);
          }
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadTeams();
  }, [defaultTeamId, selectedTeamId]);

  // Load team attendance for selected date
  useEffect(() => {
    if (!selectedTeamId) return;

    async function fetchAttendance() {
      setLoading(true);
      setFeedback(null);
      try {
        const res = await fetch(`/api/attendance?teamId=${selectedTeamId}&date=${selectedDate}`);
        const data = await res.json();
        if (data.team) {
          setTeamData(data.team);
          const mapped: MemberAttendanceState[] = (data.members || []).map((m: any) => ({
            memberId: m.memberId,
            fullName: m.fullName,
            displayName: m.displayName,
            currentStreak: m.currentStreak,
            status: m.status, // PRESENT, ABSENT, or null
            initialStatus: m.status,
          }));
          setMembers(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchAttendance();
  }, [selectedTeamId, selectedDate]);

  const handleToggleStatus = (memberId: string, newStatus: "PRESENT" | "ABSENT") => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.memberId === memberId) {
          return {
            ...m,
            status: m.status === newStatus ? null : newStatus,
          };
        }
        return m;
      })
    );
  };

  const handleMarkAll = (status: "PRESENT" | "ABSENT") => {
    setMembers((prev) => prev.map((m) => ({ ...m, status })));
  };

  const hasModificationsToExisting = members.some(
    (m) => m.initialStatus !== null && m.status !== null && m.initialStatus !== m.status
  );

  const handleSubmit = async () => {
    // If modifying already recorded historical values, require audit reason
    if (hasModificationsToExisting && !auditReason.trim()) {
      setShowAuditModal(true);
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    const attendancesPayload = members
      .filter((m) => m.status !== null)
      .map((m) => ({
        memberId: m.memberId,
        status: m.status as "PRESENT" | "ABSENT",
      }));

    if (attendancesPayload.length === 0) {
      setFeedback({ type: "error", message: "Please mark at least one member." });
      setSubmitting(false);
      return;
    }

    if (!isOnline) {
      // Offline mode: queue locally
      saveToOfflineQueue({
        teamId: selectedTeamId,
        campaignDate: selectedDate,
        attendances: attendancesPayload,
        auditReason: auditReason.trim(),
      });
      setFeedback({
        type: "offline",
        message: dict.offlineNotice,
      });
      setSubmitting(false);
      setShowAuditModal(false);
      return;
    }

    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: selectedTeamId,
          campaignDate: selectedDate,
          attendances: attendancesPayload,
          auditReason: auditReason.trim() || undefined,
        }),
      });

      const resJson = await res.json();
      if (res.ok) {
        confetti({
          particleCount: 60,
          spread: 55,
          origin: { y: 0.7 },
          colors: ["#126B50", "#D5AA55", "#ffffff"],
        });

        setFeedback({
          type: "success",
          message: `${dict.attendanceSaved} (${resJson.processedCount} members updated)`,
        });

        // Update initial statuses
        setMembers((prev) =>
          prev.map((m) => ({
            ...m,
            initialStatus: m.status,
          }))
        );
        setShowAuditModal(false);
        setAuditReason("");
      } else {
        setFeedback({ type: "error", message: resJson.error || "Failed to submit attendance" });
      }
    } catch {
      setFeedback({ type: "error", message: "Network connection lost. Saved to offline queue." });
      saveToOfflineQueue({
        teamId: selectedTeamId,
        campaignDate: selectedDate,
        attendances: attendancesPayload,
        auditReason: auditReason.trim(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const presentCount = members.filter((m) => m.status === "PRESENT").length;
  const absentCount = members.filter((m) => m.status === "ABSENT").length;
  const unrecordedCount = members.filter((m) => m.status === null).length;

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-[#202C35] flex items-center gap-2">
              <CalendarCheck className="w-6 h-6 text-[#126B50]" />
              {dict.attendance}
            </h2>
            <p className="text-xs text-gray-500 font-medium">
              Record Fajr congregation attendance for your assigned community team
            </p>
          </div>

          {/* Online/Offline Badge */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
              isOnline
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            {isOnline ? (
              <>
                <Wifi className="w-3.5 h-3.5" />
                <span>Online</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                <span>Offline Queue Active</span>
              </>
            )}
          </div>
        </div>

        {/* Date and Team Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-gray-100">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">
              Campaign Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#126B50]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">
              {dict.selectTeam}
            </label>
            <select
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#126B50]"
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.mosque.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary Counter Bar */}
        <div className="grid grid-cols-3 gap-2 text-center pt-2">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-2.5">
            <span className="text-xl font-black text-emerald-700">{presentCount}</span>
            <p className="text-[10px] font-bold uppercase text-emerald-800">{dict.present}</p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-2xl p-2.5">
            <span className="text-xl font-black text-red-600">{absentCount}</span>
            <p className="text-[10px] font-bold uppercase text-red-700">{dict.absent}</p>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-2.5">
            <span className="text-xl font-black text-gray-600">{unrecordedCount}</span>
            <p className="text-[10px] font-bold uppercase text-gray-500">Unrecorded</p>
          </div>
        </div>

        {/* Bulk Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => handleMarkAll("PRESENT")}
            className="flex-1 py-2 px-3 text-xs font-bold rounded-xl bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition"
          >
            Mark All Present
          </button>
          <button
            onClick={() => handleMarkAll("ABSENT")}
            className="flex-1 py-2 px-3 text-xs font-bold rounded-xl bg-red-100 text-red-800 hover:bg-red-200 transition"
          >
            Mark All Absent
          </button>
        </div>
      </div>

      {/* Status Feedback Alerts */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl text-sm font-semibold flex items-center gap-2.5 ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-300"
              : feedback.type === "offline"
              ? "bg-amber-50 text-amber-800 border border-amber-300"
              : "bg-red-50 text-red-800 border border-red-300"
          }`}
        >
          {feedback.type === "success" ? (
            <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Member Checklist */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-gray-100 space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
          Team Members ({members.length})
        </h3>

        {loading ? (
          <div className="py-12 text-center text-gray-400">Loading team members...</div>
        ) : members.length === 0 ? (
          <div className="py-10 text-center text-gray-500 text-sm">
            No registered members in this team yet.
          </div>
        ) : (
          members.map((member) => (
            <div
              key={member.memberId}
              className={`p-3.5 rounded-2xl border transition flex items-center justify-between gap-3 ${
                member.status === "PRESENT"
                  ? "bg-emerald-50/60 border-emerald-300"
                  : member.status === "ABSENT"
                  ? "bg-red-50/60 border-red-200"
                  : "bg-white border-gray-200"
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-[#202C35]">{member.fullName}</h4>
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                    {member.currentStreak}d streak
                  </span>
                </div>
                <p className="text-xs text-gray-400">{member.displayName}</p>
              </div>

              {/* Present / Absent Action Buttons */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(member.memberId, "PRESENT")}
                  className={`w-11 h-11 rounded-2xl font-bold flex items-center justify-center transition ${
                    member.status === "PRESENT"
                      ? "bg-[#126B50] text-white shadow-md scale-105"
                      : "bg-gray-100 text-gray-400 hover:bg-emerald-100 hover:text-emerald-700"
                  }`}
                  title="Mark Present"
                >
                  <Check className="w-5 h-5 stroke-[3]" />
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(member.memberId, "ABSENT")}
                  className={`w-11 h-11 rounded-2xl font-bold flex items-center justify-center transition ${
                    member.status === "ABSENT"
                      ? "bg-red-500 text-white shadow-md scale-105"
                      : "bg-gray-100 text-gray-400 hover:bg-red-100 hover:text-red-600"
                  }`}
                  title="Mark Absent"
                >
                  <X className="w-5 h-5 stroke-[3]" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Floating or Fixed Submit Button */}
      <div className="sticky bottom-4 pt-2">
        <button
          onClick={handleSubmit}
          disabled={submitting || members.length === 0}
          className="w-full btn-duo-primary py-4 rounded-2xl font-black text-base shadow-lg flex items-center justify-center gap-2"
        >
          <Send className="w-5 h-5" />
          <span>
            {submitting ? "Recording Attendance..." : `${dict.submitAttendance} (${presentCount} Present)`}
          </span>
        </button>
      </div>

      {/* Mandatory Audit Reason Modal for Historical Edits */}
      {showAuditModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-amber-600">
              <History className="w-6 h-6" />
              <h3 className="font-bold text-lg text-gray-800">Attendance Audit Note</h3>
            </div>
            <p className="text-xs text-gray-600">
              You are modifying an existing attendance record. To maintain platform integrity,
              please provide a reason for this correction:
            </p>
            <textarea
              value={auditReason}
              onChange={(e) => setAuditReason(e.target.value)}
              placeholder="e.g. Member arrived during tashahhud; verified by Imam..."
              rows={3}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#126B50]"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowAuditModal(false)}
                className="px-4 py-2 text-sm font-semibold text-gray-500 hover:bg-gray-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!auditReason.trim()}
                className="btn-duo-primary px-5 py-2 text-sm font-bold rounded-xl"
              >
                Confirm Correction
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

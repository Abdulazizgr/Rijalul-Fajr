"use client";

import React, { useState, useEffect } from "react";
import { Building2, Shield, Users, CheckCircle, XCircle, Plus, AlertCircle } from "lucide-react";
import { Locale, getDictionary } from "@/lib/i18n";

const ADDIS_ABABA_SUBCITIES = [
  "Addis Ketema",
  "Akaki Kality",
  "Arada",
  "Bole",
  "Gullele",
  "Kirkos",
  "Kolfe Keranio",
  "Lemi Kura",
  "Lideta",
  "Nifas Silk-Lafto",
  "Yeka",
];

export default function SuperAdminDashboard({ currentLocale }: { currentLocale: Locale }) {
  const dict = getDictionary(currentLocale);
  const [data, setData] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [mosques, setMosques] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Mosque Form State
  const [showMosqueModal, setShowMosqueModal] = useState(false);
  const [mosqueName, setMosqueName] = useState("");
  const [subcity, setSubcity] = useState(ADDIS_ABABA_SUBCITIES[0]);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [cutoffTime, setCutoffTime] = useState("08:30");
  const [errorMsg, setErrorMsg] = useState("");

  const loadData = async () => {
    try {
      const [dashRes, reqRes, mosqueRes] = await Promise.all([
        fetch("/api/dashboard"),
        fetch("/api/mosques/admin-requests"),
        fetch("/api/mosques"),
      ]);

      const [dashJson, reqJson, mosqueJson] = await Promise.all([
        dashRes.json(),
        reqRes.json(),
        mosqueRes.json(),
      ]);

      setData(dashJson);
      setRequests(reqJson.requests || []);
      setMosques(mosqueJson.mosques || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReviewRequest = async (requestId: string, status: "APPROVED" | "REJECTED") => {
    setErrorMsg("");
    try {
      const res = await fetch("/api/mosques/admin-requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          status,
          reviewNote: status === "APPROVED" ? "Approved by Super Admin" : "Rejected by Super Admin",
        }),
      });

      const resJson = await res.json();
      if (!res.ok) {
        setErrorMsg(resJson.error || "Failed to update request");
      } else {
        loadData();
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Network error");
    }
  };

  const handleRegisterMosque = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mosqueName.trim()) return;

    try {
      const res = await fetch("/api/mosques", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: mosqueName.trim(),
          subcity,
          address: address.trim() || undefined,
          phone: phone.trim() || undefined,
          attendanceCutoffTime: cutoffTime,
        }),
      });

      if (res.ok) {
        setShowMosqueModal(false);
        setMosqueName("");
        setAddress("");
        setPhone("");
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-gray-400">Loading Super Admin Portal...</div>;
  }

  const metrics = data?.metrics || {};
  const pendingRequests = requests.filter((r) => r.status === "PENDING");

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#126B50]">
            Global Oversight
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#202C35]">
            Super Admin Control Center
          </h2>
          <p className="text-xs text-gray-400 font-medium mt-0.5">
            Addis Ababa Campaign Coordination & Mosque Registrations
          </p>
        </div>

        <button
          onClick={() => setShowMosqueModal(true)}
          className="btn-duo-primary px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Register Mosque</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Global Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 text-center">
          <span className="text-2xl font-black text-[#126B50]">{metrics.totalMosques || 0}</span>
          <p className="text-xs font-bold uppercase text-gray-400 mt-1">Mosques</p>
        </div>
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 text-center">
          <span className="text-2xl font-black text-[#D5AA55]">{metrics.totalAdmins || 0}</span>
          <p className="text-xs font-bold uppercase text-gray-400 mt-1">Mosque Admins</p>
        </div>
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 text-center">
          <span className="text-2xl font-black text-[#202C35]">{metrics.totalMembers || 0}</span>
          <p className="text-xs font-bold uppercase text-gray-400 mt-1">Total Members</p>
        </div>
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 text-center">
          <span className="text-2xl font-black text-amber-600">{metrics.pendingRequests || 0}</span>
          <p className="text-xs font-bold uppercase text-gray-400 mt-1">Pending Approvals</p>
        </div>
      </div>

      {/* Pending Mosque Administrator Applications */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Pending Mosque Admin Applications ({pendingRequests.length})
          </h3>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="py-8 text-center text-gray-400 text-xs">
            No pending administrator applications.
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <h4 className="font-bold text-sm text-[#202C35]">{req.user.fullName}</h4>
                  <p className="text-xs text-gray-500">
                    Phone: {req.user.phone} • Applying for:{" "}
                    <strong className="text-[#126B50]">{req.mosque.name}</strong> ({req.mosque.subcity})
                  </p>
                  {req.requestNotes && (
                    <p className="text-xs text-gray-400 italic mt-1">"{req.requestNotes}"</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleReviewRequest(req.id, "REJECTED")}
                    className="p-2 rounded-xl text-red-600 hover:bg-red-50 font-bold text-xs"
                    title="Reject Application"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleReviewRequest(req.id, "APPROVED")}
                    className="btn-duo-primary px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1"
                    title="Approve Administrator (Max 5 per mosque)"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Approve</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Registered Mosques Directory */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
          Registered Mosques ({mosques.length})
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {mosques.map((m) => (
            <div
              key={m.id}
              className="p-4 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:border-emerald-300 transition"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-sm text-[#202C35]">{m.name}</h4>
                  <p className="text-xs text-gray-400">
                    {m.subcity} Sub-city • {m.address || "Addis Ababa"}
                  </p>
                </div>
                <span className="text-[10px] font-bold text-[#126B50] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Cutoff {m.attendanceCutoffTime}
                </span>
              </div>

              <div className="flex gap-4 text-xs font-semibold text-gray-500 mt-3 pt-3 border-t border-gray-100">
                <span>{m._count?.users || 0} members</span>
                <span>{m._count?.teams || 0} teams</span>
                <span>
                  {m._count?.admins || 0}/{m.maxAdmins || 5} admins
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Register Mosque Modal */}
      {showMosqueModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-gray-800">Register Mosque in Addis Ababa</h3>
            <form onSubmit={handleRegisterMosque} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Mosque Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bilal Mosque"
                  value={mosqueName}
                  onChange={(e) => setMosqueName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Addis Ababa Sub-city
                </label>
                <select
                  value={subcity}
                  onChange={(e) => setSubcity(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold"
                >
                  {ADDIS_ABABA_SUBCITIES.map((sc) => (
                    <option key={sc} value={sc}>
                      {sc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Specific Address / Area (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Near Gerji Roba bakery"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    placeholder="09..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                    Fajr Cutoff Time
                  </label>
                  <input
                    type="time"
                    value={cutoffTime}
                    onChange={(e) => setCutoffTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowMosqueModal(false)}
                  className="px-4 py-2 text-sm text-gray-500 font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-duo-primary px-5 py-2 rounded-xl text-sm font-bold">
                  Register Mosque
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

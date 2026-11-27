export interface OfflineAttendanceItem {
  id: string;
  teamId: string;
  campaignDate: string;
  attendances: { memberId: string; status: "PRESENT" | "ABSENT" }[];
  auditReason?: string;
  timestamp: number;
}

const STORAGE_KEY = "rijalul_fajr_offline_attendance";

export function getOfflineQueue(): OfflineAttendanceItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveToOfflineQueue(item: Omit<OfflineAttendanceItem, "id" | "timestamp">) {
  const queue = getOfflineQueue();
  const newItem: OfflineAttendanceItem = {
    ...item,
    id: `queue-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: Date.now(),
  };
  queue.push(newItem);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
  return newItem;
}

export async function flushOfflineQueue(): Promise<{ synced: number; failed: number }> {
  const queue = getOfflineQueue();
  if (queue.length === 0) return { synced: 0, failed: 0 };

  let synced = 0;
  let failed = 0;
  const remaining: OfflineAttendanceItem[] = [];

  for (const item of queue) {
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: item.teamId,
          campaignDate: item.campaignDate,
          attendances: item.attendances,
          auditReason: item.auditReason || "Offline batch sync",
        }),
      });

      if (res.ok) {
        synced++;
      } else {
        failed++;
        remaining.push(item);
      }
    } catch {
      failed++;
      remaining.push(item);
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
  return { synced, failed };
}

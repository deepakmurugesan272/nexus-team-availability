import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchHealth, fetchMembers, updateMemberAvailability } from "./api.js";
import Header from "./components/Header.jsx";
import HeroStats from "./components/HeroStats.jsx";
import TeamDirectory from "./components/TeamDirectory.jsx";
import Toast from "./components/Toast.jsx";

function formatNow() {
  return new Date().toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [healthStatus, setHealthStatus] = useState("connected");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pendingIds, setPendingIds] = useState(() => new Set());

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type, id: Date.now() });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [memberList, health] = await Promise.all([
        fetchMembers(),
        fetchHealth().catch(() => ({ status: "error" })),
      ]);
      setMembers(memberList);
      setHealthStatus(health.status === "ok" ? "connected" : "offline");
    } catch (err) {
      setError(err.message || "Could not connect to the backend service.");
      setHealthStatus("offline");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, [loadInitialData]);

  const stats = useMemo(() => {
    const total = members.length;
    const available = members.filter((m) => m.available).length;
    const unavailable = total - available;
    const percentage = total > 0 ? Math.round((available / total) * 100) : 0;
    return { total, available, unavailable, percentage };
  }, [members]);

  const filteredMembers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return members.filter((member) => {
      const matchesName =
        query === "" || member.name.toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "available" && member.available) ||
        (statusFilter === "unavailable" && !member.available);
      return matchesName && matchesStatus;
    });
  }, [members, searchQuery, statusFilter]);

  async function handleToggleAvailability(member) {
    if (pendingIds.has(member.id)) return;

    const previousState = member.available;
    const nextState = !previousState;

    setPendingIds((prev) => {
      const next = new Set(prev);
      next.add(member.id);
      return next;
    });

    try {
      const confirmedMember = await updateMemberAvailability(member.id, nextState);

      setMembers((prev) =>
        prev.map((item) =>
          item.id === confirmedMember.id ? confirmedMember : item
        )
      );
      setHealthStatus("connected");

      setNotifications((prev) => [
        {
          id: `${confirmedMember.id}-${Date.now()}`,
          name: confirmedMember.name,
          available: confirmedMember.available,
          time: formatNow(),
        },
        ...prev.slice(0, 14),
      ]);
      setUnreadCount((count) => count + 1);

      showToast(
        `${confirmedMember.name} is now ${
          confirmedMember.available ? "Available" : "Unavailable"
        }`,
        "success"
      );
    } catch {
      // Explicitly preserve/restore previous state when the request fails
      setMembers((prev) =>
        prev.map((item) =>
          item.id === member.id ? { ...item, available: previousState } : item
        )
      );
      showToast(
        `Unable to update ${member.name}. Previous status restored.`,
        "error"
      );
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(member.id);
        return next;
      });
    }
  }

  function handleResetFilters() {
    setSearchQuery("");
    setStatusFilter("all");
  }

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        notifications={notifications}
        unreadCount={unreadCount}
        onOpenNotifications={() => setUnreadCount(0)}
        onClearNotifications={() => {
          setNotifications([]);
          setUnreadCount(0);
        }}
        healthStatus={healthStatus}
      />

      <main className="main-container">
        {activeTab === "overview" && (
          <HeroStats stats={stats} loading={loading} />
        )}

        <TeamDirectory
          members={members}
          filteredMembers={filteredMembers}
          loading={loading}
          error={error}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onFilterChange={setStatusFilter}
          pendingIds={pendingIds}
          onToggleAvailability={handleToggleAvailability}
          onRetry={loadInitialData}
          onResetFilters={handleResetFilters}
          showSectionTitle={activeTab === "team"}
        />
      </main>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

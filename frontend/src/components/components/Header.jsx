import { useEffect, useRef, useState } from "react";

export default function Header({
  activeTab,
  onSelectTab,
  notifications,
  unreadCount,
  onOpenNotifications,
  onClearNotifications,
  healthStatus,
}) {
  const [openMenu, setOpenMenu] = useState(null); // "notifications" | "profile" | null
  const rightRef = useRef(null);

  useEffect(() => {
    function handlePointerDown(event) {
      if (rightRef.current && !rightRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpenMenu(null);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function toggleNotifications() {
    const next = openMenu === "notifications" ? null : "notifications";
    setOpenMenu(next);
    if (next === "notifications") {
      onOpenNotifications();
    }
  }

  function toggleProfile() {
    setOpenMenu((prev) => (prev === "profile" ? null : "profile"));
  }

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="header-left">
          <button
            type="button"
            className="wordmark-btn"
            onClick={() => onSelectTab("overview")}
            aria-label="NEXUS Home"
          >
            <span className="wordmark">NEXUS</span>
          </button>
        </div>

        <nav className="header-nav" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-link ${activeTab === "overview" ? "is-active" : ""}`}
            aria-current={activeTab === "overview" ? "page" : undefined}
            onClick={() => onSelectTab("overview")}
          >
            Overview
          </button>
          <button
            type="button"
            className={`nav-link ${activeTab === "team" ? "is-active" : ""}`}
            aria-current={activeTab === "team" ? "page" : undefined}
            onClick={() => onSelectTab("team")}
          >
            Team
          </button>
        </nav>

        <div className="header-right" ref={rightRef}>
          <div className="popover-anchor">
            <button
              type="button"
              className={`icon-btn ${openMenu === "notifications" ? "is-open" : ""}`}
              onClick={toggleNotifications}
              aria-label="Notifications"
              aria-expanded={openMenu === "notifications"}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {unreadCount > 0 && (
                <span className="unread-dot" aria-label={`${unreadCount} unread updates`} />
              )}
            </button>

            {openMenu === "notifications" && (
              <div className="popover popover-notifications" role="dialog" aria-label="Activity log">
                <div className="popover-header">
                  <span className="popover-title">Activity</span>
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      className="popover-action"
                      onClick={onClearNotifications}
                    >
                      Clear
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="popover-empty">No recent availability changes.</p>
                ) : (
                  <ul className="activity-list">
                    {notifications.map((item) => (
                      <li key={item.id} className="activity-item">
                        <span
                          className={`status-dot ${
                            item.available ? "is-available" : "is-unavailable"
                          }`}
                        />
                        <div className="activity-text">
                          <span className="activity-name">{item.name}</span>{" "}
                          <span className="activity-detail">
                            marked {item.available ? "Available" : "Unavailable"}
                          </span>
                        </div>
                        <span className="activity-time">{item.time}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="popover-anchor">
            <button
              type="button"
              className={`profile-btn ${openMenu === "profile" ? "is-open" : ""}`}
              onClick={toggleProfile}
              aria-label="Account profile"
              aria-expanded={openMenu === "profile"}
            >
              AM
            </button>

            {openMenu === "profile" && (
              <div className="popover popover-profile" role="dialog" aria-label="Workspace details">
                <div className="profile-summary">
                  <div className="avatar avatar-sm">AM</div>
                  <div>
                    <div className="profile-name">Alex Morgan</div>
                    <div className="profile-role">UI/UX Designer</div>
                  </div>
                </div>
                <div className="popover-divider" />
                <div className="system-row">
                  <span className="system-label">Workspace Sync</span>
                  <span className="system-value">
                    <span
                      className={`status-dot ${
                        healthStatus === "connected" ? "is-available" : "is-unavailable"
                      }`}
                    />
                    {healthStatus === "connected" ? "SQLite Live" : "Offline"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

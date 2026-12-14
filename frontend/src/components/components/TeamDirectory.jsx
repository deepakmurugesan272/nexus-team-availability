function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const FILTER_OPTIONS = [
  { id: "all", label: "All" },
  { id: "available", label: "Available" },
  { id: "unavailable", label: "Unavailable" },
];

export default function TeamDirectory({
  members,
  filteredMembers,
  loading,
  error,
  searchQuery,
  onSearchChange,
  statusFilter,
  onFilterChange,
  pendingIds,
  onToggleAvailability,
  onRetry,
  onResetFilters,
  showSectionTitle,
}) {
  const hasActiveFilters = searchQuery.trim().length > 0 || statusFilter !== "all";

  return (
    <section className="directory-section" aria-labelledby="directory-heading">
      {showSectionTitle ? (
        <div className="team-page-header">
          <h1 id="directory-heading" className="team-page-title">
            Team Directory
          </h1>
          <p className="team-page-subtitle">
            Manage live availability across your workspace.
          </p>
        </div>
      ) : (
        <div className="section-header-row">
          <h2 id="directory-heading" className="section-title">
            Team Directory
          </h2>
          {!loading && !error && (
            <span className="section-meta">
              {filteredMembers.length} of {members.length} shown
            </span>
          )}
        </div>
      )}

      <div className="controls-bar">
        <div className="search-field">
          <svg
            className="search-icon"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            className="search-input"
            placeholder="Search team members..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search team members by name"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="segmented-control" role="group" aria-label="Filter by availability">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`segment-btn ${statusFilter === option.id ? "is-active" : ""}`}
              aria-pressed={statusFilter === option.id}
              onClick={() => onFilterChange(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="directory-card">
        {loading ? (
          <div className="skeleton-list" aria-busy="true" aria-label="Loading team members">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="member-row skeleton-row">
                <div className="member-identity">
                  <div className="skeleton-circle" />
                  <div className="skeleton-lines">
                    <div className="skeleton-line skeleton-name" />
                    <div className="skeleton-line skeleton-role" />
                  </div>
                </div>
                <div className="skeleton-line skeleton-control" />
              </div>
            ))}
          </div>
        ) : error && members.length === 0 ? (
          <div className="state-panel" role="alert">
            <p className="state-title">Unable to load team directory</p>
            <p className="state-description">{error}</p>
            <button type="button" className="text-action-btn" onClick={onRetry}>
              Try Again
            </button>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="state-panel">
            <p className="state-title">No matching team members</p>
            <p className="state-description">
              {hasActiveFilters
                ? "Try adjusting your search query or availability filter."
                : "No members are currently listed in this workspace."}
            </p>
            {hasActiveFilters && (
              <button type="button" className="text-action-btn" onClick={onResetFilters}>
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <ul className="member-list">
            {filteredMembers.map((member) => {
              const isPending = pendingIds.has(member.id);
              return (
                <li
                  key={member.id}
                  className={`member-row ${isPending ? "is-pending" : ""}`}
                >
                  <div className="member-identity">
                    <div className="avatar" aria-hidden="true">
                      {getInitials(member.name)}
                    </div>
                    <div className="member-meta">
                      <span className="member-name">{member.name}</span>
                      <span className="member-role">{member.role}</span>
                    </div>
                  </div>

                  <div className="member-actions">
                    <div className="status-pill">
                      <span
                        className={`status-dot ${
                          member.available ? "is-available" : "is-unavailable"
                        }`}
                        aria-hidden="true"
                      />
                      <span
                        className={`status-label ${
                          member.available ? "is-available" : "is-unavailable"
                        }`}
                      >
                        {member.available ? "Available" : "Unavailable"}
                      </span>
                    </div>

                    <div className="switch-touch-target">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={member.available}
                        aria-busy={isPending}
                        aria-label={`Set ${member.name} as ${
                          member.available ? "unavailable" : "available"
                        }`}
                        disabled={isPending}
                        className={`apple-switch ${member.available ? "is-on" : ""}`}
                        onClick={() => onToggleAvailability(member)}
                      >
                        <span className="switch-thumb" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

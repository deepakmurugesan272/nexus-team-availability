export default function HeroStats({ stats, loading }) {
  return (
    <section className="hero-section" aria-labelledby="hero-heading">
      <div className="hero-copy">
        <h1 id="hero-heading" className="hero-title">
          Your team, at a glance.
        </h1>
        <p className="hero-subtitle">
          Know who&apos;s available and keep everyone connected.
        </p>
      </div>

      <div className="stats-strip" role="region" aria-label="Availability summary">
        <div className="stat-cell">
          <span className="stat-label">Total Team</span>
          <span className="stat-value">{loading ? "—" : stats.total}</span>
        </div>

        <div className="stat-cell">
          <span className="stat-label">
            <span className="status-dot is-available" aria-hidden="true" />
            Available
          </span>
          <span className="stat-value">{loading ? "—" : stats.available}</span>
        </div>

        <div className="stat-cell">
          <span className="stat-label">
            <span className="status-dot is-unavailable" aria-hidden="true" />
            Unavailable
          </span>
          <span className="stat-value">{loading ? "—" : stats.unavailable}</span>
        </div>

        <div className="stat-cell">
          <span className="stat-label">Availability</span>
          <span className="stat-value">{loading ? "—" : `${stats.percentage}%`}</span>
        </div>
      </div>
    </section>
  );
}

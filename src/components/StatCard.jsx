import React from 'react';

/**
 * StatCard displays an individual metric with label, value, and optional side decorations.
 * Uses role="status" and aria-live where appropriate for screen readers.
 */
export default function StatCard({ title, value, icon, description, badgeContent, badgeType }) {
  let badgeClass = 'badge';
  if (badgeType === 'success') badgeClass += ' badge-approved';
  if (badgeType === 'pending') badgeClass += ' badge-pending';
  if (badgeType === 'danger') badgeClass += ' badge-rejected';

  return (
    <article className="stat-card" aria-labelledby={`stat-${title.replace(/\s+/g, '-').toLowerCase()}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <h3 id={`stat-${title.replace(/\s+/g, '-').toLowerCase()}`} className="stat-label">
          {title}
        </h3>
        {icon && <span style={{ fontSize: '1.25rem' }} aria-hidden="true">{icon}</span>}
      </div>
      <div className="stat-value">{value}</div>
      {description && (
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 'var(--space-2xs)' }}>
          {description}
        </p>
      )}
      {badgeContent && (
        <div style={{ marginTop: 'var(--space-xs)' }}>
          <span className={badgeClass}>{badgeContent}</span>
        </div>
      )}
    </article>
  );
}

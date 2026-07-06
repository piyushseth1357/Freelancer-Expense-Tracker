import React from 'react';

/**
 * NetworkControls provides interactive toggles in the UI to let the user simulate
 * slow connections (3G) and complete offline states, demonstrating edge-case handling.
 */
export default function NetworkControls({
  isLatencyEnabled,
  setIsLatencyEnabled,
  isOfflineEnabled,
  setIsOfflineEnabled,
  pendingQueueCount = 0,
  onTriggerSync
}) {
  return (
    <section 
      className="simulation-panel" 
      aria-label="Network Connection Simulator"
    >
      <span style={{ fontSize: '0.8125rem', fontWeight: '600', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        Network Control:
      </span>

      {/* Latency Toggle */}
      <div className="simulation-toggle">
        <label className="switch" htmlFor="latency-toggle">
          <input
            id="latency-toggle"
            type="checkbox"
            checked={isLatencyEnabled}
            onChange={(e) => setIsLatencyEnabled(e.target.checked)}
            role="switch"
            aria-checked={isLatencyEnabled}
          />
          <span className="slider"></span>
        </label>
        <span id="latency-label">Simulate Latency (1.5s delay)</span>
      </div>

      {/* Offline Toggle */}
      <div className="simulation-toggle">
        <label className="switch" htmlFor="offline-toggle">
          <input
            id="offline-toggle"
            type="checkbox"
            checked={isOfflineEnabled}
            onChange={(e) => setIsOfflineEnabled(e.target.checked)}
            role="switch"
            aria-checked={isOfflineEnabled}
          />
          <span className="slider"></span>
        </label>
        <span id="offline-label">Simulate Offline Mode</span>
      </div>

      {/* Sync Status / Pending Queue */}
      {pendingQueueCount > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginLeft: 'auto' }}>
          <span 
            className="badge badge-pending" 
            style={{ fontFamily: 'var(--font-mono)' }}
            role="status"
            aria-live="polite"
          >
            {pendingQueueCount} Pending Offline Actions
          </span>
          {!isOfflineEnabled && (
            <button
              onClick={onTriggerSync}
              className="btn btn-secondary"
              style={{ padding: '4px 8px', fontSize: '0.75rem' }}
              aria-label="Sync offline actions now"
            >
              Sync Now
            </button>
          )}
        </div>
      )}
    </section>
  );
}

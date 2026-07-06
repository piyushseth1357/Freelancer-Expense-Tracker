import React, { useState } from 'react';
import { formatCurrency } from '../utils/helpers';

/**
 * BudgetTracker allows users to set a monthly budget limit and visualize their current spend progress.
 * Features color thresholds:
 * - Green/Default: < 80% spent
 * - Amber/Warning: >= 80% and < 100% spent
 * - Red/Critical: >= 100% spent
 */
export default function BudgetTracker({ currentSpend, monthlyBudget, onUpdateBudget }) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempBudget, setTempBudget] = useState(monthlyBudget.toString());
  const [error, setError] = useState('');

  const percent = monthlyBudget > 0 ? (currentSpend / monthlyBudget) * 100 : 0;
  const roundedPercent = Math.round(percent);

  // Determine progress color
  let barColor = 'var(--text-primary)'; // Monochromatic default
  if (percent >= 100) {
    barColor = 'var(--color-danger)';
  } else if (percent >= 80) {
    barColor = 'var(--color-pending)';
  } else {
    barColor = 'var(--color-success)';
  }

  const handleSave = (e) => {
    e.preventDefault();
    const parsed = parseFloat(tempBudget);
    if (isNaN(parsed) || parsed < 0) {
      setError('Please enter a valid positive budget amount.');
      return;
    }
    setError('');
    onUpdateBudget(parsed);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempBudget(monthlyBudget.toString());
    setError('');
    setIsEditing(false);
  };

  return (
    <article className="card budget-container" aria-labelledby="budget-title">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
        <div>
          <h2 id="budget-title" style={{ fontSize: '1rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
            Monthly Budget Limit
          </h2>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>
            {formatCurrency(monthlyBudget)}
          </div>
        </div>

        {!isEditing ? (
          <button 
            className="btn btn-secondary" 
            style={{ padding: '6px 12px', fontSize: '0.8125rem' }}
            onClick={() => setIsEditing(true)}
            aria-label="Edit monthly budget"
          >
            Adjust Limit
          </button>
        ) : (
          <form onSubmit={handleSave} style={{ display: 'flex', gap: 'var(--space-xs)', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
              <input
                type="number"
                value={tempBudget}
                onChange={(e) => setTempBudget(e.target.value)}
                className={`input-field ${error ? 'error' : ''}`}
                style={{ width: '120px', padding: '6px 10px', fontSize: '0.8125rem', fontFamily: 'var(--font-mono)' }}
                aria-label="New budget amount"
                aria-invalid={!!error}
                autoFocus
              />
            </div>
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ padding: '6px 10px', fontSize: '0.8125rem' }}
              aria-label="Save budget"
            >
              Save
            </button>
            <button 
              type="button" 
              className="btn btn-secondary" 
              style={{ padding: '6px 10px', fontSize: '0.8125rem' }} 
              onClick={handleCancel}
              aria-label="Cancel editing budget"
            >
              Cancel
            </button>
          </form>
        )}
      </div>

      {error && (
        <p className="error-message" role="alert" style={{ marginBottom: 'var(--space-sm)' }}>
          {error}
        </p>
      )}

      {/* Progress Visualization */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-2xs)' }}>
        <span>Spent: {formatCurrency(currentSpend)}</span>
        <span style={{ fontWeight: '600', color: barColor }}>{roundedPercent}%</span>
      </div>

      <div className="budget-bar-bg" aria-hidden="true">
        <div 
          className="budget-bar-fill" 
          style={{ 
            width: `${Math.min(100, percent)}%`, 
            backgroundColor: barColor 
          }}
        />
      </div>

      {/* Accessibility Alerts & Helper text */}
      <div style={{ marginTop: 'var(--space-sm)' }}>
        {percent >= 100 ? (
          <div 
            style={{ color: 'var(--color-danger)', fontSize: '0.8125rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}
            role="alert"
            aria-live="assertive"
          >
            ⚠️ Budget Exceeded by {formatCurrency(currentSpend - monthlyBudget)}!
          </div>
        ) : percent >= 80 ? (
          <div 
            style={{ color: 'var(--color-pending)', fontSize: '0.8125rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}
            role="alert"
            aria-live="polite"
          >
            ⚠️ High Utilization: Running close to monthly limit.
          </div>
        ) : (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
            Spent is currently within safe parameters.
          </div>
        )}
      </div>
    </article>
  );
}

import React from 'react';
import { formatCurrency, CATEGORY_REGISTRY } from '../utils/helpers';

/**
 * ExpenseCharts visualizes expense breakdown by category using native responsive SVG element.
 * Calculates standard Donut chart segments using stroke-dasharray properties.
 */
export default function ExpenseCharts({ expenses }) {
  // Sum up totals by category
  const categoryTotals = expenses.reduce((acc, exp) => {
    // Only count approved & pending expenses in stats (exclude rejected to reflect actual/proposed spend)
    if (exp.status !== 'Rejected') {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    }
    return acc;
  }, {});

  const totalSpent = Object.values(categoryTotals).reduce((sum, val) => sum + val, 0);

  // Prepare chart data segments
  const segments = Object.entries(categoryTotals)
    .map(([category, amount]) => {
      const share = totalSpent > 0 ? amount / totalSpent : 0;
      return {
        category,
        amount,
        share,
        percentage: Math.round(share * 100),
        config: CATEGORY_REGISTRY[category] || CATEGORY_REGISTRY.Other
      };
    })
    .sort((a, b) => b.amount - a.amount); // Sort by highest spend

  // SVG Donut Calculations
  const radius = 50;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius; // ~314.16
  let currentOffset = 0;

  return (
    <article className="card" aria-labelledby="chart-title">
      <h2 id="chart-title" style={{ fontSize: '1rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: 'var(--space-lg)' }}>
        Category Allocation
      </h2>

      {totalSpent === 0 ? (
        <div style={{ textAlign: 'center', padding: 'var(--space-xl) 0', color: 'var(--text-muted)' }}>
          <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: 'var(--space-xs)' }} aria-hidden="true">📊</span>
          <p>No active spend data available for visualization.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--space-lg)', alignItems: 'center' }}>
          
          {/* SVG Donut Graphic */}
          <div style={{ display: 'flex', justifyContent: 'center', position: 'relative', width: '100%', height: '180px' }}>
            <svg 
              width="100%" 
              height="100%" 
              viewBox="0 0 150 150" 
              className="donut-svg"
              aria-label="Donut chart showing category percentage splits"
              role="img"
            >
              {/* Background grey circle */}
              <circle
                cx="75"
                cy="75"
                r={radius}
                fill="transparent"
                stroke="var(--bg-input)"
                strokeWidth={strokeWidth}
              />
              
              {/* Colored Segments */}
              {segments.map((seg, index) => {
                const strokeOffsetValue = currentOffset;
                // Accumulate offset for the next slice
                currentOffset += (seg.share * circumference);
                
                return (
                  <circle
                    key={`donut-slice-${index}`}
                    className="donut-segment"
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="transparent"
                    stroke={seg.config.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${seg.share * circumference} ${circumference}`}
                    strokeDashoffset={-strokeOffsetValue}
                    strokeLinecap={seg.share > 0.05 ? 'round' : 'butt'}
                  >
                    <title>{`${seg.config.label}: ${seg.percentage}% (${formatCurrency(seg.amount)})`}</title>
                  </circle>
                );
              })}
            </svg>
            
            {/* Center Label */}
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              pointerEvents: 'none'
            }}>
              <span style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
                Total Active
              </span>
              <div style={{ fontSize: '1.125rem', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', marginTop: '2px' }}>
                {formatCurrency(totalSpent)}
              </div>
            </div>
          </div>

          {/* Table-like List Legend & Progress Bars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            {segments.map((seg, index) => (
              <div key={`legend-item-${index}`} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8125rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                    <span 
                      style={{ 
                        width: '8px', 
                        height: '8px', 
                        borderRadius: '50%', 
                        backgroundColor: seg.config.color, 
                        display: 'inline-block' 
                      }} 
                      aria-hidden="true"
                    />
                    <span>{seg.config.icon} {seg.config.label}</span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)' }}>
                    <span style={{ fontWeight: '600', marginRight: 'var(--space-sm)' }}>
                      {formatCurrency(seg.amount)}
                    </span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                      ({seg.percentage}%)
                    </span>
                  </div>
                </div>
                {/* Visual horizontal breakdown micro bar */}
                <div className="budget-bar-bg" aria-hidden="true" style={{ height: '4px' }}>
                  <div 
                    style={{ 
                      height: '100%', 
                      borderRadius: '9999px',
                      width: `${seg.percentage}%`,
                      backgroundColor: seg.config.color
                    }} 
                  />
                </div>
              </div>
            ))}
          </div>

        </div>
      )}
    </article>
  );
}

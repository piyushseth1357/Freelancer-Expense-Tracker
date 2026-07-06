import React from 'react';

/**
 * SkeletonLoader renders semantic table rows with a shimmer effect
 * to show visual loading states without breaking table layouts.
 * 
 * @param {Object} props
 * @param {number} props.rows Number of rows to render
 * @param {number} props.cols Number of columns to render
 */
export default function SkeletonLoader({ rows = 5, cols = 6 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIndex) => (
        <tr key={`skeleton-row-${rIndex}`}>
          {Array.from({ length: cols }).map((_, cIndex) => (
            <td key={`skeleton-col-${cIndex}`}>
              <div 
                className="shimmer-line shimmer-cell" 
                style={{ width: cIndex === 0 ? '60%' : cIndex === cols - 1 ? '40%' : '80%' }}
                role="presentation"
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

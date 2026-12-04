import React from 'react';

export function Badge({ tone = 'neutral', dot = false, className = '', children }) {
  return (
    <span className={`hl-badge hl-badge-${tone} ${className}`.trim()}>
      {dot && <span className="hl-badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

import React from 'react';

export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div className={`hl-empty-state ${className}`.trim()}>
      {Icon && (
        <span className="hl-empty-icon" aria-hidden="true">
          <Icon size={20} strokeWidth={1.8} />
        </span>
      )}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="hl-empty-actions">{action}</div>}
    </div>
  );
}

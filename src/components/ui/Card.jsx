import React from 'react';

export function Card({ as: Tag = 'section', className = '', children, ...props }) {
  return (
    <Tag className={`card ${className}`.trim()} {...props}>
      {children}
    </Tag>
  );
}

export function CardHeader({ title, description, action, icon: Icon, iconTone = 'neutral', className = '' }) {
  return (
    <div className={`hl-card-header ${className}`.trim()}>
      <div className="hl-card-header-left">
        {Icon && (
          <span className={`hl-icon-badge ${iconTone}`} aria-hidden="true">
            <Icon size={17} strokeWidth={1.9} />
          </span>
        )}
        <div className="hl-card-header-copy">
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
      </div>
      {action && <div className="hl-card-header-action">{action}</div>}
    </div>
  );
}

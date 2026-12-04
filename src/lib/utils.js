export function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0]?.toUpperCase()).join('') || 'C';
}

export function readableAnswer(text, { streaming = false } = {}) {
  const stripped = text.replace(/\s*\[\[[^\]]+\]\]/g, '');
  if (!streaming) return stripped.trimStart();
  const unmatched = stripped.lastIndexOf('[[');
  const visible = unmatched >= 0 ? stripped.slice(0, unmatched) : stripped;
  return visible.trimStart();
}

export function formatShortDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
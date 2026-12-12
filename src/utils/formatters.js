export function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  if (num === 0) return 'Free';
  return '₹' + num.toLocaleString('en-IN');
}

export function getLowestPrice(event) {
  if (!event?.ticket_types?.length) return 0;
  return Math.min(...event.ticket_types.map((t) => Number(t.price)));
}

export function getInitials(name = 'U') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
}

export function getDashboardRoute(role) {
  if (role === 'organizer') return '/organizer-dashboard';
  if (role === 'admin') return '/admin-dashboard';
  return '/customer-dashboard';
}

export const StatusBadge = ({ status }) => {
  const map = {
    'Open': 'badge-open',
    'In Progress': 'badge-progress',
    'Resolved': 'badge-resolved',
  };
  return <span className={map[status] || 'badge-open'}>{status}</span>;
};

export const PriorityBadge = ({ priority }) => {
  const map = {
    'Low': 'badge-low',
    'Medium': 'badge-medium',
    'High': 'badge-high',
  };
  return <span className={map[priority] || 'badge-low'}>{priority}</span>;
};

export const CategoryIcon = ({ category }) => {
  const icons = {
    Plumbing: '🔧',
    Electrical: '⚡',
    Cleaning: '🧹',
    Security: '🔒',
    Other: '📋',
  };
  return <span>{icons[category] || '📋'}</span>;
};
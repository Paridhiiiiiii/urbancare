import { motion } from 'framer-motion';

const statusColors = {
  'Open': '#EF4444',
  'In Progress': '#F59E0B',
  'Resolved': '#10B981',
};

const formatDate = (d) => new Date(d).toLocaleString('en-IN', {
  day: '2-digit', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit',
});

export default function StatusTimeline({ history = [] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-[#64748B] uppercase tracking-wider mb-4">
        Status History
      </h3>
      {[...history].reverse().map((entry, i) => (
        <motion.div key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className="relative flex gap-4 pb-6 last:pb-0">

          {/* Vertical line */}
          {i < history.length - 1 && (
            <div className="absolute left-[11px] top-6 bottom-0 w-0.5 bg-[rgba(99,102,241,0.2)]" />
          )}

          {/* Dot */}
          <div className="relative z-10 mt-1 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: `${statusColors[entry.status]}22`,
              border: `2px solid ${statusColors[entry.status]}`
            }}>
            <div className="w-2 h-2 rounded-full"
              style={{ backgroundColor: statusColors[entry.status] }} />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm"
                style={{ color: statusColors[entry.status] }}>
                {entry.status}
              </span>
              <span className="text-[#64748B] text-xs">by {entry.updatedBy}</span>
            </div>
            {entry.note && (
              <p className="text-[#94A3B8] text-sm mt-1 bg-white/5 rounded-lg px-3 py-2">
                "{entry.note}"
              </p>
            )}
            <p className="text-[#64748B] text-xs mt-1">
              {formatDate(entry.timestamp)}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
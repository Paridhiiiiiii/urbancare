import { motion } from 'framer-motion';

export default function AIChip({ suggestion, onAccept, onDismiss }) {
  if (!suggestion) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-3 bg-primary/10 border border-primary/30 rounded-xl p-4">

      <span className="text-xl flex-shrink-0">🤖</span>

      <div className="flex-1 min-w-0">
        <p className="text-primary text-sm font-semibold mb-1">AI Suggestion</p>
        <p className="text-[#94A3B8] text-sm">
          Category: <strong className="text-[#F1F5F9]">{suggestion.category}</strong>
          {' · '}
          Priority: <strong className="text-[#F1F5F9]">{suggestion.priority}</strong>
        </p>
        {suggestion.reason && (
          <p className="text-[#64748B] text-xs mt-1 italic">"{suggestion.reason}"</p>
        )}
        <div className="flex gap-2 mt-3">
          <button
            onClick={onAccept}
            className="text-xs bg-primary text-white px-3 py-1.5 rounded-lg hover:bg-primary-dark transition-colors font-medium">
            ✓ Accept
          </button>
          <button
            onClick={onDismiss}
            className="text-xs text-[#64748B] hover:text-[#94A3B8] px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors">
            Dismiss
          </button>
        </div>
      </div>
    </motion.div>
  );
}
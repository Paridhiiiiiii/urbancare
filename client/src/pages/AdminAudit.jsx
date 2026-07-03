import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';

const ACTION_COLORS = {
  status_update: '#6366F1',
  priority_change: '#F59E0B',
  notice_post: '#10B981',
  notice_delete: '#EF4444',
  notice_pin: '#8B5CF6',
  complaint_resolve: '#10B981',
  bulk_update: '#F59E0B',
  config_update: '#64748B',
};

const ACTION_ICONS = {
  status_update: '🔄',
  priority_change: '⚡',
  notice_post: '📌',
  notice_delete: '🗑️',
  notice_pin: '📍',
  complaint_resolve: '✅',
  bulk_update: '📦',
  config_update: '⚙️',
};

const formatDate = (d) => new Date(d).toLocaleString('en-IN', {
  day: '2-digit', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit',
});

export default function AdminAudit() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchLogs();
  }, [filter, page]);

  const fetchLogs = async () => {
    try {
      const params = new URLSearchParams();
      if (filter) params.append('action', filter);
      params.append('page', page);
      params.append('limit', '20');
      const { data } = await api.get(`/audit?${params}`);
      setLogs(data.logs);
      setTotalPages(data.pagination.pages);
    } catch {
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = async () => {
    try {
      const response = await api.get('/audit/export', { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'audit-log.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Audit log exported!');
    } catch {
      toast.error('Export failed');
    }
  };

  const ACTIONS = [
    'status_update', 'priority_change', 'notice_post',
    'notice_delete', 'bulk_update', 'config_update'
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-[#F1F5F9]">
              Audit Log
            </h1>
            <p className="text-[#64748B] mt-1">
              Complete record of all admin actions
            </p>
          </div>
          <button onClick={exportCSV}
            className="btn-ghost text-sm flex items-center gap-2">
            📥 Export CSV
          </button>
        </motion.div>

        {/* Filter by Action */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button onClick={() => { setFilter(''); setPage(1); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              !filter
                ? 'bg-primary text-white'
                : 'bg-white/5 text-[#94A3B8] hover:bg-white/10'
            }`}>
            All
          </button>
          {ACTIONS.map(a => (
            <button key={a} onClick={() => { setFilter(a); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
                filter === a
                  ? 'bg-primary text-white'
                  : 'bg-white/5 text-[#94A3B8] hover:bg-white/10'
              }`}>
              {ACTION_ICONS[a]} {a.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Logs */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-[#F1F5F9] font-semibold">No audit logs yet</p>
            <p className="text-[#64748B] text-sm mt-1">
              Admin actions will appear here
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map((log, i) => (
              <motion.div key={log._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="card flex items-start gap-4">

                {/* Icon */}
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{
                    backgroundColor: `${ACTION_COLORS[log.action] || '#6366F1'}22`
                  }}>
                  {ACTION_ICONS[log.action] || '📋'}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-[#F1F5F9]">
                      {log.actorName}
                    </span>
                    <span className="bg-primary/20 text-primary text-xs px-2 py-0.5 rounded-full">
                      {log.actorRole}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium capitalize"
                      style={{
                        backgroundColor: `${ACTION_COLORS[log.action] || '#6366F1'}22`,
                        color: ACTION_COLORS[log.action] || '#6366F1'
                      }}>
                      {log.action?.replace('_', ' ')}
                    </span>
                  </div>

                  {log.targetLabel && (
                    <p className="text-[#94A3B8] text-sm mt-1">{log.targetLabel}</p>
                  )}

                  {(log.previousValue || log.newValue) && (
                    <div className="flex items-center gap-2 mt-1 text-xs">
                      {log.previousValue && (
                        <span className="text-[#64748B] bg-white/5 px-2 py-0.5 rounded">
                          {String(log.previousValue)}
                        </span>
                      )}
                      {log.previousValue && log.newValue && (
                        <span className="text-[#64748B]">→</span>
                      )}
                      {log.newValue && (
                        <span className="text-primary bg-primary/10 px-2 py-0.5 rounded">
                          {String(log.newValue)}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-3 mt-2">
                    <p className="text-[#64748B] text-xs">
                      {formatDate(log.createdAt)}
                    </p>
                    {log.ipAddress && log.ipAddress !== 'unknown' && (
                      <p className="text-[#64748B] text-xs">
                        IP: {log.ipAddress}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-3 pt-4">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn-ghost text-sm disabled:opacity-40">
                  ← Prev
                </button>
                <span className="text-[#64748B] text-sm flex items-center">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="btn-ghost text-sm disabled:opacity-40">
                  Next →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
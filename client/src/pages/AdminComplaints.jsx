import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useSocket } from '../context/SocketContext';
import { StatusBadge, PriorityBadge, CategoryIcon } from '../components/ui/Badges';
import StatusTimeline from '../components/StatusTimeline';

const STATUSES = ['Open', 'In Progress', 'Resolved'];
const PRIORITIES = ['Low', 'Medium', 'High'];
const CATEGORIES = ['Plumbing', 'Electrical', 'Cleaning', 'Security', 'Other'];

export default function AdminComplaints() {
  const socket = useSocket();
  const [complaints, setComplaints] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', category: '', priority: '' });
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkPriority, setBulkPriority] = useState('');

  useEffect(() => { fetchComplaints(); }, [filters]);

  useEffect(() => {
    if (!socket) return;
    socket.on('complaint:new', () => fetchComplaints());
    socket.on('complaint:bulk_updated', () => fetchComplaints());
    return () => {
      socket.off('complaint:new');
      socket.off('complaint:bulk_updated');
    };
  }, [socket]);

  const fetchComplaints = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.category) params.append('category', filters.category);
      if (filters.priority) params.append('priority', filters.priority);
      params.append('limit', '100');
      const { data } = await api.get(`/complaints?${params}`);
      setComplaints(data.complaints);
    } catch {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    setUpdating(true);
    try {
      await api.patch(`/complaints/${id}/status`, { status, note: statusNote });
      toast.success(`Status updated to ${status}`);
      setStatusNote('');
      fetchComplaints();
      if (selected?._id === id) {
        const { data } = await api.get(`/complaints/${id}`);
        setSelected(data.complaint);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  const updatePriority = async (id, priority) => {
    try {
      await api.patch(`/complaints/${id}/priority`, { priority });
      toast.success(`Priority set to ${priority}`);
      fetchComplaints();
    } catch {
      toast.error('Update failed');
    }
  };

  const handleBulkUpdate = async () => {
    if (!selectedIds.length) return toast.error('Select complaints first');
    if (!bulkStatus && !bulkPriority) return toast.error('Choose status or priority to apply');
    try {
      await api.patch('/complaints/bulk', {
        complaintIds: selectedIds,
        status: bulkStatus || undefined,
        priority: bulkPriority || undefined,
      });
      toast.success(`Updated ${selectedIds.length} complaints`);
      setSelectedIds([]);
      setBulkStatus('');
      setBulkPriority('');
      fetchComplaints();
    } catch {
      toast.error('Bulk update failed');
    }
  };

  const exportCSV = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.category) params.append('category', filters.category);
      const response = await api.get(`/complaints/export/csv?${params}`, {
        responseType: 'blob'
      });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'complaints.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV exported!');
    } catch {
      toast.error('Export failed');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: f[k] === v ? '' : v }));

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-[#F1F5F9]">
              All Complaints
            </h1>
            <p className="text-[#64748B] mt-1">{complaints.length} complaints found</p>
          </div>
          <button onClick={exportCSV}
            className="btn-ghost text-sm flex items-center gap-2">
            📥 Export CSV
          </button>
        </motion.div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-[#64748B] uppercase tracking-wider mb-2">Status</p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map(s => (
                  <button key={s} onClick={() => setFilter('status', s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      filters.status === s
                        ? 'bg-primary text-white'
                        : 'bg-white/5 text-[#94A3B8] hover:bg-white/10'
                    }`}>{s}</button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-[#64748B] uppercase tracking-wider mb-2">Category</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(c => (
                  <button key={c} onClick={() => setFilter('category', c)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      filters.category === c
                        ? 'bg-primary text-white'
                        : 'bg-white/5 text-[#94A3B8] hover:bg-white/10'
                    }`}>{c}</button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-[#64748B] uppercase tracking-wider mb-2">Priority</p>
              <div className="flex flex-wrap gap-2">
                {PRIORITIES.map(p => (
                  <button key={p} onClick={() => setFilter('priority', p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      filters.priority === p
                        ? 'bg-primary text-white'
                        : 'bg-white/5 text-[#94A3B8] hover:bg-white/10'
                    }`}>{p}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedIds.length > 0 && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="card mb-4 flex items-center gap-4 flex-wrap border-primary/40">
            <p className="text-primary font-semibold text-sm">
              {selectedIds.length} selected
            </p>
            <select value={bulkStatus} onChange={e => setBulkStatus(e.target.value)}
              className="input-field py-2 text-sm w-auto">
              <option value="">Set Status...</option>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={bulkPriority} onChange={e => setBulkPriority(e.target.value)}
              className="input-field py-2 text-sm w-auto">
              <option value="">Set Priority...</option>
              {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <button onClick={handleBulkUpdate} className="btn-primary py-2 text-sm">
              Apply to All
            </button>
            <button onClick={() => setSelectedIds([])}
              className="text-[#64748B] hover:text-[#F1F5F9] text-sm">
              Clear
            </button>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* List */}
          <div className="space-y-3">
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : complaints.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-4xl mb-3">✅</p>
                <p className="text-[#F1F5F9] font-semibold">No complaints found</p>
              </div>
            ) : complaints.map((c, i) => (
              <motion.div key={c._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className={`card cursor-pointer transition-all duration-200 hover:border-primary/40 ${
                  selected?._id === c._id ? 'border-primary/60 bg-primary/5' : ''
                } ${c.isOverdue ? 'border-l-4 border-l-red-500' : ''}`}>
                <div className="flex items-start gap-3">
                  {/* Checkbox */}
                  <input type="checkbox"
                    checked={selectedIds.includes(c._id)}
                    onChange={() => toggleSelect(c._id)}
                    onClick={e => e.stopPropagation()}
                    className="mt-1 accent-primary flex-shrink-0" />

                  <div className="flex-1 min-w-0" onClick={() => setSelected(c)}>
                    <div className="flex items-center gap-2 mb-1">
                      <CategoryIcon category={c.category} />
                      <span className="text-[#64748B] text-xs">{c.category}</span>
                      {c.isOverdue && (
                        <span className="bg-red-500/20 text-red-400 text-xs px-1.5 py-0.5 rounded font-semibold">
                          OVERDUE
                        </span>
                      )}
                      {c.isRecurringFlagged && (
                        <span className="bg-orange-500/20 text-orange-400 text-xs px-1.5 py-0.5 rounded font-semibold">
                          RECURRING
                        </span>
                      )}
                    </div>
                    <p className="text-[#F1F5F9] text-sm font-medium line-clamp-2">
                      {c.description}
                    </p>
                    <p className="text-[#64748B] text-xs mt-1">
                      {c.residentName} · Flat {c.flatNumber || 'N/A'} · {new Date(c.createdAt).toLocaleDateString('en-IN')}
                    </p>
                    <div className="flex gap-2 mt-2">
                      <StatusBadge status={c.status} />
                      <PriorityBadge priority={c.priority} />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Detail Panel */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div key={selected._id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="card space-y-4">

                  {/* Header */}
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <CategoryIcon category={selected.category} />
                        <span className="text-[#64748B] text-sm">{selected.category}</span>
                      </div>
                      <div className="flex gap-2">
                        <StatusBadge status={selected.status} />
                        <PriorityBadge priority={selected.priority} />
                      </div>
                    </div>
                    <button onClick={() => setSelected(null)}
                      className="text-[#64748B] hover:text-[#F1F5F9] text-xl">✕</button>
                  </div>

                  {/* Resident Info */}
                  <div className="bg-white/5 rounded-xl p-3">
                    <p className="text-[#F1F5F9] font-semibold">{selected.residentName}</p>
                    <p className="text-[#64748B] text-sm">{selected.residentEmail}</p>
                    <p className="text-[#64748B] text-sm">Flat: {selected.flatNumber || 'N/A'}</p>
                  </div>

                  <p className="text-[#94A3B8] text-sm">{selected.description}</p>

                  {/* Photos */}
                  {selected.photos?.length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                      {selected.photos.map((p, i) => (
                        <img key={i} src={p}
                          className="w-20 h-20 object-cover rounded-xl border border-[rgba(99,102,241,0.2)]" />
                      ))}
                    </div>
                  )}

                  {/* Update Status */}
                  <div className="border-t border-[rgba(99,102,241,0.2)] pt-4">
                    <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-3">
                      Update Status
                    </p>
                    <input
                      className="input-field text-sm mb-3"
                      placeholder="Add a note (optional)..."
                      value={statusNote}
                      onChange={e => setStatusNote(e.target.value)} />
                    <div className="flex gap-2 flex-wrap">
                      {STATUSES.map(s => (
                        <button key={s} disabled={updating || selected.status === s}
                          onClick={() => updateStatus(selected._id, s)}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                            selected.status === s
                              ? 'bg-primary/20 text-primary border border-primary/40'
                              : 'bg-white/5 text-[#94A3B8] hover:bg-white/10 hover:text-[#F1F5F9]'
                          }`}>
                          {updating ? '...' : s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Update Priority */}
                  <div>
                    <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-3">
                      Set Priority
                    </p>
                    <div className="flex gap-2">
                      {PRIORITIES.map(p => (
                        <button key={p}
                          onClick={() => updatePriority(selected._id, p)}
                          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${
                            selected.priority === p
                              ? p === 'High' ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                                : p === 'Medium' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40'
                                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : 'bg-white/5 text-[#94A3B8] hover:bg-white/10'
                          }`}>
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="border-t border-[rgba(99,102,241,0.2)] pt-4">
                    <StatusTimeline history={selected.statusHistory} />
                  </div>
                </motion.div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="card flex flex-col items-center justify-center py-16 text-center">
                  <p className="text-4xl mb-3">👆</p>
                  <p className="text-[#F1F5F9] font-semibold">Select a complaint</p>
                  <p className="text-[#64748B] text-sm mt-1">
                    Click any complaint to manage it
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
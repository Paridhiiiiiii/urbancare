import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useSocket } from '../context/SocketContext';
import { StatusBadge, PriorityBadge, CategoryIcon } from '../components/ui/Badges';
import StatusTimeline from '../components/StatusTimeline';

export default function MyComplaints() {
  const socket = useSocket();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('All');

  useEffect(() => { fetchComplaints(); }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on('complaint:status_updated', ({ complaintId, newStatus, note, updatedBy, timestamp }) => {
      setComplaints(prev => prev.map(c => {
        if (c._id !== complaintId) return c;
        const newHistory = [...c.statusHistory, { status: newStatus, note, updatedBy, timestamp }];
        return { ...c, status: newStatus, statusHistory: newHistory };
      }));
      if (selected?._id === complaintId) {
        setSelected(prev => ({
          ...prev, status: newStatus,
          statusHistory: [...prev.statusHistory, { status: newStatus, note, updatedBy, timestamp }]
        }));
      }
      toast.success(`Status updated to "${newStatus}" 🔔`);
    });
    return () => socket.off('complaint:status_updated');
  }, [socket, selected]);

  const fetchComplaints = async () => {
    try {
      const { data } = await api.get('/complaints?limit=50');
      setComplaints(data.complaints);
    } catch {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const filters = ['All', 'Open', 'In Progress', 'Resolved'];
  const filtered = filter === 'All' ? complaints : complaints.filter(c => c.status === filter);

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-[#F1F5F9]">My Complaints</h1>
            <p className="text-[#64748B] mt-1">{complaints.length} total complaints</p>
          </div>
          <Link to="/raise" className="btn-primary text-sm">
            ➕ Raise New
          </Link>
        </motion.div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                filter === f
                  ? 'bg-primary text-white'
                  : 'bg-white/5 text-[#94A3B8] hover:bg-white/10 hover:text-[#F1F5F9]'
              }`}>
              {f}
              <span className="ml-2 text-xs opacity-70">
                {f === 'All' ? complaints.length : complaints.filter(c => c.status === f).length}
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Complaint List */}
          <div className="space-y-3">
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-4xl mb-3">📭</p>
                <p className="text-[#F1F5F9] font-semibold">No complaints found</p>
                <p className="text-[#64748B] text-sm mt-1">
                  {filter !== 'All' ? `No ${filter} complaints` : 'Raise your first complaint'}
                </p>
              </div>
            ) : (
              filtered.map((c, i) => (
                <motion.div key={c._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setSelected(c)}
                  className={`card cursor-pointer transition-all duration-200 hover:border-primary/40 ${
                    selected?._id === c._id ? 'border-primary/60 bg-primary/5' : ''
                  }`}>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-0.5 flex-shrink-0">
                      <CategoryIcon category={c.category} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[#F1F5F9] font-medium line-clamp-2">{c.description}</p>
                      <p className="text-[#64748B] text-xs mt-1">
                        {c.category} · {new Date(c.createdAt).toLocaleDateString('en-IN')}
                      </p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <StatusBadge status={c.status} />
                        <PriorityBadge priority={c.priority} />
                        {c.isOverdue && (
                          <span className="bg-red-500/20 text-red-400 text-xs px-2 py-0.5 rounded-full font-semibold border border-red-500/30">
                            OVERDUE
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Detail Panel */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div key={selected._id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="card">
                  <div className="flex items-start justify-between mb-4">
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

                  <p className="text-[#F1F5F9] mb-4">{selected.description}</p>

                  {selected.photos?.length > 0 && (
                    <div className="flex gap-2 mb-4 flex-wrap">
                      {selected.photos.map((p, i) => (
                        <img key={i} src={p} className="w-20 h-20 object-cover rounded-xl border border-[rgba(99,102,241,0.2)]" />
                      ))}
                    </div>
                  )}

                  {selected.aiSuggestedCategory && (
                    <div className="bg-primary/10 border border-primary/20 rounded-xl p-3 mb-4">
                      <p className="text-primary text-xs font-semibold mb-1">🤖 AI Suggestion</p>
                      <p className="text-[#94A3B8] text-xs">
                        Suggested: {selected.aiSuggestedCategory} · {selected.aiSuggestedPriority}
                      </p>
                    </div>
                  )}

                  <div className="border-t border-[rgba(99,102,241,0.2)] pt-4">
                    <StatusTimeline history={selected.statusHistory} />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="card flex flex-col items-center justify-center py-16 text-center">
                  <p className="text-4xl mb-3">👆</p>
                  <p className="text-[#F1F5F9] font-semibold">Select a complaint</p>
                  <p className="text-[#64748B] text-sm mt-1">Click any complaint to see its full timeline</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
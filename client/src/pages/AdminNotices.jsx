import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';

const CATEGORIES = ['General', 'Maintenance', 'Event', 'Emergency', 'Billing'];

export default function AdminNotices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [form, setForm] = useState({
    title: '', body: '', category: 'General', isImportant: false
  });

  useEffect(() => { fetchNotices(); }, []);

  const fetchNotices = async () => {
    try {
      const { data } = await api.get('/notices?limit=50');
      setNotices(data.notices);
    } catch {
      toast.error('Failed to load notices');
    } finally {
      setLoading(false);
    }
  };

  const postNotice = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      return toast.error('Title and body are required');
    }
    setPosting(true);
    try {
      await api.post('/notices', form);
      toast.success('Notice posted! 📌');
      setForm({ title: '', body: '', category: 'General', isImportant: false });
      fetchNotices();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post notice');
    } finally {
      setPosting(false);
    }
  };

  const togglePin = async (id) => {
    try {
      await api.patch(`/notices/${id}/pin`);
      fetchNotices();
      toast.success('Pin status updated');
    } catch {
      toast.error('Failed to update pin');
    }
  };

  const deleteNotice = async (id) => {
    if (!confirm('Delete this notice?')) return;
    try {
      await api.delete(`/notices/${id}`);
      setNotices(prev => prev.filter(n => n._id !== id));
      toast.success('Notice deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-6xl mx-auto">

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8">
          <h1 className="font-display font-bold text-3xl text-[#F1F5F9]">
            Notice Board
          </h1>
          <p className="text-[#64748B] mt-1">Post and manage society announcements</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Post Notice Form */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="card">
              <h2 className="font-display font-bold text-xl text-[#F1F5F9] mb-6">
                Post New Notice
              </h2>

              <form onSubmit={postNotice} className="space-y-4">
                <div>
                  <label className="text-sm text-[#94A3B8] mb-1.5 block">Title *</label>
                  <input className="input-field"
                    placeholder="E.g. Water Supply Disruption"
                    value={form.title}
                    onChange={e => set('title', e.target.value)}
                    required />
                </div>

                <div>
                  <label className="text-sm text-[#94A3B8] mb-1.5 block">Message *</label>
                  <textarea rows={4} className="input-field resize-none"
                    placeholder="Describe the notice in detail..."
                    value={form.body}
                    onChange={e => set('body', e.target.value)}
                    required />
                </div>

                <div>
                  <label className="text-sm text-[#94A3B8] mb-1.5 block">Category</label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map(c => (
                      <button key={c} type="button"
                        onClick={() => set('category', c)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                          form.category === c
                            ? 'bg-primary border-primary text-white'
                            : 'border-[rgba(99,102,241,0.2)] text-[#94A3B8] hover:border-primary'
                        }`}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Important Toggle */}
                <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-[rgba(99,102,241,0.2)]">
                  <button type="button"
                    onClick={() => set('isImportant', !form.isImportant)}
                    className={`relative w-12 h-6 rounded-full transition-all duration-200 flex-shrink-0 ${
                      form.isImportant ? 'bg-warning' : 'bg-white/20'
                    }`}>
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-200 ${
                      form.isImportant ? 'left-7' : 'left-1'
                    }`} />
                  </button>
                  <div>
                    <p className="text-[#F1F5F9] text-sm font-medium">Mark as Important</p>
                    <p className="text-[#64748B] text-xs">
                      Pins to top + emails all residents
                    </p>
                  </div>
                  {form.isImportant && (
                    <span className="ml-auto text-warning text-xl">⚠️</span>
                  )}
                </div>

                <button type="submit" disabled={posting} className="btn-primary w-full">
                  {posting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Posting...
                    </span>
                  ) : '📌 Post Notice'}
                </button>
              </form>
            </div>
          </motion.div>

          {/* Notices List */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="font-display font-bold text-xl text-[#F1F5F9] mb-4">
              Posted Notices ({notices.length})
            </h2>

            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : notices.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-4xl mb-3">📭</p>
                <p className="text-[#F1F5F9] font-semibold">No notices yet</p>
                <p className="text-[#64748B] text-sm mt-1">Post your first notice</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {notices.map((n, i) => (
                  <motion.div key={n._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="card">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          {n.isImportant && (
                            <span className="bg-yellow-500/20 text-yellow-400 text-xs px-2 py-0.5 rounded-full font-semibold">
                              ⚠️ Important
                            </span>
                          )}
                          {n.isPinned && (
                            <span className="bg-primary/20 text-primary text-xs px-2 py-0.5 rounded-full font-semibold">
                              📌 Pinned
                            </span>
                          )}
                          <span className="text-[#64748B] text-xs">{n.category}</span>
                        </div>
                        <p className="text-[#F1F5F9] font-semibold text-sm">{n.title}</p>
                        <p className="text-[#94A3B8] text-xs mt-1 line-clamp-2">{n.body}</p>
                        <p className="text-[#64748B] text-xs mt-2">
                          {new Date(n.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit', month: 'short', year: 'numeric'
                          })}
                        </p>
                      </div>

                      <div className="flex flex-col gap-2 flex-shrink-0">
                        <button onClick={() => togglePin(n._id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            n.isPinned
                              ? 'bg-primary/20 text-primary hover:bg-primary/30'
                              : 'bg-white/5 text-[#94A3B8] hover:bg-white/10'
                          }`}>
                          {n.isPinned ? 'Unpin' : 'Pin'}
                        </button>
                        <button onClick={() => deleteNotice(n._id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all">
                          Delete
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
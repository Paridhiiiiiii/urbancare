import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useSocket } from '../context/SocketContext';

const categoryColors = {
  General: '#6366F1',
  Maintenance: '#F59E0B',
  Event: '#10B981',
  Emergency: '#EF4444',
  Billing: '#8B5CF6',
};

export default function Notices() {
  const socket = useSocket();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => { fetchNotices(); }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on('notice:new', (notice) => {
      fetchNotices();
      if (notice.isImportant) {
        toast(`📌 New Important Notice: ${notice.title}`, {
          duration: 5000,
          style: {
            background: '#F59E0B22',
            border: '1px solid #F59E0B44',
            color: '#F59E0B',
          }
        });
      }
    });
    socket.on('notice:deleted', ({ noticeId }) => {
      setNotices(prev => prev.filter(n => n._id !== noticeId));
    });
    return () => {
      socket.off('notice:new');
      socket.off('notice:deleted');
    };
  }, [socket]);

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

  const categories = ['All', 'General', 'Maintenance', 'Event', 'Emergency', 'Billing'];
  const filtered = filter === 'All' ? notices : notices.filter(n => n.category === filter);
  const pinned = filtered.filter(n => n.isPinned);
  const regular = filtered.filter(n => !n.isPinned);

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8">
          <h1 className="font-display font-bold text-3xl text-[#F1F5F9]">
            Notice Board
          </h1>
          <p className="text-[#64748B] mt-1">
            Society announcements and updates
          </p>
        </motion.div>

        {/* Category Filter */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {categories.map(c => (
            <button key={c} onClick={() => setFilter(c)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                filter === c
                  ? 'bg-primary text-white'
                  : 'bg-white/5 text-[#94A3B8] hover:bg-white/10 hover:text-[#F1F5F9]'
              }`}>
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-[#F1F5F9] font-semibold">No notices yet</p>
            <p className="text-[#64748B] text-sm mt-1">Check back later for updates</p>
          </div>
        ) : (
          <div className="space-y-6">

            {/* Pinned Notices */}
            {pinned.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-3">
                  📌 Pinned
                </p>
                <div className="space-y-3">
                  {pinned.map((n, i) => (
                    <NoticeCard key={n._id} notice={n} index={i} />
                  ))}
                </div>
              </div>
            )}

            {/* Regular Notices */}
            {regular.length > 0 && (
              <div>
                {pinned.length > 0 && (
                  <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-3">
                    Latest
                  </p>
                )}
                <div className="space-y-3">
                  {regular.map((n, i) => (
                    <NoticeCard key={n._id} notice={n} index={i} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function NoticeCard({ notice, index }) {
  const [expanded, setExpanded] = useState(false);
  const color = categoryColors[notice.category] || '#6366F1';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="card cursor-pointer hover:border-primary/40 transition-all duration-200"
      style={{ borderLeft: `3px solid ${color}` }}
      onClick={() => setExpanded(!expanded)}>

      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {notice.isImportant && (
              <span className="bg-yellow-500/20 text-yellow-400 text-xs px-2 py-0.5 rounded-full font-semibold border border-yellow-500/30">
                ⚠️ Important
              </span>
            )}
            {notice.isPinned && (
              <span className="bg-primary/20 text-primary text-xs px-2 py-0.5 rounded-full font-semibold">
                📌 Pinned
              </span>
            )}
            <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
              style={{ backgroundColor: `${color}22`, color }}>
              {notice.category}
            </span>
          </div>
          <h3 className="text-[#F1F5F9] font-semibold">{notice.title}</h3>
          {expanded && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="text-[#94A3B8] text-sm mt-2 leading-relaxed">
              {notice.body}
            </motion.p>
          )}
        </div>
        <span className="text-[#64748B] text-xl flex-shrink-0">
          {expanded ? '▲' : '▼'}
        </span>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-[rgba(99,102,241,0.1)]">
        <p className="text-[#64748B] text-xs">
          Posted by <span className="text-[#94A3B8]">{notice.postedByName}</span>
        </p>
        <p className="text-[#64748B] text-xs">
          {new Date(notice.createdAt).toLocaleDateString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric'
          })}
        </p>
      </div>
    </motion.div>
  );
}
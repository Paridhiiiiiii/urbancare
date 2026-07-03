import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { StatusBadge, PriorityBadge, CategoryIcon } from '../components/ui/Badges';

const StatCard = ({ label, value, icon, color }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    className="card flex items-center gap-4">
    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
      style={{ backgroundColor: `${color}22` }}>
      {icon}
    </div>
    <div>
      <p className="text-[#64748B] text-sm">{label}</p>
      <p className="text-[#F1F5F9] text-2xl font-bold font-display">{value}</p>
    </div>
  </motion.div>
);

export default function ResidentDashboard() {
  const { user } = useAuth();
  const socket = useSocket();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
  }, []);

  // Real-time status updates
  useEffect(() => {
    if (!socket) return;
    socket.on('complaint:status_updated', ({ complaintId, newStatus, note, updatedBy }) => {
      setComplaints(prev => prev.map(c =>
        c._id === complaintId ? { ...c, status: newStatus } : c
      ));
      toast.success(`Complaint status updated to "${newStatus}" 🔔`);
    });
    return () => socket.off('complaint:status_updated');
  }, [socket]);

  const fetchComplaints = async () => {
    try {
      const { data } = await api.get('/complaints?limit=5');
      setComplaints(data.complaints);
    } catch {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: complaints.length,
    open: complaints.filter(c => c.status === 'Open').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    resolved: complaints.filter(c => c.status === 'Resolved').length,
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.1) 0%, #0A0F1E 60%)' }}>
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8">
          <h1 className="font-display font-bold text-3xl text-[#F1F5F9]">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-[#64748B] mt-1">
            {user?.flatNumber ? `Flat ${user.flatNumber}` : 'Resident'} · Here's your complaint overview
          </p>
        </motion.div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total" value={stats.total} icon="📋" color="#6366F1" />
          <StatCard label="Open" value={stats.open} icon="🔴" color="#EF4444" />
          <StatCard label="In Progress" value={stats.inProgress} icon="🟡" color="#F59E0B" />
          <StatCard label="Resolved" value={stats.resolved} icon="✅" color="#10B981" />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Link to="/raise"
            className="card glass-hover flex items-center gap-3 cursor-pointer group">
            <span className="text-3xl">➕</span>
            <div>
              <p className="font-semibold text-[#F1F5F9]">Raise Complaint</p>
              <p className="text-[#64748B] text-sm">Report a new issue</p>
            </div>
          </Link>
          <Link to="/complaints"
            className="card glass-hover flex items-center gap-3 cursor-pointer">
            <span className="text-3xl">📋</span>
            <div>
              <p className="font-semibold text-[#F1F5F9]">My Complaints</p>
              <p className="text-[#64748B] text-sm">View all your complaints</p>
            </div>
          </Link>
          <Link to="/notices"
            className="card glass-hover flex items-center gap-3 cursor-pointer">
            <span className="text-3xl">📌</span>
            <div>
              <p className="font-semibold text-[#F1F5F9]">Notice Board</p>
              <p className="text-[#64748B] text-sm">Society announcements</p>
            </div>
          </Link>
        </div>

        {/* Recent Complaints */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-xl text-[#F1F5F9]">
              Recent Complaints
            </h2>
            <Link to="/complaints"
              className="text-primary text-sm hover:text-primary-dark transition-colors">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : complaints.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">🎉</p>
              <p className="text-[#F1F5F9] font-semibold">No complaints yet!</p>
              <p className="text-[#64748B] text-sm mt-1">Your society is running smoothly.</p>
              <Link to="/raise" className="btn-primary inline-block mt-4 text-sm">
                Raise First Complaint
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {complaints.map((c, i) => (
                <motion.div key={c._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/8 transition-all border border-transparent hover:border-[rgba(99,102,241,0.2)]">
                  <span className="text-2xl flex-shrink-0">
                    <CategoryIcon category={c.category} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#F1F5F9] font-medium truncate">{c.description}</p>
                    <p className="text-[#64748B] text-xs mt-0.5">
                      {c.category} · {new Date(c.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <PriorityBadge priority={c.priority} />
                    <StatusBadge status={c.status} />
                    {c.isOverdue && (
                      <span className="bg-red-500/20 text-red-400 text-xs px-2 py-0.5 rounded-full font-semibold border border-red-500/30">
                        OVERDUE
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
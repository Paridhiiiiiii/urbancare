import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../api/axios';
import { useSocket } from '../context/SocketContext';

const StatCard = ({ label, value, icon, color, sub }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    className="card flex items-center gap-4">
    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
      style={{ backgroundColor: `${color}22` }}>
      {icon}
    </div>
    <div>
      <p className="text-[#64748B] text-sm">{label}</p>
      <p className="text-[#F1F5F9] text-3xl font-bold font-display">{value}</p>
      {sub && <p className="text-[#64748B] text-xs mt-0.5">{sub}</p>}
    </div>
  </motion.div>
);

const COLORS = ['#EF4444', '#F59E0B', '#10B981'];
const BAR_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass rounded-xl px-4 py-2 text-sm">
        <p className="text-[#F1F5F9] font-semibold">{label}</p>
        <p className="text-primary">{payload[0].value} complaints</p>
      </div>
    );
  }
  return null;
};

export default function AdminDashboard() {
  const socket = useSocket();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [overdueCount, setOverdueCount] = useState(0);

  useEffect(() => { fetchStats(); }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on('complaint:new', () => {
      fetchStats();
      toast('📋 New complaint raised!', { icon: '🔔' });
    });
    socket.on('complaint:overdue_flagged', ({ count }) => {
      setOverdueCount(prev => prev + count);
      toast.error(`⚠️ ${count} complaint(s) marked overdue!`);
    });
    socket.on('complaint:recurring_alert', ({ flatNumber, category, count }) => {
      toast(`🔁 Flat ${flatNumber}: ${count} ${category} complaints this month`, {
        duration: 6000,
        style: { background: '#EF444422', border: '1px solid #EF444444', color: '#EF4444' }
      });
    });
    return () => {
      socket.off('complaint:new');
      socket.off('complaint:overdue_flagged');
      socket.off('complaint:recurring_alert');
    };
  }, [socket]);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/complaints/dashboard');
      setStats(data);
      setOverdueCount(data.overdueCount || 0);
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const getCount = (arr, id) => arr?.find(i => i._id === id)?.count || 0;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const statusData = [
    { name: 'Open', value: getCount(stats?.byStatus, 'Open') },
    { name: 'In Progress', value: getCount(stats?.byStatus, 'In Progress') },
    { name: 'Resolved', value: getCount(stats?.byStatus, 'Resolved') },
  ];

  const categoryData = stats?.byCategory?.map(c => ({
    name: c._id, count: c.count
  })) || [];

  const total = statusData.reduce((a, b) => a + b.value, 0);

  return (
    <div className="min-h-screen pt-24 pb-12 px-4"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.1) 0%, #0A0F1E 60%)' }}>
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl text-[#F1F5F9]">
              Admin Dashboard
            </h1>
            <p className="text-[#64748B] mt-1">
              Society overview · Real-time updates active 🟢
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/complaints" className="btn-primary text-sm">
              📋 Manage Complaints
            </Link>
          </div>
        </motion.div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total" value={total} icon="📋" color="#6366F1" />
          <StatCard label="Open" value={getCount(stats?.byStatus, 'Open')} icon="🔴" color="#EF4444" />
          <StatCard label="In Progress" value={getCount(stats?.byStatus, 'In Progress')} icon="🟡" color="#F59E0B" />
          <StatCard label="Overdue" value={overdueCount} icon="⚠️" color="#EF4444"
            sub="Needs attention" />
        </div>

        {/* Recurring Alert */}
        {stats?.recurringCount > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="mb-6 p-4 rounded-2xl border border-red-500/30 bg-red-500/10 flex items-center gap-3">
            <span className="text-2xl">🔁</span>
            <div>
              <p className="text-red-400 font-semibold">Recurring Issues Detected</p>
              <p className="text-[#94A3B8] text-sm">
                {stats.recurringCount} complaints flagged as recurring.{' '}
                <Link to="/admin/complaints?filter=recurring"
                  className="text-red-400 underline">View them →</Link>
              </p>
            </div>
          </motion.div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

          {/* Bar Chart — By Category */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }} className="card">
            <h3 className="font-display font-bold text-lg text-[#F1F5F9] mb-6">
              Complaints by Category
            </h3>
            {categoryData.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-[#64748B]">
                No data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={categoryData} barSize={32}>
                  <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.1)' }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </motion.div>

          {/* Pie Chart — By Status */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }} className="card">
            <h3 className="font-display font-bold text-lg text-[#F1F5F9] mb-6">
              Status Distribution
            </h3>
            {total === 0 ? (
              <div className="flex items-center justify-center h-48 text-[#64748B]">
                No data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={60}
                    outerRadius={90} paddingAngle={4} dataKey="value">
                    {statusData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} />
                  <Legend formatter={(v) => <span style={{ color: '#94A3B8', fontSize: 12 }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </motion.div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { to: '/admin/complaints', icon: '📋', label: 'All Complaints', sub: 'Manage & update' },
            { to: '/admin/notices', icon: '📌', label: 'Notice Board', sub: 'Post announcements' },
            { to: '/admin/audit', icon: '🔒', label: 'Audit Log', sub: 'Admin activity' },
          ].map(l => (
            <Link key={l.to} to={l.to}
              className="card flex items-center gap-3 hover:border-primary/40 transition-all duration-200">
              <span className="text-3xl">{l.icon}</span>
              <div>
                <p className="font-semibold text-[#F1F5F9]">{l.label}</p>
                <p className="text-[#64748B] text-sm">{l.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
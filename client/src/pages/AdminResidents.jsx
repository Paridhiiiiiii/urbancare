import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';

export default function AdminResidents() {
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(false);

  useEffect(() => { fetchResidents(); }, []);

  const fetchResidents = async () => {
    try {
      const { data } = await api.get('/auth/residents');
      setResidents(data.residents);
    } catch {
      toast.error('Failed to load residents');
    } finally {
      setLoading(false);
    }
  };

  const fetchResidentComplaints = async (residentId) => {
    setLoadingComplaints(true);
    try {
      const { data } = await api.get(`/complaints?residentId=${residentId}&limit=10`);
      setComplaints(data.complaints);
    } catch {
      toast.error('Failed to load complaints');
    } finally {
      setLoadingComplaints(false);
    }
  };

  const handleSelect = (resident) => {
    setSelected(resident);
    fetchResidentComplaints(resident._id);
  };

  const filtered = residents.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.email.toLowerCase().includes(search.toLowerCase()) ||
    r.flatNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusColor = (status) => {
    if (status === 'Resolved') return '#10B981';
    if (status === 'In Progress') return '#F59E0B';
    return '#EF4444';
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8">
          <h1 className="font-display font-bold text-3xl text-[#F1F5F9]">
            Residents
          </h1>
          <p className="text-[#64748B] mt-1">
            {residents.length} registered residents
          </p>
        </motion.div>

        {/* Search */}
        <div className="mb-6">
          <input
            className="input-field max-w-md"
            placeholder="🔍 Search by name, email or flat number..."
            value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Residents List */}
          <div className="space-y-3">
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-4xl mb-3">👥</p>
                <p className="text-[#F1F5F9] font-semibold">No residents found</p>
              </div>
            ) : filtered.map((r, i) => (
              <motion.div key={r._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => handleSelect(r)}
                className={`card cursor-pointer transition-all duration-200 hover:border-primary/40 ${
                  selected?._id === r._id ? 'border-primary/60 bg-primary/5' : ''
                }`}>
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', color: 'white' }}>
                    {r.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-[#F1F5F9] font-semibold">{r.name}</p>
                      {r.flatNumber && (
                        <span className="bg-primary/20 text-primary text-xs px-2 py-0.5 rounded-full">
                          Flat {r.flatNumber}
                        </span>
                      )}
                    </div>
                    <p className="text-[#64748B] text-sm truncate">{r.email}</p>
                    {r.phone && (
                      <p className="text-[#64748B] text-xs mt-0.5">{r.phone}</p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-[#64748B] text-xs">
                      Joined {new Date(r.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit', month: 'short'
                      })}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Resident Detail */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            {selected ? (
              <motion.div
                key={selected._id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="card">

                {/* Profile */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-2xl"
                    style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', color: 'white' }}>
                    {selected.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-xl text-[#F1F5F9]">
                      {selected.name}
                    </h3>
                    <p className="text-[#64748B] text-sm">{selected.email}</p>
                    <div className="flex gap-2 mt-1">
                      {selected.flatNumber && (
                        <span className="bg-primary/20 text-primary text-xs px-2 py-0.5 rounded-full">
                          Flat {selected.flatNumber}
                        </span>
                      )}
                      {selected.phone && (
                        <span className="bg-white/10 text-[#94A3B8] text-xs px-2 py-0.5 rounded-full">
                          {selected.phone}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {[
                    { label: 'Total', value: complaints.length, color: '#6366F1' },
                    { label: 'Open', value: complaints.filter(c => c.status === 'Open').length, color: '#EF4444' },
                    { label: 'Resolved', value: complaints.filter(c => c.status === 'Resolved').length, color: '#10B981' },
                  ].map((s, i) => (
                    <div key={i} className="rounded-xl p-3 text-center"
                      style={{ background: `${s.color}10`, border: `1px solid ${s.color}20` }}>
                      <p className="font-display font-bold text-2xl" style={{ color: s.color }}>{s.value}</p>
                      <p className="text-[#64748B] text-xs mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Recent Complaints */}
                <div>
                  <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-3">
                    Recent Complaints
                  </p>
                  {loadingComplaints ? (
                    <div className="flex justify-center py-6">
                      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : complaints.length === 0 ? (
                    <div className="text-center py-6">
                      <p className="text-4xl mb-2">🎉</p>
                      <p className="text-[#64748B] text-sm">No complaints raised yet</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {complaints.map(c => (
                        <div key={c._id} className="flex items-center gap-3 p-3 rounded-xl"
                          style={{ background: 'rgba(255,255,255,0.04)' }}>
                          <div className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ background: getStatusColor(c.status) }} />
                          <div className="flex-1 min-w-0">
                            <p className="text-[#F1F5F9] text-sm truncate">{c.description}</p>
                            <p className="text-[#64748B] text-xs">{c.category}</p>
                          </div>
                          <span className="text-xs flex-shrink-0"
                            style={{ color: getStatusColor(c.status) }}>
                            {c.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="card flex flex-col items-center justify-center py-16 text-center">
                <p className="text-4xl mb-3">👆</p>
                <p className="text-[#F1F5F9] font-semibold">Select a resident</p>
                <p className="text-[#64748B] text-sm mt-1">
                  Click any resident to see their profile
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
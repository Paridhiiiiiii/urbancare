import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const NavLink = ({ to, children, onClick }) => {
  const { pathname } = useLocation();
  const active = pathname === to;
  return (
    <Link to={to} onClick={onClick}
      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
        active
          ? 'bg-primary text-white'
          : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-white/5'
      }`}>
      {children}
    </Link>
  );
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const residentLinks = [
    { to: '/dashboard', label: '🏠 Dashboard' },
    { to: '/complaints', label: '📋 My Complaints' },
    { to: '/raise', label: '➕ Raise Complaint' },
    { to: '/notices', label: '📌 Notices' },
  ];

  const adminLinks = [
  { to: '/admin', label: '📊 Dashboard' },
  { to: '/admin/complaints', label: '📋 Complaints' },
  { to: '/admin/residents', label: '👥 Residents' },
  { to: '/admin/notices', label: '📌 Notices' },
  { to: '/admin/audit', label: '🔒 Audit Log' },
];

  const links = user?.role === 'admin' ? adminLinks : residentLinks;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-[rgba(99,102,241,0.2)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'}
            className="flex items-center gap-2">
            <span className="text-2xl">🏢</span>
            <span className="font-display font-bold text-xl text-[#F1F5F9]">
              Urban<span className="text-primary">Care</span>
            </span>
            {user?.role === 'admin' && (
              <span className="bg-primary/20 text-primary text-xs px-2 py-0.5 rounded-full font-semibold">
                ADMIN
              </span>
            )}
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(l => (
              <NavLink key={l.to} to={l.to}>{l.label}</NavLink>
            ))}
          </div>

          {/* User + Logout */}
          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-[#F1F5F9]">{user?.name}</p>
              <p className="text-xs text-[#64748B]">{user?.flatNumber || user?.role}</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <button onClick={handleLogout}
              className="text-[#64748B] hover:text-danger text-sm transition-colors px-3 py-2 rounded-lg hover:bg-red-500/10">
              Logout
            </button>
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-[#94A3B8] hover:text-[#F1F5F9] p-2 text-xl">
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-[rgba(99,102,241,0.2)] bg-surface">
            <div className="px-4 py-4 flex flex-col gap-2">
              {links.map(l => (
                <NavLink key={l.to} to={l.to} onClick={() => setMenuOpen(false)}>
                  {l.label}
                </NavLink>
              ))}
              <button onClick={handleLogout}
                className="text-left text-danger text-sm px-4 py-2 hover:bg-red-500/10 rounded-xl mt-2">
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}! 👋`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.15) 0%, #0A0F1E 70%)' }}>

      {/* Background orbs */}
      <div className="fixed top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-20 right-10 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🏢</div>
          <h1 className="font-display font-bold text-3xl text-[#F1F5F9]">
            Urban<span className="text-primary">Care</span>
          </h1>
          <p className="text-[#64748B] mt-2">Society Maintenance Platform</p>
        </div>

        {/* Card */}
        <div className="card">
          <h2 className="font-display font-bold text-xl text-[#F1F5F9] mb-6">
            Sign in to your account
          </h2>

          <form onSubmit={handle} className="space-y-4">
            <div>
              <label className="text-sm text-[#94A3B8] mb-1.5 block">Email address</label>
              <input
                type="email"
                placeholder="you@example.com"
                className="input-field"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required />
            </div>

            <div>
               <label className="text-sm text-[#94A3B8] mb-1.5 block">Password</label>
               <div className="relative">
                    <input
                        type={showPass ? 'text' : 'password'}
                        placeholder="••••••••"
                        className="input-field pr-12"
                        value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })}
                        required />
                    <button type="button"
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#F1F5F9] transition-colors text-lg">
                        {showPass ? '🙈' : '👁️'}
                    </button>
                </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : 'Sign In →'}
            </button>
          </form>

          <p className="text-center text-[#94A3B8] text-sm mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary hover:text-primary-dark font-medium transition-colors">
              Register here
            </Link>
          </p>
        </div>

        <p className="text-center text-[#64748B] text-xs mt-6">
          Admin? Use your admin credentials to access the control panel.
        </p>
      </motion.div>
    </div>
  );
}
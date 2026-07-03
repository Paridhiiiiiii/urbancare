import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '', flatNumber: '', phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handle = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const user = await register(form);
      toast.success(`Welcome to UrbanCare, ${user.name}! 🎉`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.15) 0%, #0A0F1E 70%)' }}>

      <div className="fixed top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🏢</div>
          <h1 className="font-display font-bold text-3xl text-[#F1F5F9]">
            Urban<span className="text-primary">Care</span>
          </h1>
          <p className="text-[#64748B] mt-2">Create your resident account</p>
        </div>

        <div className="card">
          <h2 className="font-display font-bold text-xl text-[#F1F5F9] mb-6">
            Get started — it's free
          </h2>

          <form onSubmit={handle} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-[#94A3B8] mb-1.5 block">Full Name *</label>
                <input
                  className="input-field"
                  placeholder="Priya Sharma"
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  required />
              </div>
              <div>
                <label className="text-sm text-[#94A3B8] mb-1.5 block">Flat Number</label>
                <input
                  className="input-field"
                  placeholder="A-204"
                  value={form.flatNumber}
                  onChange={e => set('flatNumber', e.target.value)} />
              </div>
            </div>

            <div>
              <label className="text-sm text-[#94A3B8] mb-1.5 block">Email *</label>
              <input
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                required />
            </div>

            <div>
              <label className="text-sm text-[#94A3B8] mb-1.5 block">Phone</label>
              <input
                className="input-field"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={e => set('phone', e.target.value)} />
            </div>

            <div>
                <label className="text-sm text-[#94A3B8] mb-1.5 block">Password *</label>
                <div className="relative">
                    <input
                        type={showPass ? 'text' : 'password'}
                        className="input-field pr-12"
                        placeholder="Min. 6 characters"
                        value={form.password}
                        onChange={e => set('password', e.target.value)}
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
                  Creating account...
                </span>
              ) : 'Create Account →'}
            </button>
          </form>

          <p className="text-center text-[#94A3B8] text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:text-primary-dark font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
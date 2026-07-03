import { useRef, useEffect } from 'react'; // ← added
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const features = [
  { icon: '🤖', title: 'AI-Powered', desc: 'Gemini AI auto-categorizes and prioritizes complaints instantly' },
  { icon: '⚡', title: 'Real-Time Updates', desc: 'Live status updates via WebSockets — no refresh needed' },
  { icon: '📊', title: 'Smart Dashboard', desc: 'Visual analytics with charts, overdue detection and trends' },
  { icon: '📌', title: 'Notice Board', desc: 'Pinned announcements with email alerts to all residents' },
  { icon: '🔁', title: 'Recurring Intelligence', desc: 'Auto-detects repeated issues from same flat automatically' },
  { icon: '🔒', title: 'Audit Log', desc: 'Every admin action logged with timestamp and IP address' },
  { icon: '📱', title: 'PWA Ready', desc: 'Install on phone like a native app with push notifications' },
  { icon: '📥', title: 'CSV Export', desc: 'Export complaints and audit logs for offline reporting' },
];

const steps = [
  { num: '01', title: 'Resident Registers', desc: 'Sign up with flat number and raise complaints with photos' },
  { num: '02', title: 'AI Categorizes', desc: 'Gemini AI instantly suggests category and priority level' },
  { num: '03', title: 'Admin Manages', desc: 'Admin updates status, sets priority, posts notices' },
  { num: '04', title: 'Live Updates', desc: 'Resident sees status change in real-time via WebSockets' },
];

export default function Landing() {
  const videoRef = useRef(null); // ← added

  // Set video speed to 1.0×
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 1.3;
    }
  }, []);

  return (
    <div className="min-h-screen relative">
      {/* ================= BACKGROUND VIDEO ================= */}
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        className="fixed inset-0 w-full h-full object-cover z-0"
      >
        <source src="/videos/animation1.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Dark overlay so text stays readable over the video */}
      <div className="fixed inset-0 bg-[#0A0F1E]/80 z-0" />
      {/* ==================================================== */}

      {/* All page content sits above the video */}
      <div className="relative z-10">
        {/* Nav */}
        <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-[rgba(99,102,241,0.2)]">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🏢</span>
              <span className="font-display font-bold text-xl text-[#F1F5F9]">
                Urban<span className="text-primary">Care</span>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login"
                className="text-[#94A3B8] hover:text-[#F1F5F9] text-sm font-medium transition-colors px-4 py-2">
                Sign In
              </Link>
              <Link to="/register"
                className="btn-primary text-sm py-2 px-5">
                Get Started →
              </Link>
            </div>
          </div>
        </nav>

        {/* Hero */}
        <section className="pt-32 pb-20 px-4 text-center relative overflow-hidden">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto relative z-10">

            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 mb-6">
              <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
              <span className="text-primary text-sm font-medium">AI-Powered Society Management</span>
            </div>

            <h1 className="font-display font-bold text-5xl md:text-7xl text-[#F1F5F9] mb-6 leading-tight">
              Society Maintenance
              <span className="text-primary block">Made Intelligent</span>
            </h1>

            <p className="text-[#94A3B8] text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              Stop managing complaints on WhatsApp. UrbanCare brings AI categorization,
              real-time updates, and smart analytics to your society.
            </p>

            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link to="/register"
                className="btn-primary text-lg px-8 py-4">
                Start Free → 
              </Link>
              <Link to="/login"
                className="border border-[rgba(99,102,241,0.3)] text-[#94A3B8] hover:text-[#F1F5F9] hover:border-primary px-8 py-4 rounded-xl transition-all duration-200 text-lg font-medium">
                Sign In
              </Link>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center gap-8 mt-16 flex-wrap">
              {[
                { value: 'AI', label: 'Auto Categorization' },
                { value: '⚡', label: 'Real-Time Updates' },
                { value: '100%', label: 'Free to Use' },
              ].map((s, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="text-center">
                  <p className="font-display font-bold text-3xl text-primary">{s.value}</p>
                  <p className="text-[#64748B] text-sm mt-1">{s.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Features */}
        <section className="py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-display font-bold text-4xl text-[#F1F5F9] mb-4">
                Everything Your Society Needs
              </h2>
              <p className="text-[#64748B] text-lg max-w-2xl mx-auto">
                Built with production-grade technology — not just another college project
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {features.map((f, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="card hover:border-primary/40 transition-all duration-200 hover:-translate-y-1">
                  <div className="text-3xl mb-3">{f.icon}</div>
                  <h3 className="font-display font-bold text-[#F1F5F9] mb-2">{f.title}</h3>
                  <p className="text-[#64748B] text-sm leading-relaxed">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-20 px-4"
          style={{ background: 'rgba(99,102,241,0.03)' }}>
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-display font-bold text-4xl text-[#F1F5F9] mb-4">
                How It Works
              </h2>
              <p className="text-[#64748B] text-lg">Four simple steps to a smarter society</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((s, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="relative">
                  {i < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-primary/40 to-transparent z-0" />
                  )}
                  <div className="card relative z-10">
                    <div className="font-display font-bold text-4xl text-primary/20 mb-3">
                      {s.num}
                    </div>
                    <h3 className="font-display font-bold text-[#F1F5F9] mb-2">{s.title}</h3>
                    <p className="text-[#64748B] text-sm leading-relaxed">{s.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Tech Stack */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-display font-bold text-4xl text-[#F1F5F9] mb-4">
              Built with Modern Tech
            </h2>
            <p className="text-[#64748B] text-lg mb-12">Production-grade stack used by top companies</p>
            <div className="flex flex-wrap justify-center gap-3">
              {[
                'React + Vite', 'Node.js', 'Express', 'MongoDB',
                'Socket.io', 'Gemini AI', 'Cloudinary', 'Resend',
                'Tailwind CSS', 'Framer Motion', 'JWT Auth', 'REST API'
              ].map((tech, i) => (
                <motion.span key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass px-4 py-2 rounded-xl text-sm font-medium text-[#94A3B8] hover:text-primary hover:border-primary/40 transition-all duration-200 cursor-default">
                  {tech}
                </motion.span>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-4">
          <div className="max-w-2xl mx-auto text-center">
            <div className="card border-primary/30"
              style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(16,185,129,0.05))' }}>
              <h2 className="font-display font-bold text-4xl text-[#F1F5F9] mb-4">
                Ready to Get Started?
              </h2>
              <p className="text-[#94A3B8] mb-8">
                Join UrbanCare and transform how your society handles maintenance
              </p>
              <Link to="/register" className="btn-primary text-lg px-10 py-4 inline-block">
                Create Free Account →
              </Link>
              <p className="text-[#64748B] text-sm mt-4">
                No credit card required · Free forever
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[rgba(99,102,241,0.2)] py-8 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <span>🏢</span>
              <span className="font-display font-bold text-[#F1F5F9]">
                Urban<span className="text-primary">Care</span>
              </span>
            </div>
            <p className="text-[#64748B] text-sm">
              Built with ❤️ for smarter society management
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
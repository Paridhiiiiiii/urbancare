import { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';
import AIChip from '../components/AIChip';

const CATEGORIES = ['Plumbing', 'Electrical', 'Cleaning', 'Security', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High'];

export default function RaiseComplaint() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ category: '', description: '', priority: 'Low' });
  const [photos, setPhotos] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const aiTimer = useRef(null);
  const fileRef = useRef();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleDescChange = (val) => {
    set('description', val);
    clearTimeout(aiTimer.current);
    if (val.length > 20) {
      aiTimer.current = setTimeout(async () => {
        setAiLoading(true);
        try {
          const { data } = await api.post('/complaints/ai-suggest', { description: val });
          setAiSuggestion(data.suggestion);
        } catch {}
        finally { setAiLoading(false); }
      }, 800);
    } else {
      setAiSuggestion(null);
    }
  };

  const acceptAI = () => {
    if (!aiSuggestion) return;
    setForm(f => ({ ...f, category: aiSuggestion.category, priority: aiSuggestion.priority }));
    toast.success('AI suggestion applied! ✨');
    setAiSuggestion(null);
  };

  const addFiles = (files) => {
    const valid = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (valid.length === 0) return toast.error('Only image files allowed');
    setPhotos(p => [...p, ...valid].slice(0, 5));
    valid.forEach(f => {
      const reader = new FileReader();
      reader.onload = e => setPreviews(p => [...p, e.target.result].slice(0, 5));
      reader.readAsDataURL(f);
    });
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }, []);

  const removePhoto = (i) => {
    setPhotos(p => p.filter((_, idx) => idx !== i));
    setPreviews(p => p.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) return toast.error('Please select a category');
    if (form.description.length < 10) return toast.error('Description too short');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('category', form.category);
      fd.append('description', form.description);
      fd.append('priority', form.priority);
      if (aiSuggestion) {
        fd.append('aiSuggestedCategory', aiSuggestion.category);
        fd.append('aiSuggestedPriority', aiSuggestion.priority);
        fd.append('aiReason', aiSuggestion.reason);
      }
      photos.forEach(p => fd.append('photos', p));
      await api.post('/complaints', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Complaint raised successfully! 🎉');
      navigate('/complaints');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to raise complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-bold text-3xl text-[#F1F5F9] mb-2">
            Raise a Complaint
          </h1>
          <p className="text-[#64748B] mb-8">
            Describe your issue and our AI will help categorize it
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Description */}
            <div className="card">
              <label className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-3 block">
                Describe Your Issue *
              </label>
              <textarea rows={4}
                placeholder="E.g. The water pipe in bathroom is leaking and causing damage to the floor..."
                className="input-field resize-none"
                value={form.description}
                onChange={e => handleDescChange(e.target.value)}
                required />
              {aiLoading && (
                <p className="text-primary text-xs mt-2 flex items-center gap-2">
                  <span className="w-3 h-3 border border-primary border-t-transparent rounded-full animate-spin" />
                  AI analyzing your description...
                </p>
              )}
            </div>

            {/* AI Chip */}
            {aiSuggestion && (
              <AIChip
                suggestion={aiSuggestion}
                onAccept={acceptAI}
                onDismiss={() => setAiSuggestion(null)} />
            )}

            {/* Category + Priority */}
            <div className="card">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-3 block">
                    Category *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIES.map(c => (
                      <button key={c} type="button"
                        onClick={() => set('category', c)}
                        className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-all duration-200 ${
                          form.category === c
                            ? 'bg-primary border-primary text-white'
                            : 'border-[rgba(99,102,241,0.2)] text-[#94A3B8] hover:border-primary hover:text-[#F1F5F9]'
                        }`}>
                        {c === 'Plumbing' ? '🔧' : c === 'Electrical' ? '⚡' :
                         c === 'Cleaning' ? '🧹' : c === 'Security' ? '🔒' : '📋'} {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-3 block">
                    Priority
                  </label>
                  <div className="flex flex-col gap-2">
                    {PRIORITIES.map(p => (
                      <button key={p} type="button"
                        onClick={() => set('priority', p)}
                        className={`py-2.5 px-4 rounded-xl text-sm font-medium border transition-all duration-200 text-left ${
                          form.priority === p
                            ? p === 'High'
                              ? 'bg-red-500/20 border-red-500 text-red-400'
                              : p === 'Medium'
                              ? 'bg-yellow-500/20 border-yellow-500 text-yellow-400'
                              : 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                            : 'border-[rgba(99,102,241,0.2)] text-[#94A3B8] hover:border-primary'
                        }`}>
                        {p === 'High' ? '🔴' : p === 'Medium' ? '🟡' : '🟢'} {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Photo Upload */}
            <div className="card">
              <label className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-3 block">
                Photos (Optional, max 5)
              </label>
              <div
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
                  dragging
                    ? 'border-primary bg-primary/10'
                    : 'border-[rgba(99,102,241,0.2)] hover:border-primary/50 hover:bg-white/5'
                }`}>
                <p className="text-3xl mb-2">📷</p>
                <p className="text-[#94A3B8] text-sm">
                  Drag & drop photos here or{' '}
                  <span className="text-primary">click to browse</span>
                </p>
                <p className="text-[#64748B] text-xs mt-1">JPG, PNG, WEBP up to 5MB each</p>
                <input ref={fileRef} type="file" multiple accept="image/*"
                  className="hidden"
                  onChange={e => addFiles(e.target.files)} />
              </div>

              {previews.length > 0 && (
                <div className="flex flex-wrap gap-3 mt-4">
                  {previews.map((src, i) => (
                    <div key={i} className="relative group">
                      <img src={src}
                        className="w-20 h-20 object-cover rounded-xl border border-[rgba(99,102,241,0.2)]" />
                      <button type="button" onClick={() => removePhoto(i)}
                        className="absolute -top-2 -right-2 w-5 h-5 bg-danger rounded-full text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full text-base py-4">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </span>
              ) : '🚀 Submit Complaint'}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
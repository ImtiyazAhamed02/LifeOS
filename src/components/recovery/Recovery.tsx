import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { Shield, Flame, AlertTriangle, TrendingUp, Heart, Plus, ChevronDown } from 'lucide-react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

export function Recovery() {
  const { profile, recoveryLogs, logRelapse, logUrgeOvercome } = useLifeStore();
  const [showRelapseForm, setShowRelapseForm] = useState(false);
  const [showUrgeForm, setShowUrgeForm] = useState(false);
  const [relapseForm, setRelapseForm] = useState({ trigger: '', notes: '', moodBefore: 'stressed', moodAfter: 'guilt' });
  const [urgeForm, setUrgeForm] = useState({ severity: 3, trigger: 'boredom', moodBefore: 'stressed', notes: '' });

  const TRIGGERS = ['Boredom', 'Stress', 'Loneliness', 'Instagram', 'YouTube', 'Late night', 'Triggered by content', 'Idle time', 'Other'];
  const MOODS = ['Happy', 'Stressed', 'Bored', 'Lonely', 'Motivated', 'Anxious', 'Calm', 'Guilt', 'Focused'];

  const streak = profile.currentStreak;
  const best = profile.bestStreak;

  const urgesOvercome = recoveryLogs.filter(r => r.eventType === 'urge_overcome').length;
  const relapses = recoveryLogs.filter(r => r.eventType === 'relapse').length;

  // Last 30 days chart
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (29-i));
    const ds = d.toISOString().split('T')[0];
    const dayLogs = recoveryLogs.filter(r => r.createdAt.startsWith(ds));
    const urges = dayLogs.filter(r => r.eventType === 'urge_overcome').length;
    const relapse = dayLogs.some(r => r.eventType === 'relapse') ? 1 : 0;
    return { date: d.toLocaleDateString('en', { month: 'short', day: 'numeric' }), urges, relapse };
  });

  const handleRelapse = () => {
    logRelapse(relapseForm.trigger, relapseForm.notes, relapseForm.moodBefore, relapseForm.moodAfter);
    setShowRelapseForm(false);
    setRelapseForm({ trigger: '', notes: '', moodBefore: 'stressed', moodAfter: 'guilt' });
  };

  const handleUrge = () => {
    logUrgeOvercome(urgeForm.severity, urgeForm.trigger, urgeForm.moodBefore, urgeForm.notes);
    setShowUrgeForm(false);
    setUrgeForm({ severity: 3, trigger: 'boredom', moodBefore: 'stressed', notes: '' });
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title gradient-text">Recovery</h1>
          <p className="text-white/40 text-sm">Private & encrypted — your safe space</p>
        </div>
        <Shield size={28} className="text-green-400" style={{ filter: 'drop-shadow(0 0 8px #10b98180)' }} />
      </div>

      {/* Main streak card */}
      <motion.div
        className="relative overflow-hidden rounded-2xl p-8 text-center"
        style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(6,182,212,0.1))', border: '1px solid rgba(16,185,129,0.2)' }}
      >
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="text-7xl font-black text-white mb-1"
        >
          {streak}
        </motion.div>
        <p className="text-white/50 text-sm mb-4">days clean</p>
        <div className="flex items-center justify-center gap-1 mb-4">
          {Array.from({ length: Math.min(streak, 7) }).map((_, i) => (
            <Flame key={i} size={20} className="text-orange-400 flicker" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
        <div className="flex items-center justify-center gap-6 text-sm">
          <div><p className="text-2xl font-bold text-white">{best}</p><p className="text-white/30 text-xs">Best Streak</p></div>
          <div className="w-px h-10 bg-white/10" />
          <div><p className="text-2xl font-bold text-white">{urgesOvercome}</p><p className="text-white/30 text-xs">Urges Overcome</p></div>
          <div className="w-px h-10 bg-white/10" />
          <div><p className="text-2xl font-bold text-white">{relapses}</p><p className="text-white/30 text-xs">Relapses</p></div>
        </div>
      </motion.div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-3">
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          onClick={() => { setShowUrgeForm(true); setShowRelapseForm(false); }}
          className="p-4 rounded-xl border border-green-500/30 bg-green-500/10 hover:bg-green-500/20 transition-all text-left">
          <Shield size={20} className="text-green-400 mb-2" />
          <p className="text-sm font-bold text-green-300">I Overcame an Urge</p>
          <p className="text-xs text-white/30 mt-0.5">Log a victory +120 XP</p>
        </motion.button>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          onClick={() => { setShowRelapseForm(true); setShowUrgeForm(false); }}
          className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/15 transition-all text-left">
          <AlertTriangle size={20} className="text-red-400 mb-2" />
          <p className="text-sm font-bold text-red-300">I Had a Relapse</p>
          <p className="text-xs text-white/30 mt-0.5">Be honest with yourself</p>
        </motion.button>
      </div>

      {/* Urge overcome form */}
      <AnimatePresence>
        {showUrgeForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="glass p-5 space-y-3 border-green-500/20 overflow-hidden">
            <h3 className="text-sm font-semibold text-green-400">🛡️ Log Urge Overcome</h3>
            <div>
              <label className="text-xs text-white/40 mb-2 block">Urge severity (1-5)</label>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={() => setUrgeForm(f => ({...f,severity:n}))}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold border transition-all ${
                      urgeForm.severity===n ? 'border-green-500/50 bg-green-500/20 text-green-300' : 'border-white/8 bg-white/3 text-white/40'
                    }`}>{n}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-white/40 mb-2 block">What triggered it?</label>
              <div className="flex flex-wrap gap-2">
                {TRIGGERS.map(t => (
                  <button key={t} onClick={() => setUrgeForm(f => ({...f,trigger:t.toLowerCase()}))}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                      urgeForm.trigger===t.toLowerCase() ? 'border-green-500/40 bg-green-500/15 text-green-300' : 'border-white/8 bg-white/3 text-white/40'
                    }`}>{t}</button>
                ))}
              </div>
            </div>
            <textarea className="input-field resize-none" rows={2} placeholder="What helped you overcome it? (optional)"
              value={urgeForm.notes} onChange={e => setUrgeForm(f => ({...f,notes:e.target.value}))} />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowUrgeForm(false)} className="btn-ghost text-sm">Cancel</button>
              <button onClick={handleUrge} className="btn-primary text-sm">Log Victory 🏆</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Relapse form */}
      <AnimatePresence>
        {showRelapseForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="glass p-5 space-y-3 border-red-500/20 overflow-hidden">
            <h3 className="text-sm font-semibold text-red-400">💔 Log Relapse (Private)</h3>
            <p className="text-xs text-white/40">This is a judgment-free zone. Honesty is the first step to healing.</p>
            <div>
              <label className="text-xs text-white/40 mb-2 block">What triggered it?</label>
              <div className="flex flex-wrap gap-2">
                {TRIGGERS.map(t => (
                  <button key={t} onClick={() => setRelapseForm(f => ({...f,trigger:t}))}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                      relapseForm.trigger===t ? 'border-red-500/40 bg-red-500/15 text-red-300' : 'border-white/8 bg-white/3 text-white/40'
                    }`}>{t}</button>
                ))}
              </div>
            </div>
            <textarea className="input-field resize-none" rows={3} placeholder="Reflection notes (what can you do differently next time?)"
              value={relapseForm.notes} onChange={e => setRelapseForm(f => ({...f,notes:e.target.value}))} />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowRelapseForm(false)} className="btn-ghost text-sm">Cancel</button>
              <button onClick={handleRelapse} className="text-sm px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 hover:bg-red-500/30 transition-all">
                Reset Streak & Log
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chart */}
      <div className="glass p-5">
        <h3 className="text-sm font-semibold text-white/70 mb-4">30-Day Recovery Journey</h3>
        <ResponsiveContainer width="100%" height={120}>
          <AreaChart data={last30}>
            <defs>
              <linearGradient id="urgeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 9 }} axisLine={false} tickLine={false} interval={6} />
            <Tooltip contentStyle={{ background: '#0d0d1a', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 8, fontSize: 11 }} />
            <Area type="monotone" dataKey="urges" name="Urges Overcome" stroke="#10b981" fill="url(#urgeGrad)" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Recent log */}
      <div className="glass p-5">
        <h3 className="text-sm font-semibold text-white/70 mb-3">Recent Log</h3>
        <div className="space-y-2">
          {recoveryLogs.slice(0, 5).map(log => (
            <div key={log.id} className="flex items-start gap-3 p-2 rounded-lg">
              {log.eventType === 'urge_overcome'
                ? <Shield size={14} className="text-green-400 mt-0.5 flex-shrink-0" />
                : <AlertTriangle size={14} className="text-red-400 mt-0.5 flex-shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white/70">
                  {log.eventType === 'urge_overcome' ? '🏆 Urge Overcome' : '💔 Relapse'}
                  {log.severity && ` (Severity: ${log.severity}/5)`}
                </p>
                {log.triggerFactor && <p className="text-[10px] text-white/30">Trigger: {log.triggerFactor}</p>}
                {log.notes && <p className="text-[10px] text-white/30 mt-0.5 truncate">{log.notes}</p>}
              </div>
              <span className="text-[10px] text-white/20 flex-shrink-0">{new Date(log.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
          {recoveryLogs.length === 0 && <p className="text-white/30 text-sm text-center py-4">No logs yet. Start tracking your journey.</p>}
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { Heart, Droplets, Footprints, Moon, Plus } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export function Health() {
  const { healthLogs, logHealth } = useLifeStore();
  const [showForm, setShowForm] = useState(false);

  const formatLocal = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = formatLocal(new Date());
  const todayLog = healthLogs.find(h => h.loggedDate === today);
  const [form, setForm] = useState({
    waterIntakeMl: todayLog?.waterIntakeMl ?? 0,
    stepsCount: todayLog?.stepsCount ?? 0,
    sleepDurationHours: todayLog?.sleepDurationHours ?? 7,
    sleepQuality: todayLog?.sleepQuality ?? 7,
    weightKg: todayLog?.weightKg ?? '',
    caloriesConsumed: todayLog?.caloriesConsumed ?? '',
  });

  const handleSave = () => {
    logHealth(today, {
      waterIntakeMl: Number(form.waterIntakeMl),
      stepsCount: Number(form.stepsCount),
      sleepDurationHours: Number(form.sleepDurationHours),
      sleepQuality: Number(form.sleepQuality),
      weightKg: form.weightKg ? Number(form.weightKg) : undefined,
      caloriesConsumed: form.caloriesConsumed ? Number(form.caloriesConsumed) : undefined,
    });
    setShowForm(false);
  };

  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13-i));
    const ds = formatLocal(d);
    const log = healthLogs.find(h => h.loggedDate === ds);
    return {
      date: d.toLocaleDateString('en', { weekday: 'short' }),
      Sleep: log?.sleepDurationHours ?? 0,
      Water: log?.waterIntakeMl ? Math.round((log.waterIntakeMl/1000)*10)/10 : 0,
      Steps: log?.stepsCount ? Math.round(log.stepsCount/1000*10)/10 : 0,
    };
  });

  const waterPct = Math.min(100, ((todayLog?.waterIntakeMl ?? 0) / 3000) * 100);
  const stepsPct = Math.min(100, ((todayLog?.stepsCount ?? 0) / 10000) * 100);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title gradient-text">Health</h1>
          <p className="text-white/40 text-sm">Body, sleep, and vitals tracking</p>
        </div>
        <motion.button whileHover={{ scale: 1.04 }} onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={15} /> Log Today
        </motion.button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Water', value: `${(todayLog?.waterIntakeMl??0)/1000}L`, icon: Droplets, color: '#06b6d4', pct: waterPct },
          { label: 'Steps', value: (todayLog?.stepsCount??0).toLocaleString(), icon: Footprints, color: '#10b981', pct: stepsPct },
          { label: 'Sleep', value: `${todayLog?.sleepDurationHours??'—'}h`, icon: Moon, color: '#8b5cf6', pct: ((todayLog?.sleepDurationHours??0)/9)*100 },
          { label: 'Quality', value: `${todayLog?.sleepQuality??'—'}/10`, icon: Heart, color: '#ec4899', pct: ((todayLog?.sleepQuality??0)/10)*100 },
        ].map(({ label, value, icon: Icon, color, pct }) => (
          <motion.div key={label} whileHover={{ y: -3 }} className="stat-card">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-white/40">{label}</p>
              <Icon size={14} style={{ color }} />
            </div>
            <p className="text-xl font-bold text-white mb-2">{value}</p>
            <div className="progress-bar">
              <motion.div className="progress-fill" style={{ background: color }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Log form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="glass p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white/70">Log Today's Health</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-white/40 mb-2 block">Water Intake (ml)</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, waterIntakeMl: Math.max(0, Number(f.waterIntakeMl) - 250) }))}
                  className="px-3 py-2 rounded-lg bg-white/5 border border-white/8 text-white/60 hover:text-white"
                >
                  -
                </button>
                <input
                  className="input-field text-center"
                  type="number"
                  value={form.waterIntakeMl}
                  onChange={e => setForm(f => ({ ...f, waterIntakeMl: Number(e.target.value) || 0 }))}
                />
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, waterIntakeMl: Number(f.waterIntakeMl) + 250 }))}
                  className="px-3 py-2 rounded-lg bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/30"
                >
                  +
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs text-white/40 mb-2 block">Steps</label>
              <input className="input-field" type="number" value={form.stepsCount} onChange={e=>setForm(f=>({...f,stepsCount:e.target.value as any}))} placeholder="e.g. 8000"/>
            </div>
            <div>
              <label className="text-xs text-white/40 mb-2 block">Sleep Hours</label>
              <input className="input-field" type="number" step="0.5" value={form.sleepDurationHours} onChange={e=>setForm(f=>({...f,sleepDurationHours:e.target.value as any}))}/>
            </div>
            <div>
              <label className="text-xs text-white/40 mb-2 block">Sleep Quality (1-10)</label>
              <input className="input-field" type="number" min="1" max="10" value={form.sleepQuality} onChange={e=>setForm(f=>({...f,sleepQuality:e.target.value as any}))}/>
            </div>
            <div>
              <label className="text-xs text-white/40 mb-2 block">Weight (kg) — optional</label>
              <input className="input-field" type="number" step="0.1" value={form.weightKg as any} onChange={e=>setForm(f=>({...f,weightKg:e.target.value as any}))} placeholder="e.g. 72.5"/>
            </div>
            <div>
              <label className="text-xs text-white/40 mb-2 block">Calories — optional</label>
              <input className="input-field" type="number" value={form.caloriesConsumed as any} onChange={e=>setForm(f=>({...f,caloriesConsumed:e.target.value as any}))} placeholder="e.g. 2000"/>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={()=>setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
            <button onClick={handleSave} className="btn-primary text-sm">Save Health Log</button>
          </div>
        </motion.div>
      )}

      {/* Charts */}
      <div className="glass p-5">
        <h3 className="text-sm font-semibold text-white/70 mb-4">14-Day Sleep Trend</h3>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={last14}>
            <CartesianGrid stroke="rgba(255,255,255,0.03)" />
            <XAxis dataKey="date" tick={{fill:'rgba(255,255,255,0.3)',fontSize:10}} axisLine={false} tickLine={false}/>
            <YAxis hide />
            <Tooltip contentStyle={{background:'#0d0d1a',border:'1px solid rgba(139,92,246,0.3)',borderRadius:8,fontSize:11}}/>
            <Line type="monotone" dataKey="Sleep" stroke="#8b5cf6" strokeWidth={2} dot={{ fill:'#8b5cf6',r:3 }} />
            <Line type="monotone" dataKey="Water" stroke="#06b6d4" strokeWidth={2} dot={{ fill:'#06b6d4',r:3 }} />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-2 text-xs text-white/40">
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-purple-500 inline-block"/>Sleep (hrs)</span>
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-cyan-500 inline-block"/>Water (L)</span>
        </div>
      </div>

      {/* Recent health logs */}
      <div className="glass p-5">
        <h3 className="text-sm font-semibold text-white/70 mb-3">Recent Logs</h3>
        <div className="space-y-2">
          {healthLogs.slice(0,7).map(log => (
            <div key={log.loggedDate} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/3">
              <span className="text-xs text-white/30 w-20 flex-shrink-0">{log.loggedDate}</span>
              <div className="flex gap-4 flex-1">
                {log.sleepDurationHours && <span className="text-xs text-purple-400">😴 {log.sleepDurationHours}h</span>}
                {log.waterIntakeMl ? <span className="text-xs text-cyan-400">💧 {log.waterIntakeMl/1000}L</span> : null}
                {log.stepsCount ? <span className="text-xs text-green-400">👟 {log.stepsCount.toLocaleString()}</span> : null}
                {log.weightKg && <span className="text-xs text-pink-400">⚖️ {log.weightKg}kg</span>}
              </div>
              {log.sleepQuality && (
                <span className={`badge ${log.sleepQuality>=8?'badge-green':log.sleepQuality>=5?'badge-yellow':'badge-red'}`}>
                  Quality: {log.sleepQuality}/10
                </span>
              )}
            </div>
          ))}
          {healthLogs.length===0 && <p className="text-white/30 text-sm text-center py-6">No health logs yet.</p>}
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { Monitor, Plus, Clock, TrendingDown, AlertOctagon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const APPS = ['YouTube', 'Instagram', 'Twitter/X', 'TikTok', 'WhatsApp', 'Netflix', 'Reddit', 'Facebook', 'Discord', 'Browser', 'Games'];
const CATEGORIES: Record<string, 'productive'|'utility'|'distraction'|'social'> = {
  YouTube: 'distraction', Instagram: 'social', 'Twitter/X': 'social', TikTok: 'distraction',
  WhatsApp: 'utility', Netflix: 'distraction', Reddit: 'distraction', Facebook: 'social',
  Discord: 'social', Browser: 'productive', Games: 'distraction',
};
const CAT_COLORS = { productive: '#10b981', utility: '#3b82f6', social: '#f59e0b', distraction: '#ef4444' };

export function Screentime() {
  const screentimeLogs = useLifeStore(s => s.screentimeLogs);
  const [showForm, setShowForm] = useState(false);
  const [app, setApp] = useState('YouTube');
  const [mins, setMins] = useState('');
  const [customApp, setCustomApp] = useState('');

  const formatLocal = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = formatLocal(new Date());
  const todayLogs = screentimeLogs.filter(l => l.loggedDate === today);
  const todayTotal = todayLogs.reduce((s, l) => s + l.durationMinutes, 0);
  const distractionMins = todayLogs.filter(l => l.category === 'distraction' || l.category === 'social').reduce((s, l) => s + l.durationMinutes, 0);

  // App usage chart - all time
  const appMap: Record<string, number> = {};
  for (const l of screentimeLogs) {
    appMap[l.appName] = (appMap[l.appName] || 0) + l.durationMinutes;
  }
  const appUsage = Object.entries(appMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, m]) => ({ name, mins: m, category: CATEGORIES[name] || 'utility' }));

  const handleAdd = () => {
    const appName = customApp.trim() || app;
    if (!appName || !mins) return;
    // Use store's set directly via a Zustand action
    useLifeStore.setState(state => ({
      screentimeLogs: [
        ...state.screentimeLogs,
        {
          id: `st-${Date.now()}`,
          loggedDate: today,
          appName,
          durationMinutes: parseInt(mins),
          category: CATEGORIES[appName] || 'utility',
        }
      ]
    }));
    setMins(''); setCustomApp(''); setShowForm(false);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title gradient-text">Screen Time</h1>
          <p className="text-white/40 text-sm">Know your digital habits</p>
        </div>
        <motion.button whileHover={{ scale: 1.04 }} onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={15} /> Log Usage
        </motion.button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="stat-card text-center">
          <Clock size={20} className="text-blue-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">{Math.floor(todayTotal/60)}h {todayTotal%60}m</p>
          <p className="text-xs text-white/30">Today's total</p>
        </div>
        <div className="stat-card text-center">
          <AlertOctagon size={20} className="text-red-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">{Math.floor(distractionMins/60)}h {distractionMins%60}m</p>
          <p className="text-xs text-white/30">Distraction time</p>
        </div>
        <div className="stat-card text-center">
          <TrendingDown size={20} className="text-green-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">
            {todayTotal > 0 ? Math.round((1 - distractionMins/todayTotal)*100) : 100}%
          </p>
          <p className="text-xs text-white/30">Focus score</p>
        </div>
      </div>

      {/* Add form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="glass p-5 space-y-3">
          <div className="flex flex-wrap gap-2">
            {APPS.map(a => (
              <button key={a} onClick={() => { setApp(a); setCustomApp(''); }}
                className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                  app===a && !customApp ? 'border-purple-500/50 bg-purple-500/20 text-purple-300' : 'border-white/8 bg-white/3 text-white/40'
                }`}>{a}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input className="input-field" placeholder="Custom app name (optional)" value={customApp} onChange={e=>setCustomApp(e.target.value)} />
            <input className="input-field" type="number" placeholder="Minutes used..." value={mins} onChange={e=>setMins(e.target.value)} />
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={()=>setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
            <button onClick={handleAdd} className="btn-primary text-sm">Log Usage</button>
          </div>
        </motion.div>
      )}

      {/* Bar chart */}
      {appUsage.length > 0 && (
        <div className="glass p-5">
          <h3 className="text-sm font-semibold text-white/70 mb-4">Top Apps (All Time)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={appUsage} layout="vertical" margin={{ left: 0 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" tick={{fill:'rgba(255,255,255,0.5)',fontSize:11}} width={85} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{background:'#0d0d1a',border:'1px solid rgba(139,92,246,0.3)',borderRadius:8,fontSize:11}}
                formatter={(v:any)=>[`${v} min`, 'Usage']}/>
              <Bar dataKey="mins" radius={[0,4,4,0]}>
                {appUsage.map((entry, i) => (
                  <Cell key={i} fill={CAT_COLORS[entry.category || 'utility']} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 mt-2">
            {Object.entries(CAT_COLORS).map(([cat, col]) => (
              <span key={cat} className="flex items-center gap-1 text-[10px] text-white/40 capitalize">
                <span className="w-2 h-2 rounded-full" style={{background:col}}/>{cat}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Today's logs */}
      <div className="glass p-5">
        <h3 className="text-sm font-semibold text-white/70 mb-3">Today's Usage</h3>
        <div className="space-y-2">
          {todayLogs.map(log => (
            <div key={log.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/3 transition-all">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{background:`${CAT_COLORS[log.category]}20`}}>
                <Monitor size={14} style={{color:CAT_COLORS[log.category]}} />
              </div>
              <div className="flex-1">
                <p className="text-sm text-white/80">{log.appName}</p>
                <p className="text-[10px] text-white/30 capitalize">{log.category}</p>
              </div>
              <p className="text-sm font-semibold text-white/60">{log.durationMinutes}m</p>
              <div className="w-16 h-1.5 rounded-full bg-white/5">
                <div className="h-full rounded-full transition-all"
                  style={{
                    background:CAT_COLORS[log.category],
                    width:`${Math.min(100,(log.durationMinutes/120)*100)}%`
                  }}/>
              </div>
            </div>
          ))}
          {todayLogs.length===0 && (
            <p className="text-white/30 text-sm text-center py-6">No screen time logged today.</p>
          )}
        </div>
      </div>
    </div>
  );
}

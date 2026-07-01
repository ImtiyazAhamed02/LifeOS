import { motion } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import {
  Flame, Star, Shield, Zap, Moon, Target, TrendingUp, Brain,
  CheckCircle2, Circle, ChevronRight, AlertTriangle
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';

interface DashboardProps {
  setTab: (tab: string) => void;
  triggerEmergency: () => void;
}

function ScoreRing({ score, color, size = 80 }: { score: number; color: string; size?: number }) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;
  return (
    <svg width={size} height={size} className="rotate-[-90deg]">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={6} />
      <motion.circle
        cx={size/2} cy={size/2} r={r} fill="none"
        stroke={color} strokeWidth={6} strokeLinecap="round"
        strokeDasharray={circ} initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ - fill }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        style={{ filter: `drop-shadow(0 0 6px ${color}80)` }}
      />
    </svg>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="glass-dark px-3 py-2 text-xs">
        <p className="text-white/50 mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }} className="font-semibold">{p.name}: {p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

export function Dashboard({ setTab, triggerEmergency }: DashboardProps) {
  const { profile, habits, habitLogs, prayerLogs, tasks, goals, recoveryLogs, healthLogs } = useLifeStore();

  const today = new Date().toISOString().split('T')[0];

  // Compute today's stats
  const todayHabitsDone = habitLogs.filter(l => l.loggedDate === today && l.completed).length;
  const todayHabitsTotal = habits.length;
  const todayPrayer = prayerLogs.find(p => p.loggedDate === today);
  const prayersDone = todayPrayer
    ? ['fajr','dhuhr','asr','maghrib','isha'].filter(k => (todayPrayer as any)[k]?.startsWith('completed')).length
    : 0;

  const todayTasks = tasks.filter(t => t.dueDate === today || (!t.dueDate && t.status !== 'completed'));
  const completedTasks = todayTasks.filter(t => t.status === 'completed').length;
  const inProgressGoals = goals.filter(g => g.status === 'in_progress');

  // Build last 14 days chart data
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    const ds = d.toISOString().split('T')[0];
    const hLogs = habitLogs.filter(l => l.loggedDate === ds && l.completed).length;
    const pLog = prayerLogs.find(l => l.loggedDate === ds);
    const prayers = pLog ? ['fajr','dhuhr','asr','maghrib','isha'].filter(k => (pLog as any)[k]?.startsWith('completed')).length : 0;
    return {
      date: d.toLocaleDateString('en', { weekday: 'short' }),
      Habits: hLogs,
      Prayers: prayers,
    };
  });

  // Radar data
  const radarData = [
    { metric: 'Prayers', value: Math.round((prayersDone / 5) * 100) },
    { metric: 'Habits', value: todayHabitsTotal > 0 ? Math.round((todayHabitsDone / todayHabitsTotal) * 100) : 0 },
    { metric: 'Tasks', value: todayTasks.length > 0 ? Math.round((completedTasks / todayTasks.length) * 100) : 60 },
    { metric: 'Recovery', value: Math.min(100, profile.currentStreak * 3) },
    { metric: 'Focus', value: profile.focusScore },
    { metric: 'Health', value: healthLogs.length > 0 ? 70 : 40 },
  ];

  const modules = [
    { id: 'goals', icon: Target, label: 'Goals', val: `${inProgressGoals.length} active`, color: '#3b82f6' },
    { id: 'habits', icon: Zap, label: 'Habits', val: `${todayHabitsDone}/${todayHabitsTotal}`, color: '#f59e0b' },
    { id: 'prayers', icon: Moon, label: 'Prayers', val: `${prayersDone}/5 today`, color: '#a78bfa' },
    { id: 'recovery', icon: Shield, label: 'Recovery', val: `${profile.currentStreak}d clean`, color: '#10b981' },
    { id: 'finance', icon: TrendingUp, label: 'Finance', val: 'Track money', color: '#22c55e' },
    { id: 'coach', icon: Brain, label: 'AI Coach', val: 'Get insights', color: '#06b6d4' },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Hero banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl p-6"
        style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(6,182,212,0.1))', border: '1px solid rgba(139,92,246,0.2)' }}
      >
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">
              Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {profile.fullName.split(' ')[0] || 'Warrior'} 👋
            </h1>
            <p className="text-white/50 text-sm">Today is your chance to be better than yesterday.</p>
            <div className="flex items-center gap-3 mt-3">
              <span className="badge badge-purple"><Flame size={10} /> {profile.currentStreak} day streak</span>
              <span className="badge badge-cyan"><Star size={10} /> Level {profile.level}</span>
              {profile.currentStreak >= 7 && <span className="badge badge-green">🔥 On fire!</span>}
            </div>
          </div>
          <div className="relative">
            <ScoreRing score={profile.lifeScore} color="#8b5cf6" size={90} />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-xl font-bold text-white">{profile.lifeScore}</p>
                <p className="text-[9px] text-white/40">LIFE</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick stats row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Today's Habits", value: `${todayHabitsDone}/${todayHabitsTotal}`, sub: 'completed', color: '#f59e0b', icon: Zap },
          { label: 'Prayers Today', value: `${prayersDone}/5`, sub: 'salah done', color: '#a78bfa', icon: Moon },
          { label: 'Tasks Done', value: `${completedTasks}/${todayTasks.length}`, sub: 'daily tasks', color: '#06b6d4', icon: CheckCircle2 },
          { label: 'Clean Streak', value: `${profile.currentStreak}d`, sub: 'recovery', color: '#10b981', icon: Shield },
        ].map(({ label, value, sub, color, icon: Icon }) => (
          <motion.div
            key={label}
            whileHover={{ y: -3, scale: 1.02 }}
            className="stat-card cursor-default"
          >
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs text-white/40">{label}</p>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
                <Icon size={13} style={{ color }} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-xs text-white/30 mt-0.5">{sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-5 gap-4">
        {/* Area chart */}
        <div className="col-span-3 glass p-5">
          <h3 className="text-sm font-semibold text-white/70 mb-4">14-Day Performance</h3>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={last14}>
              <defs>
                <linearGradient id="habitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="prayerGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Habits" stroke="#8b5cf6" fill="url(#habitGrad)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="Prayers" stroke="#06b6d4" fill="url(#prayerGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Radar chart */}
        <div className="col-span-2 glass p-5">
          <h3 className="text-sm font-semibold text-white/70 mb-2">Life Balance</h3>
          <ResponsiveContainer width="100%" height={160}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 9 }} />
              <PolarRadiusAxis domain={[0,100]} tick={false} axisLine={false} />
              <Radar dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} strokeWidth={1.5} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Module shortcuts */}
      <div>
        <h2 className="section-title text-base mb-3">Quick Access</h2>
        <div className="grid grid-cols-3 gap-3">
          {modules.map(({ id, icon: Icon, label, val, color }) => (
            <motion.button
              key={id}
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setTab(id)}
              className="glass p-4 text-left glass-hover w-full"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}20` }}>
                <Icon size={18} style={{ color }} />
              </div>
              <p className="text-sm font-semibold text-white">{label}</p>
              <p className="text-xs text-white/40 mt-0.5">{val}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Today's tasks preview */}
      <div className="glass p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white/80">Today's Priority Tasks</h3>
          <button onClick={() => setTab('tasks')} className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
            See all <ChevronRight size={12} />
          </button>
        </div>
        <div className="space-y-2">
          {tasks.slice(0, 4).map(task => (
            <div key={task.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/3 transition-all">
              {task.status === 'completed'
                ? <CheckCircle2 size={16} className="text-green-400 flex-shrink-0" />
                : <Circle size={16} className="text-white/20 flex-shrink-0" />}
              <span className={`text-sm flex-1 ${task.status === 'completed' ? 'text-white/30 line-through' : 'text-white/70'}`}>{task.title}</span>
              <span className={`badge ${task.priority === 'urgent' ? 'badge-red' : task.priority === 'high' ? 'badge-yellow' : 'badge-blue'}`}>
                {task.priority}
              </span>
            </div>
          ))}
          {tasks.length === 0 && (
            <p className="text-white/30 text-sm text-center py-4">No tasks yet. Add some from the Tasks module!</p>
          )}
        </div>
      </div>

      {/* Emergency SOS card */}
      <motion.div
        whileHover={{ scale: 1.01 }}
        className="relative overflow-hidden rounded-xl p-4 cursor-pointer border border-red-500/20 bg-red-500/5"
        onClick={triggerEmergency}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={22} className="text-red-400" />
          </div>
          <div>
            <p className="font-bold text-red-300">🚨 Emergency SOS — Feeling an urge?</p>
            <p className="text-xs text-white/40 mt-0.5">Tap to activate breathing guide, push-up challenge, and AI support</p>
          </div>
          <ChevronRight size={18} className="text-red-400/50 ml-auto" />
        </div>
      </motion.div>
    </div>
  );
}

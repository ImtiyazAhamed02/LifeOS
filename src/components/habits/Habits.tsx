import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { Zap, Plus, Flame, Trash2, CheckCircle2, Circle } from 'lucide-react';

export function Habits() {
  const { habits, habitLogs, addHabit, toggleHabit, deleteHabit } = useLifeStore();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [freq, setFreq] = useState<'daily'|'weekly'|'monthly'>('daily');

  const formatLocal = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = formatLocal(new Date());

  // Build heatmap data - last 60 days for a habit
  const getLast60Days = (habitId: string) => {
    return Array.from({ length: 60 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (59 - i));
      const ds = formatLocal(d);
      return habitLogs.some(l => l.habitId === habitId && l.loggedDate === ds && l.completed);
    });
  };

  const isCheckedToday = (habitId: string) => habitLogs.some(l => l.habitId === habitId && l.loggedDate === today && l.completed);

  const handleAdd = () => {
    if (!title.trim()) return;
    addHabit(title.trim(), freq);
    setTitle(''); setFreq('daily'); setShowForm(false);
  };

  const totalToday = habits.filter(h => h.frequency === 'daily').length;
  const doneToday = habits.filter(h => h.frequency === 'daily' && isCheckedToday(h.id)).length;
  const completionPct = totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title gradient-text">Habits</h1>
          <p className="text-white/40 text-sm">{doneToday}/{totalToday} done today · {completionPct}% completion</p>
        </div>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
          onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={15} /> New Habit
        </motion.button>
      </div>

      {/* Daily completion ring */}
      <div className="glass p-5 flex items-center gap-6">
        <div className="relative w-20 h-20 flex-shrink-0">
          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="7"/>
            <motion.circle cx="40" cy="40" r="32" fill="none" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round"
              strokeDasharray={201} initial={{ strokeDashoffset: 201 }}
              animate={{ strokeDashoffset: 201 - (completionPct/100)*201 }}
              transition={{ duration: 1, ease: 'easeOut' }}
              style={{ filter: 'drop-shadow(0 0 6px #f59e0b80)' }} />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold text-white">{completionPct}%</span>
          </div>
        </div>
        <div>
          <p className="text-lg font-bold text-white">{doneToday} of {totalToday} habits done</p>
          <p className="text-white/40 text-sm">Keep going! Every habit counts.</p>
          <div className="flex gap-2 mt-2">
            <span className="badge badge-yellow"><Flame size={9} /> Best streak: {Math.max(0,...habits.map(h=>h.bestStreak))}d</span>
          </div>
        </div>
      </div>

      {/* Add form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="glass p-5 space-y-3 overflow-hidden">
            <input className="input-field" placeholder="Habit name..." value={title} onChange={e => setTitle(e.target.value)} autoFocus />
            <div className="flex gap-2">
              {(['daily','weekly','monthly'] as const).map(f => (
                <button key={f} onClick={() => setFreq(f)}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all capitalize ${
                    freq === f ? 'border-amber-500/50 bg-amber-500/15 text-amber-300' : 'border-white/8 bg-white/3 text-white/50'
                  }`}>{f}</button>
              ))}
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
              <button onClick={handleAdd} className="btn-primary text-sm">Add Habit</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Habits list with heatmap */}
      <div className="space-y-3">
        {habits.map(habit => {
          const days = getLast60Days(habit.id);
          const checked = isCheckedToday(habit.id);
          return (
            <motion.div key={habit.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="glass p-5">
              <div className="flex items-center gap-3 mb-4">
                <button onClick={() => toggleHabit(habit.id, today)}
                  className="flex-shrink-0 transition-all">
                  {checked
                    ? <CheckCircle2 size={22} className="text-amber-400" style={{ filter: 'drop-shadow(0 0 6px #f59e0b80)' }} />
                    : <Circle size={22} className="text-white/25 hover:text-amber-400 transition-all" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold ${checked ? 'text-white' : 'text-white/70'}`}>{habit.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="badge badge-yellow text-[10px] capitalize">{habit.frequency}</span>
                    {habit.streak > 0 && (
                      <span className="flex items-center gap-1 text-[10px] text-orange-400">
                        <Flame size={9} /> {habit.streak}d streak
                      </span>
                    )}
                  </div>
                </div>
                <button onClick={() => deleteHabit(habit.id)} className="p-1.5 rounded-lg text-white/10 hover:text-red-400 hover:bg-red-500/10 transition-all">
                  <Trash2 size={13} />
                </button>
              </div>

              {/* 60-day heatmap */}
              <div className="flex flex-wrap gap-1">
                {days.map((done, i) => (
                  <div key={i} className="heatmap-cell"
                    style={{
                      background: done
                        ? i === 59 ? '#f59e0b' : '#f59e0b70'
                        : 'rgba(255,255,255,0.04)',
                      boxShadow: done ? '0 0 4px #f59e0b40' : 'none',
                    }}
                    title={`Day ${i+1}`}
                  />
                ))}
              </div>
            </motion.div>
          );
        })}
        {habits.length === 0 && (
          <div className="glass p-12 text-center">
            <Zap size={40} className="text-white/10 mx-auto mb-3" />
            <p className="text-white/30 text-sm">No habits yet. Build your first habit!</p>
          </div>
        )}
      </div>
    </div>
  );
}

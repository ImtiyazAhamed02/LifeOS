import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { Target, Plus, ChevronDown, ChevronUp, Check, Trash2, Calendar, TrendingUp } from 'lucide-react';

export function Goals() {
  const { goals, addGoal, toggleMilestone, deleteGoal, updateGoal } = useLifeStore();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', targetDate: '', status: 'in_progress' as const });
  const [milestoneInputs, setMilestoneInputs] = useState<string[]>(['', '']);

  const handleAdd = () => {
    if (!form.title.trim()) return;
    const milestones = milestoneInputs
      .filter(m => m.trim())
      .map((title, i) => ({
        id: `m-new-${Date.now()}-${i}`,
        goalId: '',
        title: title.trim(),
        isCompleted: false,
      }));
    addGoal({ ...form, milestones });
    setForm({ title: '', description: '', targetDate: '', status: 'in_progress' });
    setMilestoneInputs(['', '']);
    setShowForm(false);
  };

  const statusColor: Record<string, string> = {
    in_progress: '#3b82f6', completed: '#10b981', archived: '#6b7280'
  };
  const statusLabel: Record<string, string> = {
    in_progress: 'In Progress', completed: 'Completed', archived: 'Archived'
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title gradient-text">Goals</h1>
          <p className="text-white/40 text-sm">{goals.filter(g=>g.status==='in_progress').length} active goals</p>
        </div>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
          onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={15} /> New Goal
        </motion.button>
      </div>

      {/* Add goal form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="glass p-5 space-y-3 overflow-hidden">
            <h3 className="text-sm font-semibold text-white/70">Create New Goal</h3>
            <input className="input-field" placeholder="Goal title..." value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            <textarea className="input-field resize-none" rows={2} placeholder="Description (optional)..." value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            <div className="grid grid-cols-2 gap-3">
              <input className="input-field" type="date" value={form.targetDate} onChange={e => setForm(f => ({ ...f, targetDate: e.target.value }))} />
              <select className="input-field" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="space-y-2">
              <p className="text-xs text-white/40">Milestones</p>
              {milestoneInputs.map((m, i) => (
                <input key={i} className="input-field" placeholder={`Milestone ${i + 1}...`}
                  value={m} onChange={e => { const n = [...milestoneInputs]; n[i] = e.target.value; setMilestoneInputs(n); }} />
              ))}
              <button onClick={() => setMilestoneInputs([...milestoneInputs, ''])}
                className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
                <Plus size={11} /> Add milestone
              </button>
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
              <button onClick={handleAdd} className="btn-primary text-sm">Create Goal</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Goals list */}
      <div className="space-y-3">
        {goals.map(goal => (
          <motion.div key={goal.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass overflow-hidden">
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="badge" style={{ background: `${statusColor[goal.status]}20`, color: statusColor[goal.status], border: `1px solid ${statusColor[goal.status]}40` }}>
                      {statusLabel[goal.status]}
                    </span>
                    {goal.targetDate && (
                      <span className="text-xs text-white/30 flex items-center gap-1"><Calendar size={10} />{goal.targetDate}</span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-white">{goal.title}</h3>
                  {goal.description && <p className="text-xs text-white/40 mt-1">{goal.description}</p>}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="text-right">
                    <p className="text-lg font-bold text-white">{goal.progress}%</p>
                    <p className="text-[10px] text-white/30">progress</p>
                  </div>
                  <button onClick={() => deleteGoal(goal.id)} className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all">
                    <Trash2 size={14} />
                  </button>
                  <button onClick={() => setExpanded(expanded === goal.id ? null : goal.id)}
                    className="p-1.5 rounded-lg text-white/30 hover:text-white hover:bg-white/5 transition-all">
                    {expanded === goal.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-3 progress-bar">
                <motion.div className="progress-fill" animate={{ width: `${goal.progress}%` }} transition={{ duration: 0.8 }} />
              </div>
            </div>

            {/* Milestones */}
            <AnimatePresence>
              {expanded === goal.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  className="border-t border-white/5 px-5 pb-4 overflow-hidden">
                  <p className="text-xs text-white/40 mt-3 mb-2 flex items-center gap-1"><TrendingUp size={10} /> Milestones ({goal.milestones.filter(m=>m.isCompleted).length}/{goal.milestones.length})</p>
                  <div className="space-y-2">
                    {goal.milestones.map(m => (
                      <motion.div key={m.id} whileHover={{ x: 3 }}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/3 cursor-pointer transition-all"
                        onClick={() => toggleMilestone(goal.id, m.id)}>
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 border transition-all ${
                          m.isCompleted ? 'bg-green-500 border-green-500' : 'border-white/20'
                        }`}>
                          {m.isCompleted && <Check size={11} className="text-white" />}
                        </div>
                        <span className={`text-sm flex-1 ${m.isCompleted ? 'line-through text-white/30' : 'text-white/70'}`}>{m.title}</span>
                        {m.completedAt && <span className="text-[10px] text-white/20">{m.completedAt}</span>}
                      </motion.div>
                    ))}
                    {goal.milestones.length === 0 && <p className="text-xs text-white/30 py-2">No milestones added.</p>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
        {goals.length === 0 && (
          <div className="glass p-12 text-center">
            <Target size={40} className="text-white/10 mx-auto mb-3" />
            <p className="text-white/30">No goals yet. Add your first goal above!</p>
          </div>
        )}
      </div>
    </div>
  );
}

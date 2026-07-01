import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, CheckCircle2, Circle, Trash2, ChevronDown } from 'lucide-react';
import type { Task } from '../../types';
import { WeeklyRing } from './WeeklyRing';

interface DayColumnProps {
  dayLabel: string;       // e.g. "Mon"
  dateLabel: string;      // e.g. "Jun 5"
  dateStr: string;        // YYYY-MM-DD
  isToday: boolean;
  isSelected: boolean;
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAdd: (title: string, priority: Task['priority'], category: string) => void;
  onSelect: () => void;
}

const PRIORITY_DOT: Record<string, string> = {
  low: 'bg-gray-400',
  medium: 'bg-blue-400',
  high: 'bg-amber-400',
  urgent: 'bg-red-500',
};

const CATEGORIES = ['General', 'Work', 'Health', 'Learning', 'Spirituality', 'Finance'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;

export function DayColumn({
  dayLabel, dateLabel, dateStr, isToday, isSelected, tasks, onToggle, onDelete, onAdd, onSelect,
}: DayColumnProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [category, setCategory] = useState('General');
  const [showMore, setShowMore] = useState(false);

  const done = tasks.filter(t => t.status === 'completed').length;
  const total = tasks.length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  const visibleTasks = showMore ? tasks : tasks.slice(0, 4);

  const handleAdd = () => {
    if (!title.trim()) return;
    onAdd(title.trim(), priority, category);
    setTitle('');
    setPriority('medium');
    setCategory('General');
    setShowForm(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onSelect}
      className={`flex flex-col rounded-2xl border min-w-[150px] flex-1 overflow-hidden transition-all cursor-pointer ${
        isSelected
          ? 'border-violet-500 bg-violet-500/10 shadow-lg shadow-violet-500/15'
          : isToday
          ? 'border-purple-500/40 bg-purple-500/5 shadow-lg shadow-purple-500/10'
          : 'border-white/8 bg-white/2 hover:border-white/12 hover:bg-white/4'
      }`}
    >
      {/* Day header */}
      <div className={`px-3 py-3 text-center border-b transition-colors ${
        isSelected 
          ? 'border-violet-500/20 bg-violet-500/25' 
          : isToday 
          ? 'border-purple-500/20 bg-purple-500/10' 
          : 'border-white/5 bg-white/1'
      }`}>
        <p className={`text-xs font-bold uppercase tracking-widest ${
          isSelected ? 'text-violet-300' : isToday ? 'text-purple-300' : 'text-white/40'
        }`}>
          {dayLabel}
        </p>
        <p className={`text-[11px] mt-0.5 ${
          isSelected ? 'text-violet-200/60' : isToday ? 'text-purple-200/60' : 'text-white/25'
        }`}>{dateLabel}</p>
      </div>

      {/* Ring */}
      <div className="flex justify-center items-center py-4 relative">
        <WeeklyRing percent={pct} size={56} strokeWidth={4.5} />
        <span
          className="absolute text-[10px] font-bold pointer-events-none"
          style={{
            color:
              pct === 100 ? '#10b981' : pct >= 50 ? '#f59e0b' : pct > 0 ? '#8b5cf6' : '#6b7280',
          }}
        >
          {pct}%
        </span>
      </div>

      {/* Stats row */}
      <div className="flex justify-center mb-2">
        <span className="text-[9px] text-white/30">
          {done}/{total} done
        </span>
      </div>

      {/* Task list */}
      <div className="flex-1 px-2 space-y-1.5 overflow-y-auto max-h-56 pb-1">
        <AnimatePresence>
          {visibleTasks.map(task => {
            const hasSubtasks = task.subTasks && task.subTasks.length > 0;
            const completedSubs = hasSubtasks ? task.subTasks!.filter(s => s.isCompleted).length : 0;
            const totalSubs = hasSubtasks ? task.subTasks!.length : 0;
            
            return (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`group flex items-start gap-1.5 p-2 rounded-lg border text-left transition-all ${
                  task.status === 'completed'
                    ? 'border-white/4 bg-white/1 opacity-40'
                    : 'border-white/6 hover:border-white/12 bg-white/2 hover:bg-white/4'
                }`}
              >
                <button
                  onClick={(e) => { e.stopPropagation(); onToggle(task.id); }}
                  className="flex-shrink-0 mt-0.5 focus:outline-none"
                >
                  {task.status === 'completed'
                    ? <CheckCircle2 size={13} className="text-green-400" />
                    : <Circle size={13} className="text-white/20 hover:text-purple-400 transition-colors" />
                  }
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-[10px] leading-tight font-medium ${
                    task.status === 'completed' ? 'line-through text-white/25' : 'text-white/75'
                  }`}>
                    {task.title}
                  </p>
                  
                  {/* Subtask count indicator */}
                  {hasSubtasks && (
                    <p className="text-[8px] text-violet-400/70 font-semibold mt-0.5">
                      ↳ {completedSubs}/{totalSubs} steps
                    </p>
                  )}

                  <div className="flex items-center gap-1 mt-0.5">
                    <span className={`w-1 h-1 rounded-full flex-shrink-0 ${PRIORITY_DOT[task.priority]}`} />
                    <span className="text-[8px] text-white/25 truncate">{task.category}</span>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
                  className="flex-shrink-0 p-0.5 text-white/10 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 focus:outline-none"
                >
                  <Trash2 size={9} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Show more */}
        {tasks.length > 4 && (
          <button
            onClick={(e) => { e.stopPropagation(); setShowMore(!showMore); }}
            className="w-full text-[9px] text-white/25 hover:text-white/50 flex items-center justify-center gap-1 py-0.5 transition-colors focus:outline-none"
          >
            <ChevronDown size={9} className={`transition-transform ${showMore ? 'rotate-180' : ''}`} />
            {showMore ? 'Show less' : `+${tasks.length - 4} more`}
          </button>
        )}

        {tasks.length === 0 && !showForm && (
          <p className="text-[9px] text-white/15 text-center py-2">No tasks</p>
        )}
      </div>

      {/* Add task inline form */}
      <div className="px-2 pb-2 pt-1" onClick={e => e.stopPropagation()}>
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-2"
            >
              <input
                className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white placeholder-white/20 outline-none focus:border-purple-500/50 mb-1.5"
                placeholder="Task title..."
                value={title}
                onChange={e => setTitle(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
                autoFocus
              />
              <div className="grid grid-cols-2 gap-1 mb-1.5">
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value as Task['priority'])}
                  className="bg-white/5 border border-white/8 rounded-lg px-1.5 py-1 text-[9px] text-white/60 outline-none"
                >
                  {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="bg-white/5 border border-white/8 rounded-lg px-1.5 py-1 text-[9px] text-white/60 outline-none"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => { setShowForm(false); setTitle(''); }}
                  className="flex-1 py-0.5 text-[9px] text-white/30 hover:text-white/60 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAdd}
                  className="flex-1 py-0.5 rounded-lg bg-purple-500/20 text-purple-300 text-[9px] font-medium hover:bg-purple-500/30 transition-colors"
                >
                  Add
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={(e) => { e.stopPropagation(); setShowForm(!showForm); }}
          className={`w-full py-1 rounded-lg border border-dashed text-[9px] flex items-center justify-center gap-1 transition-all focus:outline-none ${
            showForm
              ? 'border-transparent text-white/10'
              : 'border-white/10 text-white/25 hover:border-purple-500/40 hover:text-purple-300'
          }`}
        >
          {!showForm && <><Plus size={9} /> Add task</>}
        </button>
      </div>
    </motion.div>
  );
}

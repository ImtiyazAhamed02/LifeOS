import { useState, useMemo } from 'react';
import { useLifeStore } from '../../store/lifeStore';
import { DayColumn } from './DayColumn';
import { WeeklyHeader } from './WeeklyHeader';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, CheckCircle2, Circle, Trash2, Calendar, 
  ChevronRight, ListTodo, AlignLeft, Tag, Star, AlertTriangle, 
  Bookmark, CheckSquare, Square
} from 'lucide-react';
import type { Task, SubTask } from '../../types';

// ── helpers ──────────────────────────────────────────────────────────────────

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getMondayOf(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getWeekDays(monday: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(d.getDate() + i);
    return d;
  });
}

function formatDateStr(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDayLabel(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatWeekLabel(monday: Date, sunday: Date): string {
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  return `${monday.toLocaleDateString('en-US', opts)} – ${sunday.toLocaleDateString('en-US', opts)}`;
}

const PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
const PRIORITY_COLOR: Record<string, string> = {
  low: 'text-gray-400 bg-gray-400/10 border-gray-400/20',
  medium: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  high: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
  urgent: 'text-red-400 bg-red-400/10 border-red-400/20',
};

// ── component ─────────────────────────────────────────────────────────────────

export function Tasks() {
  const { tasks, goals, addTask, toggleTask, deleteTask, updateTask } = useLifeStore();

  const [viewMonday, setViewMonday] = useState<Date>(() => getMondayOf(new Date()));
  const weekDays = useMemo(() => getWeekDays(viewMonday), [viewMonday]);
  
  const todayStr = useMemo(() => formatDateStr(new Date()), []);
  const currentMonday = getMondayOf(new Date());
  const isCurrentWeek = viewMonday.getTime() === currentMonday.getTime();
  const viewSunday = weekDays[6];

  // Active Selected Day Column - default to today
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => todayStr);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  // New task and sub-task input states
  const [panelTaskTitle, setPanelTaskTitle] = useState('');
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const weeklyFocus = goals.find(g => g.status === 'in_progress')?.title ?? '';

  // Filter tasks that belong to a specific day
  const tasksForDay = (dateStr: string): Task[] => {
    return tasks.filter(t => {
      if (t.dueDate) return t.dueDate === dateStr;
      return t.createdAt?.startsWith(dateStr);
    });
  };

  const selectedDayTasks = useMemo(() => {
    return tasksForDay(selectedDateStr);
  }, [tasks, selectedDateStr]);

  const selectedDayName = useMemo(() => {
    const dayIndex = weekDays.findIndex(d => formatDateStr(d) === selectedDateStr);
    return dayIndex > -1 ? DAY_LABELS[dayIndex] : '';
  }, [weekDays, selectedDateStr]);

  const selectedDayLabel = useMemo(() => {
    const dayObj = weekDays.find(d => formatDateStr(d) === selectedDateStr);
    return dayObj ? formatDayLabel(dayObj) : '';
  }, [weekDays, selectedDateStr]);

  // Overall week stats
  const weekStats = useMemo(() => {
    const weekStrs = weekDays.map(d => formatDateStr(d));
    const weekTasks = tasks.filter(t =>
      weekStrs.some(ds => t.dueDate === ds || (!t.dueDate && t.createdAt?.startsWith(ds)))
    );
    const done = weekTasks.filter(t => t.status === 'completed').length;
    const total = weekTasks.length;
    return {
      done,
      total,
      pct: total === 0 ? 0 : Math.round((done / total) * 100),
    };
  }, [tasks, weekDays]);

  // Navigation
  const goToNextWeek = () => {
    if (isCurrentWeek) return;
    const next = new Date(viewMonday);
    next.setDate(next.getDate() + 7);
    setViewMonday(next);
    setSelectedDateStr(formatDateStr(next));
    setExpandedTaskId(null);
  };

  const goToPrevWeek = () => {
    const prev = new Date(viewMonday);
    prev.setDate(prev.getDate() - 7);
    setViewMonday(prev);
    setSelectedDateStr(formatDateStr(prev));
    setExpandedTaskId(null);
  };

  const handleAddTask = (
    dateStr: string,
    title: string,
    priority: Task['priority'],
    category: string
  ) => {
    addTask({ title, priority, category, dueDate: dateStr, recurrence: 'none' });
  };

  // Add Task from the spacious Details Panel
  const handlePanelAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!panelTaskTitle.trim()) return;
    addTask({
      title: panelTaskTitle.trim(),
      priority: 'medium',
      category: 'General',
      dueDate: selectedDateStr,
      recurrence: 'none',
      subTasks: []
    });
    setPanelTaskTitle('');
  };

  // Sub-task handlers
  const handleAddSubtask = (taskId: string) => {
    if (!newSubtaskTitle.trim()) return;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const newSub: SubTask = {
      id: crypto.randomUUID(),
      title: newSubtaskTitle.trim(),
      isCompleted: false
    };

    const updatedSubs = [...(task.subTasks || []), newSub];
    updateTask(taskId, { subTasks: updatedSubs });
    setNewSubtaskTitle('');
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedSubs = task.subTasks?.map(s => {
      if (s.id !== subtaskId) return s;
      return { ...s, isCompleted: !s.isCompleted };
    }) || [];

    // Automatically resolve parent task status if all subtasks are complete
    const allCompleted = updatedSubs.length > 0 && updatedSubs.every(s => s.isCompleted);
    const updates: Partial<Task> = { subTasks: updatedSubs };
    
    if (allCompleted && task.status !== 'completed') {
      updates.status = 'completed';
      updates.completedAt = formatDateStr(new Date());
    } else if (!allCompleted && task.status === 'completed') {
      updates.status = 'todo';
      updates.completedAt = undefined;
    }

    updateTask(taskId, updates);
  };

  const handleDeleteSubtask = (taskId: string, subtaskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedSubs = task.subTasks?.filter(s => s.id !== subtaskId) || [];
    updateTask(taskId, { subTasks: updatedSubs });
  };

  const activeTask = useMemo(() => {
    return tasks.find(t => t.id === expandedTaskId);
  }, [tasks, expandedTaskId]);

  return (
    <div className="space-y-5 pb-8">
      {/* Page Title */}
      <div>
        <h1 className="section-title gradient-text">Weekly Planner</h1>
        <p className="text-white/40 text-sm">Organize your sprints, track goals, and outline step-by-step sub-tasks.</p>
      </div>

      {/* Navigation & Progress Header */}
      <WeeklyHeader
        weekLabel={formatWeekLabel(viewMonday, viewSunday)}
        totalDone={weekStats.done}
        totalTasks={weekStats.total}
        overallPct={weekStats.pct}
        weeklyFocus={weeklyFocus}
        onPrev={goToPrevWeek}
        onNext={goToNextWeek}
        isCurrentWeek={isCurrentWeek}
      />

      {/* Split Screen Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* Left Column: 7-Day Board */}
        <div className={`transition-all overflow-x-auto pb-2 ${
          selectedDateStr ? 'lg:col-span-8' : 'lg:col-span-12'
        }`}>
          <div className="flex gap-2.5 min-w-[900px] py-1">
            {weekDays.map((day, i) => {
              const dateStr = formatDateStr(day);
              const dayTasks = tasksForDay(dateStr);
              return (
                <DayColumn
                  key={dateStr}
                  dayLabel={DAY_LABELS[i]}
                  dateLabel={formatDayLabel(day)}
                  dateStr={dateStr}
                  isToday={dateStr === todayStr}
                  isSelected={dateStr === selectedDateStr}
                  tasks={dayTasks}
                  onToggle={toggleTask}
                  onDelete={(id) => {
                    if (expandedTaskId === id) setExpandedTaskId(null);
                    deleteTask(id);
                  }}
                  onAdd={(title, priority, category) =>
                    handleAddTask(dateStr, title, priority, category)
                  }
                  onSelect={() => {
                    setSelectedDateStr(dateStr);
                    setExpandedTaskId(null);
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Right Column: Day Details Focus Panel */}
        {selectedDateStr && (
          <div className="lg:col-span-4 space-y-4">
            <div className="glass p-5 border border-white/10 rounded-2xl relative shadow-2xl">
              {/* Header Info */}
              <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5 capitalize">
                    <Calendar size={14} className="text-violet-400" /> {selectedDayName} Details
                  </h3>
                  <p className="text-[10px] text-white/30">{selectedDayLabel} · {selectedDateStr}</p>
                </div>
                <button 
                  onClick={() => { setSelectedDateStr(''); setExpandedTaskId(null); }}
                  className="text-[10px] text-white/40 hover:text-white/80 p-1.5 rounded-lg hover:bg-white/5"
                >
                  Close
                </button>
              </div>

              {/* Quick Add Form inside panel */}
              <form onSubmit={handlePanelAddTask} className="flex gap-1.5 mb-4">
                <input 
                  className="input-field py-1.5 px-3 text-xs flex-1"
                  placeholder="Quick add task..."
                  value={panelTaskTitle}
                  onChange={e => setPanelTaskTitle(e.target.value)}
                />
                <button 
                  type="submit"
                  className="px-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold flex items-center justify-center transition-all cursor-pointer"
                >
                  <Plus size={14} />
                </button>
              </form>

              {/* Tasks List for Selected Day */}
              <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                {selectedDayTasks.map(task => {
                  const isExpanded = expandedTaskId === task.id;
                  const hasSubtasks = task.subTasks && task.subTasks.length > 0;
                  const completedSubs = hasSubtasks ? task.subTasks!.filter(s => s.isCompleted).length : 0;
                  const totalSubs = hasSubtasks ? task.subTasks!.length : 0;
                  const subPct = totalSubs > 0 ? Math.round((completedSubs / totalSubs) * 100) : 0;

                  return (
                    <div 
                      key={task.id}
                      onClick={() => setExpandedTaskId(isExpanded ? null : task.id)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        isExpanded
                          ? 'border-violet-500/40 bg-violet-950/10 shadow'
                          : 'border-white/5 hover:border-white/10 bg-white/2 hover:bg-white/4'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleTask(task.id); }}
                            className="mt-0.5 focus:outline-none flex-shrink-0"
                          >
                            {task.status === 'completed'
                              ? <CheckCircle2 size={14} className="text-green-400" />
                              : <Circle size={14} className="text-white/25 hover:text-purple-400" />
                            }
                          </button>
                          <div>
                            <p className={`text-xs font-semibold leading-tight ${
                              task.status === 'completed' ? 'line-through text-white/30' : 'text-white/80'
                            }`}>
                              {task.title}
                            </p>
                            
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className={`px-1.5 py-0.5 rounded-lg border text-[8px] uppercase tracking-wider font-semibold ${
                                PRIORITY_COLOR[task.priority]
                              }`}>
                                {task.priority}
                              </span>
                              <span className="text-[9px] text-white/25">{task.category}</span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); if (expandedTaskId === task.id) setExpandedTaskId(null); deleteTask(task.id); }}
                          className="text-white/10 hover:text-red-400 p-0.5 rounded focus:outline-none flex-shrink-0"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>

                      {/* Subtask progress bar summary */}
                      {hasSubtasks && (
                        <div className="mt-2.5 pt-2 border-t border-white/5 space-y-1">
                          <div className="flex justify-between items-center text-[9px] text-white/40 font-semibold">
                            <span>Checklist Progress</span>
                            <span>{completedSubs}/{totalSubs} steps ({subPct}%)</span>
                          </div>
                          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-violet-400 rounded-full transition-all" 
                              style={{ width: `${subPct}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {selectedDayTasks.length === 0 && (
                  <div className="text-center py-8">
                    <ListTodo size={24} className="text-white/10 mx-auto mb-2" />
                    <p className="text-white/30 text-xs">No tasks set for this day.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Task Editor Slide-Open Drawer (Sub-tasks / Description) */}
            <AnimatePresence>
              {expandedTaskId && activeTask && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="glass p-5 border border-white/10 rounded-2xl relative shadow-xl space-y-4"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <h4 className="text-xs font-bold text-white/70 uppercase tracking-wider flex items-center gap-1">
                      <ListTodo size={12} className="text-violet-400" /> Edit Task: Details
                    </h4>
                    <button 
                      onClick={() => setExpandedTaskId(null)}
                      className="text-[10px] text-white/40 hover:text-white/80"
                    >
                      Hide Editor
                    </button>
                  </div>

                  {/* Task Editable Title */}
                  <div>
                    <label className="text-[9px] text-white/30 uppercase block mb-1.5 font-semibold">Task Title</label>
                    <input
                      className="input-field text-xs py-1.5"
                      value={activeTask.title}
                      onChange={e => updateTask(activeTask.id, { title: e.target.value })}
                    />
                  </div>

                  {/* Priority & Category Dropdowns */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9px] text-white/30 uppercase block mb-1.5 font-semibold">Priority</label>
                      <select
                        className="input-field text-xs py-1.5 font-medium"
                        value={activeTask.priority}
                        onChange={e => updateTask(activeTask.id, { priority: e.target.value as any })}
                      >
                        {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] text-white/30 uppercase block mb-1.5 font-semibold">Category</label>
                      <select
                        className="input-field text-xs py-1.5 font-medium"
                        value={activeTask.category}
                        onChange={e => updateTask(activeTask.id, { category: e.target.value })}
                      >
                        {['General', 'Work', 'Health', 'Learning', 'Spirituality', 'Finance'].map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Task Description */}
                  <div>
                    <label className="text-[9px] text-white/30 uppercase block mb-1.5 font-semibold flex items-center gap-1">
                      <AlignLeft size={10} /> Description & Context
                    </label>
                    <textarea
                      className="input-field text-xs py-1.5 resize-none font-sans"
                      rows={3}
                      placeholder="Add study links, checklist notes, or specifications..."
                      value={activeTask.description || ''}
                      onChange={e => updateTask(activeTask.id, { description: e.target.value })}
                    />
                  </div>

                  {/* Checklist (Sub-Tasks) */}
                  <div className="space-y-2">
                    <label className="text-[9px] text-white/30 uppercase block font-semibold">
                      Checklist / Sub-tasks
                    </label>

                    {/* Sub-tasks list */}
                    <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                      {activeTask.subTasks?.map(sub => (
                        <div 
                          key={sub.id} 
                          className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-white/3 border border-white/3 hover:bg-white/5 transition-all group"
                        >
                          <button
                            onClick={() => handleToggleSubtask(activeTask.id, sub.id)}
                            className="flex items-center gap-2 text-left min-w-0 focus:outline-none"
                          >
                            {sub.isCompleted ? (
                              <CheckSquare size={13} className="text-violet-400" />
                            ) : (
                              <Square size={13} className="text-white/20 hover:text-violet-400" />
                            )}
                            <span className={`text-[11px] truncate leading-tight ${
                              sub.isCompleted ? 'line-through text-white/30' : 'text-white/80'
                            }`}>
                              {sub.title}
                            </span>
                          </button>
                          <button
                            onClick={() => handleDeleteSubtask(activeTask.id, sub.id)}
                            className="text-white/10 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded focus:outline-none"
                          >
                            <Trash2 size={10} />
                          </button>
                        </div>
                      ))}
                      {(!activeTask.subTasks || activeTask.subTasks.length === 0) && (
                        <p className="text-[10px] text-white/15 py-1">No checklist items. Split your task below!</p>
                      )}
                    </div>

                    {/* Sub-task Add Form */}
                    <div className="flex gap-1.5 pt-1">
                      <input
                        className="input-field text-[11px] py-1 px-2.5"
                        placeholder="Add sub-task step..."
                        value={newSubtaskTitle}
                        onChange={e => setNewSubtaskTitle(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSubtask(activeTask.id);
                          }
                        }}
                      />
                      <button
                        onClick={() => handleAddSubtask(activeTask.id)}
                        className="px-2.5 rounded-lg bg-violet-600/35 border border-violet-500/30 text-violet-300 font-semibold text-[10px] hover:bg-violet-600/50 transition-colors"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

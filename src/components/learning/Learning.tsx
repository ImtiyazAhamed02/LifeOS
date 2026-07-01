import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { exportNoteToPDF } from '../../utils/pdfExport';
import { 
  BookOpen, Plus, Clock, Flame, Code, BookMarked, 
  Search, FileDown, Copy, Trash2, Star, Tag, PenTool,
  Award, Sparkles, BookOpenCheck, Check
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const PILLARS = ['Backend', 'Frontend', 'Project', 'AI', 'DSA', 'Core Concepts'] as const;
const ACTIVITY_TYPES = ['study', 'coding', 'practice', 'reading'] as const;
const ACT_ICONS: Record<string, any> = { study: BookOpen, coding: Code, practice: Flame, reading: BookMarked };
const PILLAR_COLORS: Record<string, string> = {
  Backend: '#8b5cf6',   // Purple
  Frontend: '#06b6d4',  // Cyan
  Project: '#10b981',   // Green
  AI: '#ec4899',        // Pink
  DSA: '#f59e0b',        // Amber
  'Core Concepts': '#f43f5e' // Rose
};

export function Learning() {
  const { learningLogs, logLearning } = useLifeStore();
  
  // Tab navigation: 'dashboard' | 'notebook'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'notebook'>('dashboard');
  const [showForm, setShowForm] = useState(false);
  
  // Logging Form State
  const [pillar, setPillar] = useState<string>('Backend');
  const [customTopic, setCustomTopic] = useState('');
  const [activityType, setActivityType] = useState<'study' | 'coding' | 'practice' | 'reading'>('study');
  const [minutes, setMinutes] = useState('');
  const [source, setSource] = useState('');
  const [notes, setNotes] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  // Search & Filter State (Notebook tab)
  const [searchQuery, setSearchQuery] = useState('');
  const [notebookFilter, setNotebookFilter] = useState<string>('All');
  const [selectedNote, setSelectedNote] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Stats
  const totalMinutes = learningLogs.reduce((s, l) => s + l.durationMinutes, 0);
  const totalHours = Math.floor(totalMinutes / 60);
  
  const todayStr = new Date().toISOString().split('T')[0];
  const todayLogs = learningLogs.filter(l => l.createdAt.startsWith(todayStr));
  const todayMins = todayLogs.reduce((s, l) => s + l.durationMinutes, 0);
  const averageRating = useMemo(() => {
    const ratedLogs = learningLogs.filter(l => l.rating !== undefined);
    if (ratedLogs.length === 0) return 0;
    const sum = ratedLogs.reduce((s, l) => s + (l.rating || 0), 0);
    return Math.round((sum / ratedLogs.length) * 10) / 10;
  }, [learningLogs]);

  // Topics breakdown
  const topicBreakdown = useMemo(() => {
    const breakdown = learningLogs.reduce((acc, l) => ({ ...acc, [l.topic]: (acc[l.topic] || 0) + l.durationMinutes }), {} as Record<string, number>);
    return Object.entries(breakdown).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [learningLogs]);

  // Last 7 days chart data
  const last7 = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const ds = `${year}-${month}-${day}`;
      const mins = learningLogs.filter(l => l.createdAt.startsWith(ds)).reduce((s, l) => s + l.durationMinutes, 0);
      return { 
        day: d.toLocaleDateString('en', { weekday: 'short' }), 
        mins,
        dateStr: ds
      };
    });
  }, [learningLogs]);

  const handleAdd = () => {
    const topic = customTopic.trim() || pillar;
    if (!topic || !minutes) return;
    
    logLearning(
      topic, 
      activityType, 
      parseInt(minutes), 
      source.trim() || undefined,
      notes.trim() || undefined,
      rating
    );

    // Reset Form
    setMinutes('');
    setSource('');
    setNotes('');
    setRating(5);
    setCustomTopic('');
    setShowForm(false);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtered Notes
  const filteredNotes = useMemo(() => {
    return learningLogs.filter(log => {
      const matchesSearch = 
        log.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (log.notes && log.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (log.sourceName && log.sourceName.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesPillar = 
        notebookFilter === 'All' || 
        log.topic === notebookFilter || 
        (notebookFilter === 'Other' && !PILLARS.includes(log.topic as any));

      return matchesSearch && matchesPillar && log.notes; // Only show logs that actually have notes
    });
  }, [learningLogs, searchQuery, notebookFilter]);

  const activeNoteLog = useMemo(() => {
    return learningLogs.find(l => l.id === selectedNote);
  }, [learningLogs, selectedNote]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="section-title gradient-text flex items-center gap-2">
            <BookOpenCheck size={28} className="text-violet-400" /> Study & Notes Vault
          </h1>
          <p className="text-white/40 text-sm">
            Track daily code sprints, review study cards, and download notes as PDFs.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
              activeTab === 'dashboard' 
                ? 'bg-violet-500/20 border-violet-500/30 text-violet-300' 
                : 'bg-white/3 border-white/8 text-white/50 hover:bg-white/5'
            }`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('notebook')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
              activeTab === 'notebook' 
                ? 'bg-violet-500/20 border-violet-500/30 text-violet-300' 
                : 'bg-white/3 border-white/8 text-white/50 hover:bg-white/5'
            }`}
          >
            My Notes ({learningLogs.filter(l => l.notes).length})
          </button>
        </div>
      </div>

      {activeTab === 'dashboard' ? (
        /* ==================== DASHBOARD TAB ==================== */
        <div className="space-y-6">
          {/* Main metrics grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="stat-card">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-white/40">Total Learned</p>
                <Clock size={15} className="text-blue-400" />
              </div>
              <p className="text-2xl font-bold text-white">{totalHours} <span className="text-xs font-normal text-white/30">hours</span></p>
              <p className="text-[10px] text-white/30 mt-1">{totalMinutes} total minutes logged</p>
            </div>
            
            <div className="stat-card">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-white/40">Today's Focus</p>
                <Flame size={15} className="text-orange-400" />
              </div>
              <p className="text-2xl font-bold text-white">{todayMins} <span className="text-xs font-normal text-white/30">mins</span></p>
              <p className="text-[10px] text-white/30 mt-1">+{todayMins * 2} XP gained today</p>
            </div>

            <div className="stat-card">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-white/40">Average Productivity</p>
                <Award size={15} className="text-yellow-400" />
              </div>
              <div className="flex items-center gap-1.5">
                <p className="text-2xl font-bold text-white">{averageRating || 'N/A'}</p>
                {averageRating > 0 && (
                  <div className="flex text-yellow-500 text-xs">
                    {'★'.repeat(Math.round(averageRating))}
                  </div>
                )}
              </div>
              <p className="text-[10px] text-white/30 mt-1">Self-rated concentration index</p>
            </div>

            <div className="stat-card cursor-pointer border border-violet-500/10 hover:border-violet-500/30 transition-all flex flex-col justify-center" onClick={() => setShowForm(true)}>
              <div className="flex items-center gap-2 text-violet-400">
                <Plus size={16} className="bg-violet-400/15 p-0.5 rounded" />
                <span className="text-sm font-bold">Log Session</span>
              </div>
              <p className="text-[10px] text-white/30 mt-1">Record study logs and notes</p>
            </div>
          </div>

          {/* Form to log learning */}
          <AnimatePresence>
            {showForm && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                exit={{ opacity: 0, height: 0 }}
                className="glass p-6 space-y-4 overflow-hidden border border-white/10"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-white/80 flex items-center gap-1.5">
                    <PenTool size={14} className="text-orange-400" /> Record New Study Session
                  </h3>
                  <button onClick={() => setShowForm(false)} className="text-xs text-white/40 hover:text-white/60">Close</button>
                </div>

                {/* Pillars Selection */}
                <div>
                  <label className="text-[10px] text-white/40 uppercase tracking-wider block mb-2 font-semibold">Select Topic Pillar</label>
                  <div className="flex flex-wrap gap-2">
                    {PILLARS.map(p => (
                      <button 
                        key={p} 
                        type="button"
                        onClick={() => { setPillar(p); setCustomTopic(''); }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                          pillar === p && !customTopic 
                            ? 'text-white' 
                            : 'border-white/8 bg-white/3 text-white/40 hover:text-white/60'
                        }`}
                        style={pillar === p && !customTopic ? { background: `${PILLAR_COLORS[p]}25`, borderColor: `${PILLAR_COLORS[p]}50`, color: PILLAR_COLORS[p] } : {}}
                      >
                        {p}
                      </button>
                    ))}
                    <button 
                      type="button"
                      onClick={() => setPillar('')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        !pillar && customTopic 
                          ? 'border-white/20 bg-white/10 text-white' 
                          : 'border-white/8 bg-white/3 text-white/40 hover:text-white/60'
                      }`}
                    >
                      Custom Topic...
                    </button>
                  </div>
                </div>

                {/* Custom Topic Input */}
                {(!pillar || pillar === '') && (
                  <input 
                    className="input-field" 
                    placeholder="Enter custom topic name (e.g. Node.js, NextJS, Python, AI Agent)..." 
                    value={customTopic} 
                    onChange={e => setCustomTopic(e.target.value)} 
                  />
                )}

                {/* Second row: Activity, Minutes, Source */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Activity Type */}
                  <div>
                    <label className="text-[10px] text-white/40 uppercase tracking-wider block mb-2 font-semibold">Activity Mode</label>
                    <div className="flex bg-white/5 p-1 rounded-xl">
                      {ACTIVITY_TYPES.map(a => {
                        const Icon = ACT_ICONS[a];
                        return (
                          <button 
                            key={a} 
                            type="button"
                            onClick={() => setActivityType(a)}
                            className={`flex-1 py-1.5 rounded-lg text-[10px] font-medium transition-all capitalize flex items-center justify-center gap-1 ${
                              activityType === a ? 'bg-white/10 text-white shadow' : 'text-white/40 hover:text-white/60'
                            }`}
                          >
                            <Icon size={11} /> {a}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Minutes */}
                  <div>
                    <label className="text-[10px] text-white/40 uppercase tracking-wider block mb-2 font-semibold">Duration (Minutes)</label>
                    <input 
                      className="input-field" 
                      type="number" 
                      required
                      placeholder="e.g. 60" 
                      value={minutes} 
                      onChange={e => setMinutes(e.target.value)} 
                    />
                  </div>

                  {/* Source */}
                  <div>
                    <label className="text-[10px] text-white/40 uppercase tracking-wider block mb-2 font-semibold">Resource / Source</label>
                    <input 
                      className="input-field" 
                      placeholder="e.g. YouTube: ByteByteGo, Udemy Course" 
                      value={source} 
                      onChange={e => setSource(e.target.value)} 
                    />
                  </div>
                </div>

                {/* Third Row: Productivity Star Rating */}
                <div>
                  <label className="text-[10px] text-white/40 uppercase tracking-wider block mb-1 font-semibold flex items-center gap-1">
                    Productivity Rating: <span className="text-white/60 font-mono text-[11px]">{rating}/5 Focus</span>
                  </label>
                  <div className="flex gap-1.5 items-center py-1">
                    {[1, 2, 3, 4, 5].map(starIndex => (
                      <button
                        key={starIndex}
                        type="button"
                        onClick={() => setRating(starIndex)}
                        onMouseEnter={() => setHoverRating(starIndex)}
                        onMouseLeave={() => setHoverRating(null)}
                        className="p-1 transition-all transform hover:scale-125 focus:outline-none"
                      >
                        <Star
                          size={22}
                          className="transition-colors"
                          fill={
                            (hoverRating !== null ? starIndex <= hoverRating : starIndex <= rating)
                              ? '#f59e0b'
                              : 'none'
                          }
                          stroke={
                            (hoverRating !== null ? starIndex <= hoverRating : starIndex <= rating)
                              ? '#f59e0b'
                              : 'rgba(255,255,255,0.2)'
                          }
                        />
                      </button>
                    ))}
                    <span className="text-xs text-white/30 ml-2 italic">
                      {rating === 5 && '🌟 Max Concentration / Ultra Focus'}
                      {rating === 4 && '🔥 Highly Productive Session'}
                      {rating === 3 && '⚡ Medium Focus / Some Distractions'}
                      {rating === 2 && '⏳ Low Efficiency Session'}
                      {rating === 1 && '💤 Highly Distracted / Sleepy'}
                    </span>
                  </div>
                </div>

                {/* Notes Block */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[10px] text-white/40 uppercase tracking-wider block font-semibold">Study Notes & Key Takeaways</label>
                    <span className="text-[10px] text-white/30 font-mono">{notes.length} characters</span>
                  </div>
                  <textarea 
                    className="input-field resize-none font-sans" 
                    rows={6}
                    placeholder="Enter what you learned, commands, algorithms, core concepts, or key highlights to revise later..." 
                    value={notes} 
                    onChange={e => setNotes(e.target.value)} 
                  />
                </div>

                {/* Save actions */}
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
                  <button type="button" onClick={handleAdd} className="btn-primary text-sm flex items-center gap-1.5">
                    Save Session <span className="text-[10px] text-white/60">+{minutes ? parseInt(minutes) * 2 : 0} XP</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Grid for graphs and logs */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* 7 Days chart */}
            <div className="lg:col-span-3 glass p-5 flex flex-col justify-between border border-white/5">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-white/70">7-Day Study Trend</h3>
                <p className="text-[10px] text-white/30">Minutes spent studying each day</p>
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={last7}>
                  <XAxis dataKey="day" tick={{fill:'rgba(255,255,255,0.3)',fontSize:10}} axisLine={false} tickLine={false}/>
                  <YAxis hide/>
                  <Tooltip 
                    contentStyle={{background:'#0d0d1a',border:'1px solid rgba(139,92,246,0.3)',borderRadius:8,fontSize:11}} 
                    formatter={(v:any)=>[`${v} min`,'Study time']}
                  />
                  <Bar dataKey="mins" radius={[4,4,0,0]}>
                    {last7.map((entry, idx) => {
                      const isToday = entry.dateStr === todayStr;
                      return (
                        <Cell 
                          key={`cell-${idx}`} 
                          fill={isToday ? 'url(#todayGrad)' : 'rgba(139,92,246,0.6)'} 
                        />
                      );
                    })}
                  </Bar>
                  {/* Gradient definitions */}
                  <defs>
                    <linearGradient id="todayGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#d97706" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Topics breakdown */}
            <div className="lg:col-span-2 glass p-5 border border-white/5">
              <h3 className="text-sm font-semibold text-white/70 mb-3">Topic Distribution</h3>
              <div className="space-y-2.5">
                {topicBreakdown.map(([topic, mins]) => {
                  const color = PILLAR_COLORS[topic] || '#a78bfa';
                  const pct = Math.round((mins / (totalMinutes || 1)) * 100);
                  return (
                    <div key={topic} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white/80">{topic}</span>
                        <span className="text-white/40">{Math.round(mins/60*10)/10}h ({pct}%)</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                      </div>
                    </div>
                  );
                })}
                {topicBreakdown.length === 0 && (
                  <p className="text-white/20 text-xs text-center py-8">No topic data recorded yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Recent sessions */}
          <div className="glass p-5 border border-white/5">
            <h3 className="text-sm font-semibold text-white/70 mb-3">Recent Study Streams</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {learningLogs.slice(0, 12).map(log => {
                const Icon = ACT_ICONS[log.activityType] || BookOpen;
                const color = PILLAR_COLORS[log.topic] || '#8b5cf6';
                const stars = log.rating ? '★'.repeat(log.rating) + '☆'.repeat(5 - log.rating) : '';
                return (
                  <div key={log.id} className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-xl hover:bg-white/3 transition-all border border-white/3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}15` }}>
                        <Icon size={13} style={{ color }} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-white/80">{log.topic}</p>
                          {log.rating && <span className="text-yellow-500 font-mono text-[10px]">{stars}</span>}
                        </div>
                        <p className="text-[10px] text-white/30 truncate max-w-md">
                          <span className="capitalize">{log.activityType}</span> · {log.sourceName || 'Self-study'} · {log.createdAt.split('T')[0]}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 justify-between md:justify-end">
                      {log.notes && (
                        <button 
                          onClick={() => { setSelectedNote(log.id); setActiveTab('notebook'); }}
                          className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/8 hover:bg-white/15 text-white/60 hover:text-white text-[10px] font-semibold transition-all flex items-center gap-1"
                        >
                          <BookOpen size={10} /> View Notes
                        </button>
                      )}
                      <div className="text-right">
                        <p className="text-sm font-bold text-white/80" style={{ color }}>{log.durationMinutes}m</p>
                        <p className="text-[10px] text-white/20">+{log.durationMinutes * 2}xp</p>
                      </div>
                    </div>
                  </div>
                );
              })}
              {learningLogs.length === 0 && (
                <div className="text-center py-12">
                  <Sparkles size={32} className="text-white/10 mx-auto mb-3" />
                  <p className="text-white/30 text-sm">No learning sessions logged yet. Record your first stream!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ==================== NOTEBOOK TAB ==================== */
        <div className="space-y-6">
          {/* Filters, search, and navigation */}
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3.5 top-3.5 text-white/30" />
              <input 
                className="input-field pl-10" 
                placeholder="Search study notes, topics, commands..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            {/* Category Filter */}
            <div className="flex gap-1 overflow-x-auto pb-1 md:pb-0">
              {['All', ...PILLARS, 'Other'].map(f => {
                const isSelected = notebookFilter === f;
                const col = PILLAR_COLORS[f] || '#8b5cf6';
                return (
                  <button
                    key={f}
                    onClick={() => { setNotebookFilter(f); setSelectedNote(null); }}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all whitespace-nowrap ${
                      isSelected ? 'text-white border-transparent' : 'border-white/8 bg-white/3 text-white/40 hover:text-white/60'
                    }`}
                    style={isSelected ? { background: `${col}25`, borderColor: `${col}50`, color: col } : {}}
                  >
                    {f}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Notes List Column */}
            <div className={`space-y-3 ${selectedNote ? 'lg:col-span-5' : 'lg:col-span-12'}`}>
              <div className="flex justify-between items-center text-xs text-white/40 mb-1 px-1">
                <span>Showing {filteredNotes.length} notes</span>
                {searchQuery || notebookFilter !== 'All' ? (
                  <button onClick={() => { setSearchQuery(''); setNotebookFilter('All'); }} className="text-violet-400 hover:underline">Clear Filters</button>
                ) : null}
              </div>

              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {filteredNotes.map(log => {
                  const isSelected = selectedNote === log.id;
                  const color = PILLAR_COLORS[log.topic] || '#a78bfa';
                  const stars = log.rating ? '★'.repeat(log.rating) + '☆'.repeat(5 - log.rating) : '';
                  return (
                    <motion.div 
                      key={log.id}
                      layout
                      onClick={() => setSelectedNote(isSelected ? null : log.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer text-left relative overflow-hidden group ${
                        isSelected 
                          ? 'bg-violet-950/10 border-violet-500/40 shadow-lg' 
                          : 'glass border-white/5 hover:border-white/10 hover:bg-white/5'
                      }`}
                    >
                      {/* Top border colored tag */}
                      <div className="absolute top-0 left-0 right-0 h-[3px]" style={{ background: color }} />

                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold" style={{ color }}>{log.topic}</span>
                          <span className="text-[10px] text-white/20">{log.createdAt.split('T')[0]}</span>
                        </div>
                        {log.rating && <span className="text-yellow-500 font-mono text-[9px]">{stars}</span>}
                      </div>

                      <p className="text-sm font-semibold text-white/80 mb-1">
                        Study Session: {log.durationMinutes}m
                      </p>
                      <p className="text-xs text-white/40 mb-3 italic">
                        Source: {log.sourceName || 'Self-study'}
                      </p>

                      <p className="text-xs text-white/60 line-clamp-3 leading-relaxed whitespace-pre-wrap">
                        {log.notes}
                      </p>

                      <div className="mt-4 flex items-center justify-between opacity-60 group-hover:opacity-100 transition-opacity">
                        <span className="text-[10px] text-violet-400 font-semibold group-hover:underline">
                          {isSelected ? 'Collapse' : 'Click to Read Full Note'}
                        </span>
                        <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                          <button 
                            onClick={() => handleCopy(log.id, log.notes || '')}
                            className="p-1 rounded hover:bg-white/5 text-white/40 hover:text-white/80 transition-colors"
                            title="Copy to Clipboard"
                          >
                            {copiedId === log.id ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
                          </button>
                          <button 
                            onClick={() => exportNoteToPDF(log.topic, log.activityType, log.durationMinutes, log.sourceName || 'Self-study', log.rating, log.notes || '', log.createdAt)}
                            className="p-1 rounded hover:bg-white/5 text-white/40 hover:text-white/80 transition-colors"
                            title="Download as PDF"
                          >
                            <FileDown size={11} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {filteredNotes.length === 0 && (
                  <div className="glass p-12 text-center border border-white/5">
                    <BookOpenCheck size={40} className="text-white/10 mx-auto mb-3" />
                    <p className="text-white/30 text-sm">No notes found matching your filters.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Note Reader Card Panel (Sliding details) */}
            {selectedNote && activeNoteLog && (
              <div className="lg:col-span-7 space-y-4">
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass p-6 border border-white/10 rounded-2xl relative"
                >
                  {/* Close panel */}
                  <button 
                    onClick={() => setSelectedNote(null)}
                    className="absolute top-4 right-4 text-white/40 hover:text-white/80 p-1.5 rounded-lg hover:bg-white/5"
                  >
                    Close
                  </button>

                  <div className="space-y-4">
                    {/* Header */}
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span 
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                          style={{ 
                            background: `${PILLAR_COLORS[activeNoteLog.topic] || '#8b5cf6'}20`,
                            color: PILLAR_COLORS[activeNoteLog.topic] || '#8b5cf6' 
                          }}
                        >
                          {activeNoteLog.topic}
                        </span>
                        <span className="text-[10px] text-white/30">Logged on {activeNoteLog.createdAt.split('T')[0]}</span>
                      </div>
                      <h2 className="text-xl font-bold text-white leading-tight">
                        {activeNoteLog.topic} Study Notes
                      </h2>
                    </div>

                    {/* Meta Info Bar */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white/3 p-3 rounded-xl text-xs border border-white/5">
                      <div>
                        <p className="text-white/30 text-[10px]">DURATION</p>
                        <p className="font-semibold text-white/80">{activeNoteLog.durationMinutes} Minutes</p>
                      </div>
                      <div>
                        <p className="text-white/30 text-[10px]">RESOURCE</p>
                        <p className="font-semibold text-white/80 truncate" title={activeNoteLog.sourceName || 'Self-study'}>
                          {activeNoteLog.sourceName || 'Self-study'}
                        </p>
                      </div>
                      <div>
                        <p className="text-white/30 text-[10px]">ACTIVITY</p>
                        <p className="font-semibold text-white/80 capitalize">{activeNoteLog.activityType}</p>
                      </div>
                      <div>
                        <p className="text-white/30 text-[10px]">FOCUS INDEX</p>
                        <p className="font-semibold text-yellow-500">
                          {activeNoteLog.rating ? '★'.repeat(activeNoteLog.rating) : 'N/A'}
                        </p>
                      </div>
                    </div>

                    {/* Toolbar */}
                    <div className="flex justify-end gap-2 pb-2 border-b border-white/5">
                      <button 
                        onClick={() => handleCopy(activeNoteLog.id, activeNoteLog.notes || '')}
                        className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/8 hover:bg-white/10 text-white/80 text-xs font-semibold flex items-center gap-1.5 transition-all"
                      >
                        {copiedId === activeNoteLog.id ? (
                          <><Check size={12} className="text-green-400" /> Copied!</>
                        ) : (
                          <><Copy size={12} /> Copy Text</>
                        )}
                      </button>
                      <button 
                        onClick={() => exportNoteToPDF(
                          activeNoteLog.topic, 
                          activeNoteLog.activityType, 
                          activeNoteLog.durationMinutes, 
                          activeNoteLog.sourceName || 'Self-study', 
                          activeNoteLog.rating, 
                          activeNoteLog.notes || '', 
                          activeNoteLog.createdAt
                        )}
                        className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg shadow-violet-900/30"
                      >
                        <FileDown size={12} /> Download PDF
                      </button>
                    </div>

                    {/* Content */}
                    <div className="pt-2">
                      <h4 className="text-xs text-white/40 uppercase tracking-wider font-semibold mb-2">Detailed Notes</h4>
                      <div className="p-4 rounded-xl bg-black/40 border border-white/5 text-sm text-white/80 leading-relaxed font-sans whitespace-pre-wrap max-h-[300px] overflow-y-auto">
                        {activeNoteLog.notes}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

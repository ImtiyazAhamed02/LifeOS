import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { 
  Moon, Check, X, Users, User, BookOpen, Plus, Minus, 
  ChevronLeft, ChevronRight, Calendar, Volume2, VolumeX, 
  Sparkles, RefreshCw, Bookmark, Award, Clock, ArrowRight, Save
} from 'lucide-react';
import type { PrayerStatus, QuranLog } from '../../types';

const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;

const PRAYER_TIMES: Record<typeof PRAYERS[number], string> = { 
  fajr: 'Fajr', 
  dhuhr: 'Dhuhr', 
  asr: 'Asr', 
  maghrib: 'Maghrib', 
  isha: 'Isha' 
};

const PRAYER_ICONS: Record<typeof PRAYERS[number], string> = { 
  fajr: '🌅', 
  dhuhr: '☀️', 
  asr: '🌤️', 
  maghrib: '🌅', 
  isha: '🌙' 
};

const STATUS_CONFIG: Record<PrayerStatus, { color: string; textClass: string; bgClass: string; borderClass: string; icon: any; label: string }> = {
  completed_congregation: { 
    color: '#06b6d4', 
    textClass: 'text-cyan-400', 
    bgClass: 'bg-cyan-500/10', 
    borderClass: 'border-cyan-500/30', 
    icon: Users, 
    label: 'Congregation' 
  },
  completed_individual: { 
    color: '#10b981', 
    textClass: 'text-emerald-400', 
    bgClass: 'bg-emerald-500/10', 
    borderClass: 'border-emerald-500/30', 
    icon: User, 
    label: 'Individual' 
  },
  missed: { 
    color: '#ef4444', 
    textClass: 'text-rose-400', 
    bgClass: 'bg-rose-500/10', 
    borderClass: 'border-rose-500/30', 
    icon: X, 
    label: 'Missed' 
  },
  excused: { 
    color: '#f59e0b', 
    textClass: 'text-amber-400', 
    bgClass: 'bg-amber-500/10', 
    borderClass: 'border-amber-500/30', 
    icon: Moon, 
    label: 'Excused' 
  },
};

const DHIKR_PRESETS = [
  { phrase: 'SubhanAllah', translation: 'Glory be to Allah' },
  { phrase: 'Alhamdulillah', translation: 'Praise be to Allah' },
  { phrase: 'Allahu Akbar', translation: 'Allah is the Greatest' },
  { phrase: 'Astaghfirullah', translation: 'I seek forgiveness from Allah' },
  { phrase: 'La ilaha illallah', translation: 'There is no god but Allah' },
  { phrase: 'SubhanAllahi wa bihamdihi', translation: 'Glory be to Allah and Praise' },
];

const SUNNAH_PRESETS = [
  { key: 'rawatib_fajr', label: 'Fajr Sunnah (2 Rak\'ahs before)', time: 'Before Fajr' },
  { key: 'rawatib_dhuhr_before', label: 'Dhuhr Sunnah (4 Rak\'ahs before)', time: 'Before Dhuhr' },
  { key: 'rawatib_dhuhr_after', label: 'Dhuhr Sunnah (2 Rak\'ahs after)', time: 'After Dhuhr' },
  { key: 'rawatib_maghrib', label: 'Maghrib Sunnah (2 Rak\'ahs after)', time: 'After Maghrib' },
  { key: 'rawatib_isha', label: 'Isha Sunnah (2 Rak\'ahs after)', time: 'After Isha' },
  { key: 'tahajjud', label: 'Tahajjud (2+ Rak\'ahs Night)', time: 'Third of Night' },
  { key: 'duha', label: 'Duha (2-8 Rak\'ahs Morning)', time: 'Forenoon' },
  { key: 'witr', label: 'Witr (1 or 3 Rak\'ahs)', time: 'After Isha' }
];

export function Prayers() {
  const { 
    profile, 
    prayerLogs, 
    logPrayer, 
    logQuranDhikr, 
    updateQadaMissed, 
    logQuranEntry, 
    toggleSunnahPrayer,
    addXp 
  } = useLifeStore();

  const formatLocal = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // State Management
  const [selectedDate, setSelectedDate] = useState(formatLocal(new Date()));
  const [activeDropdown, setActiveDropdown] = useState<typeof PRAYERS[number] | null>(null);

  // Dhikr Counter State
  const [selectedDhikr, setSelectedDhikr] = useState('SubhanAllah');
  const [customDhikr, setCustomDhikr] = useState('');
  const [dhikrTarget, setDhikrTarget] = useState<33 | 100 | 'free'>(33);
  const [sessionDhikrCount, setSessionDhikrCount] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const [showCompletionAlert, setShowCompletionAlert] = useState(false);

  // Quran Logging Form State
  const [quranSurah, setQuranSurah] = useState('');
  const [quranVerses, setQuranVerses] = useState('');
  const [quranPages, setQuranPages] = useState<number>(2);

  const todayLog = prayerLogs.find(p => p.loggedDate === selectedDate);
  const getStatus = (prayer: typeof PRAYERS[number]): PrayerStatus => todayLog?.[prayer] ?? 'missed';

  // Synth Audio Helpers
  const playClickSound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch (e) {
      console.log('Audio error:', e);
    }
  };

  const playCompletionChime = () => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const playTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
        gain.gain.setValueAtTime(0.15, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + duration);
      };

      // Play a beautiful, gentle ascending chime
      playTone(523.25, 0, 0.4); // C5
      playTone(659.25, 0.12, 0.4); // E5
      playTone(783.99, 0.24, 0.6); // G5
      playTone(1046.50, 0.36, 0.8); // C6
    } catch (e) {
      console.log('Audio error:', e);
    }
  };

  // Handlers
  const handleDateChange = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(formatLocal(d));
    setActiveDropdown(null);
  };

  const selectStatus = (prayer: typeof PRAYERS[number], status: PrayerStatus) => {
    logPrayer(selectedDate, prayer, status);
    setActiveDropdown(null);
  };

  const incrementDhikr = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Add ripple effect coordinates
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setRipples(prev => [...prev, { id: Date.now(), x, y }]);

    const nextCount = sessionDhikrCount + 1;
    setSessionDhikrCount(nextCount);
    
    // Add 1 to store's cumulative today count
    const currentTotal = todayLog?.dhikrCount ?? 0;
    logQuranDhikr(selectedDate, todayLog?.quranPagesRead ?? 0, currentTotal + 1);

    if (dhikrTarget !== 'free' && nextCount >= dhikrTarget) {
      playCompletionChime();
      setShowCompletionAlert(true);
      addXp(33); // Bonus XP for hitting Tasbih goal
      setSessionDhikrCount(0);
      setTimeout(() => setShowCompletionAlert(false), 3000);
    } else {
      playClickSound();
    }
  };

  const resetDhikrSession = () => {
    setSessionDhikrCount(0);
  };

  // Quran Logging Submission
  const handleLogQuran = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quranSurah || !quranPages || quranPages <= 0) return;
    
    logQuranEntry(selectedDate, {
      surah: quranSurah.trim(),
      verses: quranVerses.trim() || 'N/A',
      pages: Number(quranPages)
    });

    setQuranSurah('');
    setQuranVerses('');
    setQuranPages(2);
  };

  // Qada Missed Handlers
  const qadaMissed = profile.qadaMissed || { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
  
  const handleAdjustQada = (prayer: keyof typeof qadaMissed, amount: number) => {
    const currentVal = qadaMissed[prayer] || 0;
    const nextVal = Math.max(0, currentVal + amount);
    updateQadaMissed({ [prayer]: nextVal });
  };

  const handleMakeUpQada = (prayer: keyof typeof qadaMissed) => {
    const currentVal = qadaMissed[prayer] || 0;
    if (currentVal <= 0) return;
    
    // Mark completed today & decrement Qada count
    updateQadaMissed({ [prayer]: currentVal - 1 });
    logPrayer(selectedDate, prayer, 'completed_individual');
    addXp(50); // Makeup reward
    
    // Play sound and trigger confetti style effect
    playCompletionChime();
  };

  // Calculations for Today's Header Stats
  const donePrayers = PRAYERS.filter(p => getStatus(p).startsWith('completed')).length;
  const pct = Math.round((donePrayers / 5) * 100);

  // Heatmap statistics
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(); 
    d.setDate(d.getDate() - (29 - i));
    const ds = formatLocal(d);
    const log = prayerLogs.find(p => p.loggedDate === ds);
    if (!log) return 0;
    return PRAYERS.filter(p => log[p].startsWith('completed')).length;
  });

  const activeDhikrLabel = selectedDhikr === 'Custom' ? (customDhikr || 'Custom Adhkar') : selectedDhikr;

  return (
    <div className="space-y-8 pb-12 text-slate-100 max-w-5xl mx-auto px-4">
      {/* Top Banner Navigation & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-400 via-purple-300 to-amber-300 bg-clip-text text-transparent flex items-center gap-3">
            🌙 Spiritual Workspace
          </h1>
          <p className="text-slate-400 text-sm mt-1">Nurture consistency, track prayers, read Quran, and perform Dhikr.</p>
        </div>

        {/* Premium Date Selector */}
        <div className="flex items-center gap-2 bg-slate-900/60 backdrop-blur-md border border-white/10 p-1.5 rounded-xl self-start sm:self-center">
          <button 
            onClick={() => handleDateChange(-1)}
            className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-all"
            title="Previous Day"
          >
            <ChevronLeft size={16} />
          </button>
          
          <div className="relative flex items-center gap-2 px-3 font-semibold text-sm">
            <Calendar size={14} className="text-amber-400" />
            <span>
              {selectedDate === formatLocal(new Date()) 
                ? 'Today' 
                : selectedDate === formatLocal(new Date(Date.now() - 86400000))
                ? 'Yesterday'
                : new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
              }
            </span>
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>

          <button 
            onClick={() => handleDateChange(1)}
            className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-all"
            title="Next Day"
          >
            <ChevronRight size={16} />
          </button>

          {selectedDate !== formatLocal(new Date()) && (
            <button 
              onClick={() => setSelectedDate(formatLocal(new Date()))}
              className="px-2 py-1 text-xs bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/20 rounded-md transition-all ml-1"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {/* Main Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass p-5 rounded-2xl border border-white/5 relative overflow-hidden bg-gradient-to-br from-indigo-950/40 to-slate-950">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Moon size={120} />
          </div>
          <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Prayer Completion</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-extrabold text-white">{pct}%</span>
            <span className="text-slate-400 text-sm">completed</span>
          </div>
          <div className="w-full bg-slate-800/80 rounded-full h-2 mt-4 overflow-hidden border border-white/5">
            <motion.div 
              className="h-full bg-gradient-to-r from-purple-500 to-cyan-400"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
          <p className="text-xs text-slate-400 mt-3 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block"></span>
            Logged {donePrayers} of 5 daily prayers
          </p>
        </div>

        <div className="glass p-5 rounded-2xl border border-white/5 relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-950">
          <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Today's Dhikr Count</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-extrabold text-amber-400">{todayLog?.dhikrCount ?? 0}</span>
            <span className="text-slate-400 text-sm">beads logged</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-6">
            <Award size={14} className="text-amber-400" />
            <span>Earned {Math.floor((todayLog?.dhikrCount ?? 0) / 33) * 10} XP from Adhkar today</span>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl border border-white/5 relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-950">
          <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Quran Reading</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-extrabold text-violet-400">{todayLog?.quranPagesRead ?? 0}</span>
            <span className="text-slate-400 text-sm">pages read today</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-6">
            <BookOpen size={14} className="text-violet-400" />
            <span>Accumulated {todayLog?.quranLogs?.length ?? 0} session logs</span>
          </div>
        </div>
      </div>

      {/* 1. Daily Prayers Section with Interactive Dropdowns */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            🕌 Mandatory Prayers
          </h2>
          <span className="text-xs text-slate-400">Click any card to select status directly</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 relative">
          {PRAYERS.map(prayer => {
            const status = getStatus(prayer);
            const cfg = STATUS_CONFIG[status];
            const IconComponent = cfg.icon;
            const isOpen = activeDropdown === prayer;

            return (
              <div key={prayer} className="relative">
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveDropdown(isOpen ? null : prayer)}
                  className={`w-full p-4 rounded-2xl border transition-all flex flex-col items-center justify-center text-center cursor-pointer min-h-[110px] ${cfg.bgClass} ${cfg.borderClass} hover:border-white/20`}
                  style={{ boxShadow: `0 4px 20px -5px ${cfg.color}15` }}
                >
                  <span className="text-2xl mb-1 filter drop-shadow">{PRAYER_ICONS[prayer]}</span>
                  <span className="text-sm font-bold text-white">{PRAYER_TIMES[prayer]}</span>
                  
                  <div className={`mt-2 flex items-center gap-1 text-[11px] font-semibold tracking-wide ${cfg.textClass}`}>
                    <IconComponent size={12} />
                    <span>{cfg.label}</span>
                  </div>
                </motion.button>

                {/* Status Dropdown Popover */}
                <AnimatePresence>
                  {isOpen && (
                    <>
                      {/* Backdrop for click-away */}
                      <div className="fixed inset-0 z-40" onClick={() => setActiveDropdown(null)} />
                      
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-48 bg-slate-900 border border-white/10 rounded-xl shadow-2xl p-2 z-50 overflow-hidden"
                      >
                        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold px-2 py-1.5 border-b border-white/5 mb-1 text-center">
                          Select {PRAYER_TIMES[prayer]} Status
                        </div>
                        {(Object.keys(STATUS_CONFIG) as PrayerStatus[]).map(statusKey => {
                          const itemCfg = STATUS_CONFIG[statusKey];
                          const ItemIcon = itemCfg.icon;
                          const isSelected = getStatus(prayer) === statusKey;

                          return (
                            <button
                              key={statusKey}
                              onClick={() => selectStatus(prayer, statusKey)}
                              className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg transition-all text-left ${
                                isSelected 
                                  ? `${itemCfg.bgClass} ${itemCfg.textClass} font-semibold border ${itemCfg.borderClass}` 
                                  : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                              }`}
                            >
                              <span className="text-base">{PRAYER_ICONS[prayer]}</span>
                              <div className="flex-1">
                                <p className="font-semibold">{itemCfg.label}</p>
                              </div>
                              {isSelected && <Check size={12} className={itemCfg.textClass} />}
                            </button>
                          );
                        })}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Interactive Tasbih Beads (Dhikr Counter) */}
      <div className="glass p-6 rounded-2xl border border-white/5 bg-slate-950/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 flex items-center gap-2">
          {/* Sound Toggle */}
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-lg transition-all border ${soundEnabled ? 'bg-amber-500/10 border-amber-500/20 text-amber-300' : 'bg-white/5 border-white/10 text-slate-500 hover:text-slate-300'}`}
            title={soundEnabled ? 'Sound Enabled' : 'Mute Sound'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          
          <button 
            onClick={resetDhikrSession}
            className="p-2 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white rounded-lg text-slate-400 transition-all"
            title="Reset counter"
          >
            <RefreshCw size={14} />
          </button>
        </div>

        <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-2">
          📿 Tasbih Counter
        </h2>
        <p className="text-xs text-slate-400 max-w-md mb-6">Select an Adhkar preset, set your count goal, and click the bead dial to increment.</p>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Adhkar phrase list */}
          <div className="md:col-span-5 space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Select Preset Adhkar</label>
              <div className="grid grid-cols-1 gap-2 max-h-[180px] overflow-y-auto pr-1 scrollbar-thin">
                {DHIKR_PRESETS.map((preset) => {
                  const isSelected = selectedDhikr === preset.phrase;
                  return (
                    <button
                      key={preset.phrase}
                      onClick={() => {
                        setSelectedDhikr(preset.phrase);
                        setSessionDhikrCount(0);
                      }}
                      className={`w-full p-2.5 rounded-xl border text-left transition-all flex justify-between items-center ${
                        isSelected 
                          ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.08)]' 
                          : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold">{preset.phrase}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{preset.translation}</p>
                      </div>
                      {isSelected && <Check size={14} className="text-amber-400 shrink-0 ml-2" />}
                    </button>
                  );
                })}
                <button
                  onClick={() => {
                    setSelectedDhikr('Custom');
                    setSessionDhikrCount(0);
                  }}
                  className={`w-full p-2.5 rounded-xl border text-left transition-all flex justify-between items-center ${
                    selectedDhikr === 'Custom' 
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.08)]' 
                      : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div>
                    <p className="text-xs font-bold">Custom Dhikr...</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Type your own phrase</p>
                  </div>
                  {selectedDhikr === 'Custom' && <Check size={14} className="text-amber-400 shrink-0 ml-2" />}
                </button>
              </div>
            </div>

            {selectedDhikr === 'Custom' && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-1.5"
              >
                <label className="text-xs text-slate-400">Custom Phrase</label>
                <input 
                  type="text" 
                  value={customDhikr}
                  onChange={(e) => setCustomDhikr(e.target.value)}
                  placeholder="E.g., Astaghfirullaha wa atubu ilayh"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-500/50"
                />
              </motion.div>
            )}

            {/* Target Selectors */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Target Count</label>
              <div className="flex gap-2">
                {[33, 100, 'free'].map((target) => (
                  <button
                    key={target}
                    onClick={() => {
                      setDhikrTarget(target as any);
                      setSessionDhikrCount(0);
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${
                      dhikrTarget === target 
                        ? 'bg-amber-500/15 border-amber-500/30 text-amber-300' 
                        : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    {target === 'free' ? '∞ Free Run' : target}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Beads Dial Interface */}
          <div className="md:col-span-7 flex flex-col items-center justify-center py-4">
            <div className="relative">
              {/* Pulsing glow background rings */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-500/10 to-purple-600/10 blur-xl scale-110 pointer-events-none" />
              
              {/* Circular progress container */}
              <div className="w-56 h-56 rounded-full border border-white/5 bg-slate-950 flex items-center justify-center p-3 relative shadow-2xl">
                {/* SVG Progress Circle Ring */}
                {dhikrTarget !== 'free' && (
                  <svg className="absolute inset-0 w-full h-full -rotate-90">
                    <circle 
                      cx="112" 
                      cy="112" 
                      r="104" 
                      stroke="rgba(255, 255, 255, 0.03)" 
                      strokeWidth="6" 
                      fill="transparent" 
                    />
                    <motion.circle 
                      cx="112" 
                      cy="112" 
                      r="104" 
                      stroke="url(#dhikr-grad)" 
                      strokeWidth="6" 
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 104}
                      strokeDashoffset={2 * Math.PI * 104 * (1 - Math.min(1, sessionDhikrCount / (dhikrTarget as number)))}
                      transition={{ duration: 0.1, ease: 'easeOut' }}
                    />
                    <defs>
                      <linearGradient id="dhikr-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#c084fc" />
                      </linearGradient>
                    </defs>
                  </svg>
                )}

                {/* Click target main bead dial button */}
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  onClick={incrementDhikr}
                  className="w-44 h-44 rounded-full bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border border-white/10 hover:border-amber-500/30 flex flex-col items-center justify-center text-center shadow-inner relative overflow-hidden group select-none active:shadow-[inset_0_4px_15px_rgba(0,0,0,0.6)] cursor-pointer"
                >
                  {/* Subtle bead accents inside buttons */}
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.02)_0%,transparent_70%)] group-hover:bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.06)_0%,transparent_70%)] transition-colors duration-300" />
                  
                  {/* Ripples animations */}
                  {ripples.map((ripple) => (
                    <motion.span
                      key={ripple.id}
                      initial={{ scale: 0, opacity: 0.5 }}
                      animate={{ scale: 3, opacity: 0 }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      onAnimationComplete={() => setRipples(prev => prev.filter(r => r.id !== ripple.id))}
                      className="absolute bg-amber-500/20 rounded-full w-12 h-12 pointer-events-none"
                      style={{ left: ripple.x - 24, top: ripple.y - 24 }}
                    />
                  ))}

                  <span className="text-[10px] font-bold text-amber-500/70 tracking-widest uppercase mb-1 drop-shadow select-none">
                    {activeDhikrLabel.length > 18 ? `${activeDhikrLabel.slice(0, 15)}...` : activeDhikrLabel}
                  </span>
                  
                  <span className="text-4xl font-black text-white select-none font-mono">
                    {sessionDhikrCount}
                  </span>

                  {dhikrTarget !== 'free' && (
                    <span className="text-[11px] font-semibold text-slate-400 mt-1.5 select-none">
                      Target: {dhikrTarget}
                    </span>
                  )}
                  
                  <span className="text-[9px] text-slate-500 uppercase tracking-wider mt-3 font-semibold group-hover:text-amber-300/70 transition-colors select-none">
                    Tap to Count
                  </span>
                </motion.button>
              </div>

              {/* Haptic/Visual Completion Celebration Overlay overlay */}
              <AnimatePresence>
                {showCompletionAlert && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute inset-0 rounded-full bg-slate-950/90 flex flex-col items-center justify-center text-center p-4 border border-amber-500/40 z-30 pointer-events-none"
                  >
                    <Sparkles className="text-amber-400 w-10 h-10 animate-bounce mb-2" />
                    <p className="text-sm font-bold text-amber-300">Goal Attained! 🌟</p>
                    <p className="text-[10px] text-slate-300 mt-1">
                      {dhikrTarget} {activeDhikrLabel} logged.
                    </p>
                    <p className="text-[9px] text-emerald-400 font-bold mt-1.5">+33 XP awarded</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            {/* Display cumulative count */}
            <p className="text-xs text-slate-500 mt-4 text-center">
              Today's cumulative dhikr count: <span className="font-semibold text-white">{todayLog?.dhikrCount ?? 0}</span>
            </p>
          </div>
        </div>
      </div>

      {/* 3. Sunnah Checklist & Qada Manager Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Sunnah checklist card */}
        <div className="glass p-6 rounded-2xl border border-white/5 bg-gradient-to-br from-slate-900 to-slate-950">
          <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
            ✨ Sunnah & Nawafil
          </h2>
          <p className="text-xs text-slate-400 mb-5">Check off optional prayers completed today for spiritual rewards.</p>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
            {SUNNAH_PRESETS.map((sunnah) => {
              const activeSunnahs = todayLog?.sunnahPrayers || [];
              const isChecked = activeSunnahs.includes(sunnah.key);

              return (
                <div 
                  key={sunnah.key}
                  onClick={() => toggleSunnahPrayer(selectedDate, sunnah.key)}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                    isChecked 
                      ? 'bg-purple-500/10 border-purple-500/30 text-purple-300' 
                      : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${
                      isChecked 
                        ? 'bg-purple-500 border-purple-500 text-slate-950' 
                        : 'border-white/20'
                    }`}>
                      {isChecked && <Check size={12} strokeWidth={3} />}
                    </div>
                    <div>
                      <p className="text-xs font-bold">{sunnah.label}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{sunnah.time}</p>
                    </div>
                  </div>
                  
                  {isChecked && (
                    <span className="text-[10px] bg-purple-500/20 text-purple-300 font-bold px-2 py-0.5 rounded-full border border-purple-500/20">
                      +10 XP
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Qada missed prayers tracking card */}
        <div className="glass p-6 rounded-2xl border border-white/5 bg-gradient-to-br from-slate-900 to-slate-950">
          <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
            ⏳ Qada (Missed Makeups)
          </h2>
          <p className="text-xs text-slate-400 mb-5">Keep count of lifetime missed prayers, and log when you make them up.</p>

          <div className="space-y-3">
            {PRAYERS.map((prayer) => {
              const count = qadaMissed[prayer] || 0;

              return (
                <div key={prayer} className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">{PRAYER_ICONS[prayer]}</span>
                    <div>
                      <p className="text-xs font-bold text-white">{PRAYER_TIMES[prayer]} Qada</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{count} prayer{count !== 1 ? 's' : ''} left</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {/* Controls */}
                    <div className="flex items-center border border-white/10 rounded-lg overflow-hidden bg-slate-900/60">
                      <button
                        onClick={() => handleAdjustQada(prayer, -1)}
                        disabled={count <= 0}
                        className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none hover:bg-white/5 transition-all"
                        title="Decrement Count"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-white font-mono min-w-[20px] text-center">
                        {count}
                      </span>
                      <button
                        onClick={() => handleAdjustQada(prayer, 1)}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                        title="Increment Count"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    {/* Perform Makeup button */}
                    <button
                      onClick={() => handleMakeUpQada(prayer)}
                      disabled={count <= 0}
                      className="px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wide transition-all border bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/25 disabled:opacity-20 disabled:pointer-events-none uppercase"
                    >
                      Made Up
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* 4. Quran Diary logs & Input Form */}
      <div className="glass p-6 rounded-2xl border border-white/5 bg-slate-950/30">
        <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
          📖 Quran Study Diary
        </h2>
        <p className="text-xs text-slate-400 mb-6">Log Surahs read, verse indexes, and page counts to maintain your reading journal.</p>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* Input Form Column */}
          <form onSubmit={handleLogQuran} className="md:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Surah Name</label>
              <input 
                type="text" 
                required
                value={quranSurah}
                onChange={(e) => setQuranSurah(e.target.value)}
                placeholder="E.g., Al-Mulk, Al-Kahf, Ya-Sin"
                className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Verses</label>
                <input 
                  type="text" 
                  value={quranVerses}
                  onChange={(e) => setQuranVerses(e.target.value)}
                  placeholder="E.g., 1-30, 83"
                  className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Page Count</label>
                <div className="flex items-center bg-slate-900/60 border border-white/10 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => setQuranPages(p => Math.max(1, p - 1))}
                    className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="flex-1 text-center text-sm font-bold text-white font-mono">{quranPages}</span>
                  <button
                    type="button"
                    onClick={() => setQuranPages(p => p + 1)}
                    className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white"
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg shadow-purple-900/25 flex items-center justify-center gap-2"
            >
              <Save size={14} />
              <span>Log Reading Session</span>
            </button>
          </form>

          {/* Historical Logs List Column */}
          <div className="md:col-span-7 flex flex-col">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Reading Diary Feed</span>
            
            <div className="flex-1 bg-slate-900/40 border border-white/5 rounded-2xl p-4 overflow-y-auto max-h-[260px] min-h-[220px] scrollbar-thin">
              {todayLog?.quranLogs && todayLog.quranLogs.length > 0 ? (
                <div className="space-y-3">
                  {[...todayLog.quranLogs].reverse().map((log) => (
                    <div 
                      key={log.id} 
                      className="p-3 bg-slate-900/80 border border-white/5 rounded-xl flex items-center justify-between group hover:border-purple-500/20 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 font-bold text-xs select-none">
                          📖
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">Surah {log.surah}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            Verses {log.verses} • {log.pages} page{log.pages !== 1 ? 's' : ''} read
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] bg-purple-500/20 text-purple-300 font-bold px-2 py-0.5 rounded-full border border-purple-500/10">
                          +{log.pages * 15} XP
                        </span>
                        <p className="text-[9px] text-slate-500 mt-1 font-mono">
                          {new Date(log.timestamp).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
                  <BookOpen size={24} className="mb-2 opacity-30 text-purple-400" />
                  <p className="text-xs font-semibold">No readings logged for this day</p>
                  <p className="text-[10px] text-slate-500/80 max-w-[240px] mt-1">Fill out the form on the left to add a Quran journal entry.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* 5. 30-Day Heatmap Visualization */}
      <div className="glass p-6 rounded-2xl border border-white/5 bg-gradient-to-br from-slate-900 to-slate-950">
        <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
          📊 30-Day Prayer Consistency
        </h2>
        <p className="text-xs text-slate-400 mb-5">A calendar snapshot showing mandatory prayer counts over the last month.</p>
        
        <div className="flex flex-wrap gap-2">
          {last30.map((count, i) => {
            const dateObj = new Date();
            dateObj.setDate(dateObj.getDate() - (29 - i));
            const formatted = formatLocal(dateObj);
            const isSelected = selectedDate === formatted;
            
            const cellColors = [
              'bg-slate-950/80 border-white/5 text-slate-600',          // 0 prayers
              'bg-rose-500/15 border-rose-500/20 text-rose-400',       // 1 prayer
              'bg-rose-500/25 border-rose-500/35 text-rose-300',       // 2 prayers
              'bg-amber-500/20 border-amber-500/30 text-amber-300',    // 3 prayers
              'bg-purple-500/30 border-purple-500/40 text-purple-300',  // 4 prayers
              'bg-gradient-to-br from-emerald-500/30 to-cyan-500/30 border-emerald-500/40 text-emerald-200' // 5 prayers
            ];

            return (
              <button 
                key={i} 
                onClick={() => {
                  setSelectedDate(formatted);
                  setActiveDropdown(null);
                }}
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all border cursor-pointer hover:scale-105 active:scale-95 ${
                  cellColors[Math.min(count, 5)]
                } ${isSelected ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-slate-950 border-purple-400' : ''}`}
                title={`${dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}: ${count}/5 prayers`}
              >
                {count > 0 ? count : '-'}
              </button>
            );
          })}
        </div>
        
        <div className="flex flex-wrap gap-x-5 gap-y-2.5 mt-5 border-t border-white/5 pt-4 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 rounded bg-rose-500/20 border border-rose-500/30 inline-block"/>1-2 prayers</span>
          <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 rounded bg-amber-500/20 border border-amber-500/30 inline-block"/>3 prayers</span>
          <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 rounded bg-purple-500/30 border border-purple-500/40 inline-block"/>4 prayers</span>
          <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 rounded bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-cyan-500/30 inline-block"/>5 prayers 🌟</span>
        </div>
      </div>
    </div>
  );
}

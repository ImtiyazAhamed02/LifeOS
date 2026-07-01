import { ChevronLeft, ChevronRight, Trophy, Target } from 'lucide-react';
import { motion } from 'framer-motion';

interface WeeklyHeaderProps {
  weekLabel: string;
  totalDone: number;
  totalTasks: number;
  overallPct: number;
  weeklyFocus: string;
  onPrev: () => void;
  onNext: () => void;
  isCurrentWeek: boolean;
}

export function WeeklyHeader({
  weekLabel, totalDone, totalTasks, overallPct,
  weeklyFocus, onPrev, onNext, isCurrentWeek,
}: WeeklyHeaderProps) {
  const barColor =
    overallPct === 100 ? '#10b981' : overallPct >= 60 ? '#8b5cf6' : overallPct >= 30 ? '#f59e0b' : '#ef4444';

  return (
    <div className="glass p-5 rounded-2xl space-y-4">
      {/* Top row: navigation + stats */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onPrev}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all"
        >
          <ChevronLeft size={16} />
        </button>

        <div className="flex-1 text-center">
          <p className="text-sm font-bold text-white/80">{weekLabel}</p>
          {isCurrentWeek && (
            <span className="text-[10px] text-purple-400 font-medium">Current Week</span>
          )}
        </div>

        <button
          onClick={onNext}
          disabled={isCurrentWeek}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Overall progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-white/40 flex items-center gap-1.5">
            <Target size={12} className="text-purple-400" />
            Overall Progress
          </span>
          <span className="font-bold" style={{ color: barColor }}>
            {totalDone} / {totalTasks} tasks · {overallPct}%
          </span>
        </div>
        <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, #8b5cf6, ${barColor})` }}
            initial={{ width: 0 }}
            animate={{ width: `${overallPct}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Weekly focus + reward badge */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-[10px] text-white/30 uppercase tracking-wider flex-shrink-0">Weekly Focus</span>
          <span className="text-xs text-white/60 truncate font-medium">
            {weeklyFocus || 'No active goal set'}
          </span>
        </div>
        {overallPct === 100 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30"
          >
            <Trophy size={11} className="text-amber-400" />
            <span className="text-[10px] font-bold text-amber-400">Week Complete!</span>
          </motion.div>
        )}
      </div>
    </div>
  );
}

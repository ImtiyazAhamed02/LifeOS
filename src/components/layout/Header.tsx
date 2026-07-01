import { motion } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { Flame, Star, Zap, Shield, RefreshCw } from 'lucide-react';

interface HeaderProps { onReset: () => void; }

export function Header({ onReset }: HeaderProps) {
  const profile = useLifeStore(s => s.profile);
  const xpNeeded = profile.level * 1000;
  const xpPct = Math.min(100, (profile.xp / xpNeeded) * 100);

  const metrics = [
    { icon: Flame, value: `${profile.currentStreak}d`, label: 'Streak', color: '#f97316', glow: '#f9731640' },
    { icon: Star, value: `Lv.${profile.level}`, label: 'Level', color: '#f59e0b', glow: '#f59e0b40' },
    { icon: Zap, value: `${profile.xp}`, label: 'XP', color: '#8b5cf6', glow: '#8b5cf640' },
    { icon: Shield, value: `${profile.lifeScore}`, label: 'Life Score', color: '#06b6d4', glow: '#06b6d440' },
  ];

  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-white/5 bg-[#05050c]/80 backdrop-blur-xl flex-shrink-0">
      {/* XP bar */}
      <div className="flex items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-white/40">Level {profile.level} Progress</span>
            <span className="text-xs font-semibold text-purple-400">{Math.round(xpPct)}%</span>
          </div>
          <div className="w-48 h-1.5 rounded-full bg-white/5 overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg,#8b5cf6,#06b6d4)' }}
              initial={{ width: 0 }}
              animate={{ width: `${xpPct}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>

      {/* Metric pills */}
      <div className="flex items-center gap-2">
        {metrics.map(({ icon: Icon, value, label, color, glow }) => (
          <motion.div
            key={label}
            whileHover={{ scale: 1.05, y: -1 }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/6 bg-white/3 cursor-default"
            style={{ boxShadow: `0 0 10px ${glow}` }}
          >
            <Icon size={13} style={{ color }} />
            <span className="text-sm font-bold text-white">{value}</span>
            <span className="text-xs text-white/35">{label}</span>
          </motion.div>
        ))}
      </div>

      {/* Reset */}
      <button
        onClick={onReset}
        title="Reset all data"
        className="p-2 rounded-lg text-white/20 hover:text-white/60 hover:bg-white/5 transition-all"
      >
        <RefreshCw size={14} />
      </button>
    </header>
  );
}

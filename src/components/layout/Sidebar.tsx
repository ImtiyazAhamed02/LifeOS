import { motion, AnimatePresence } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import {
  LayoutDashboard, Target, CheckSquare, Zap, Moon, ShieldAlert,
  Monitor, DollarSign, BookOpen, Heart, BookMarked, Bot, Settings,
  ChevronLeft, ChevronRight, Flame, Star, AlertTriangle
} from 'lucide-react';

const NAV = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', color: '#8b5cf6' },
  { id: 'goals', icon: Target, label: 'Goals', color: '#3b82f6' },
  { id: 'tasks', icon: CheckSquare, label: 'Tasks', color: '#06b6d4' },
  { id: 'habits', icon: Zap, label: 'Habits', color: '#f59e0b' },
  { id: 'prayers', icon: Moon, label: 'Prayers', color: '#a78bfa' },
  { id: 'recovery', icon: ShieldAlert, label: 'Recovery', color: '#10b981' },
  { id: 'screentime', icon: Monitor, label: 'Screen Time', color: '#ef4444' },
  { id: 'finance', icon: DollarSign, label: 'Finance', color: '#22c55e' },
  { id: 'learning', icon: BookOpen, label: 'Learning', color: '#f97316' },
  { id: 'health', icon: Heart, label: 'Health', color: '#ec4899' },
  { id: 'journal', icon: BookMarked, label: 'Journal', color: '#8b5cf6' },
  { id: 'coach', icon: Bot, label: 'AI Coach', color: '#06b6d4' },
  { id: 'settings', icon: Settings, label: 'Settings', color: '#94a3b8' },
];

interface SidebarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  triggerEmergency: () => void;
}

export function Sidebar({ currentTab, setTab, collapsed, setCollapsed, triggerEmergency }: SidebarProps) {
  const profile = useLifeStore(s => s.profile);
  const xpNeeded = profile.level * 1000;
  const xpPct = Math.min(100, (profile.xp / xpNeeded) * 100);

  return (
    <motion.aside
      animate={{ width: collapsed ? 70 : 220 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="relative flex flex-col h-screen bg-[#07071299] border-r border-white/5 overflow-hidden flex-shrink-0"
      style={{ backdropFilter: 'blur(20px)' }}
    >
      {/* Top logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg,#8b5cf6,#06b6d4)' }}>
          <span className="text-white font-bold text-sm">D</span>
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
              <p className="font-bold text-sm text-white leading-tight">DisciplineOS</p>
              <p className="text-[10px] text-purple-400">Life Operating System</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Scrollable nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {NAV.map(({ id, icon: Icon, label, color }) => {
          const active = currentTab === id;
          return (
            <motion.button
              key={id}
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setTab(id)}
              title={collapsed ? label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200 group ${
                active
                  ? 'bg-white/10 border border-white/10'
                  : 'hover:bg-white/5'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                  active ? 'shadow-lg' : 'opacity-60 group-hover:opacity-100'
                }`}
                style={{
                  background: active ? `${color}25` : 'transparent',
                  boxShadow: active ? `0 0 12px ${color}40` : 'none',
                }}
              >
                <Icon size={16} style={{ color: active ? color : 'rgba(255,255,255,0.6)' }} />
              </div>
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                    className={`text-sm font-medium truncate ${active ? 'text-white' : 'text-white/50 group-hover:text-white/80'}`}
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
              {active && (
                <motion.div
                  layoutId="activePill"
                  className="absolute right-0 w-0.5 h-6 rounded-l-full"
                  style={{ background: color }}
                />
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Emergency SOS button */}
      <div className="px-2 pb-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={triggerEmergency}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 transition-all"
        >
          <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={15} className="text-red-400" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-xs font-semibold text-red-400">EMERGENCY SOS</motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Profile strip */}
      {!collapsed && (
        <div className="border-t border-white/5 px-3 py-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              {profile.fullName ? profile.fullName[0].toUpperCase() : 'D'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{profile.fullName || 'Disciplined Soul'}</p>
              <div className="flex items-center gap-1">
                <Star size={9} className="text-yellow-400 fill-yellow-400" />
                <p className="text-[10px] text-white/40">Level {profile.level}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Flame size={12} className="text-orange-400" />
              <span className="text-xs font-bold text-orange-400">{profile.currentStreak}</span>
            </div>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${xpPct}%` }} />
          </div>
          <p className="text-[10px] text-white/30 mt-1">{profile.xp} / {xpNeeded} XP</p>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute top-5 -right-3 w-6 h-6 rounded-full bg-[#1a1a2e] border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-purple-500/50 transition-all z-10"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </motion.aside>
  );
}

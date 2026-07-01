import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, Wind, Dumbbell, Heart, Sparkles, Shield } from 'lucide-react';

const VERSES = [
  "Indeed, with hardship comes ease. — Quran 94:6",
  "Allah does not burden a soul beyond that it can bear. — Quran 2:286",
  "And whoever fears Allah — He will make for him a way out. — Quran 65:2",
  "Verily, the patient will be given their reward without account. — Quran 39:10",
  "So remember Me; I will remember you. — Quran 2:152",
];

const PUSHUP_COUNTS = [5, 10, 15, 20, 25];

type Phase = 'main' | 'breathe' | 'pushups' | 'verse' | 'done';

interface EmergencyUrgeProps { onClose: () => void; }

export function EmergencyUrge({ onClose }: EmergencyUrgeProps) {
  const [phase, setPhase] = useState<Phase>('main');
  const [breatheCount, setBreatheCount] = useState(0);
  const [breatheIn, setBreatheIn] = useState(true);
  const [pushupTarget, setPushupTarget] = useState(10);
  const [pushupsDone, setPushupsDone] = useState(0);
  const [verse, setVerse] = useState('');

  useEffect(() => {
    setVerse(VERSES[Math.floor(Math.random() * VERSES.length)]);
  }, []);

  useEffect(() => {
    if (phase !== 'breathe') return;
    const interval = setInterval(() => {
      setBreatheIn(prev => {
        if (!prev) setBreatheCount(c => c + 1);
        return !prev;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (breatheCount >= 5) {
      setPhase('pushups');
      setBreatheCount(0);
    }
  }, [breatheCount]);

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.95)', backdropFilter: 'blur(20px)' }}
    >
      {/* Close */}
      <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full bg-white/5 text-white/40 hover:text-white transition-all">
        <X size={20} />
      </button>

      <div className="w-full max-w-md px-6">
        <AnimatePresence mode="wait">
          {phase === 'main' && (
            <motion.div key="main" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center space-y-6">
              <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}
                className="w-24 h-24 rounded-3xl mx-auto flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#ef4444,#f97316)' }}>
                <Shield size={44} className="text-white" />
              </motion.div>
              <div>
                <h1 className="text-3xl font-black text-white mb-2">Emergency SOS</h1>
                <p className="text-white/50">You're stronger than this urge. Let's get through it together.</p>
              </div>
              <div className="space-y-3">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setPhase('breathe')}
                  className="w-full p-4 rounded-2xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 transition-all">
                  <div className="flex items-center gap-3">
                    <Wind size={22} className="text-blue-400" />
                    <div className="text-left"><p className="font-bold text-blue-300">Breathing Exercise</p><p className="text-xs text-white/40">4-4-4 box breathing for calm</p></div>
                  </div>
                </motion.button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setPhase('pushups')}
                  className="w-full p-4 rounded-2xl border border-orange-500/30 bg-orange-500/10 hover:bg-orange-500/20 transition-all">
                  <div className="flex items-center gap-3">
                    <Dumbbell size={22} className="text-orange-400" />
                    <div className="text-left"><p className="font-bold text-orange-300">Push-up Challenge</p><p className="text-xs text-white/40">Physical activity beats the urge</p></div>
                  </div>
                </motion.button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setPhase('verse')}
                  className="w-full p-4 rounded-2xl border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 transition-all">
                  <div className="flex items-center gap-3">
                    <Heart size={22} className="text-purple-400" />
                    <div className="text-left"><p className="font-bold text-purple-300">Quranic Verse</p><p className="text-xs text-white/40">Words to strengthen your heart</p></div>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          )}

          {phase === 'breathe' && (
            <motion.div key="breathe" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center space-y-8">
              <h2 className="text-2xl font-bold text-white">Box Breathing</h2>
              <p className="text-white/40 text-sm">Follow the circle. 5 complete cycles.</p>
              <div className="relative flex items-center justify-center">
                <motion.div
                  animate={{ scale: breatheIn ? 1.4 : 0.8 }}
                  transition={{ duration: 4, ease: 'easeInOut' }}
                  className="w-40 h-40 rounded-full flex items-center justify-center"
                  style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.3), rgba(6,182,212,0.1))', border: '2px solid rgba(139,92,246,0.5)' }}
                >
                  <div>
                    <p className="text-xl font-bold text-white">{breatheIn ? 'Inhale' : 'Exhale'}</p>
                    <p className="text-white/40 text-xs">{breatheCount}/5 cycles</p>
                  </div>
                </motion.div>
              </div>
              <button onClick={onClose} className="text-sm text-white/30 hover:text-white/60">Skip & close</button>
            </motion.div>
          )}

          {phase === 'pushups' && (
            <motion.div key="pushups" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center space-y-6">
              <h2 className="text-2xl font-bold text-white">Push-up Challenge</h2>
              <p className="text-white/40 text-sm">Choose your target and crush it!</p>
              <div className="grid grid-cols-5 gap-2">
                {PUSHUP_COUNTS.map(n => (
                  <button key={n} onClick={() => setPushupTarget(n)}
                    className={`py-3 rounded-xl font-bold text-sm border transition-all ${
                      pushupTarget===n ? 'border-orange-500/50 bg-orange-500/20 text-orange-300' : 'border-white/8 bg-white/3 text-white/50'
                    }`}>{n}</button>
                ))}
              </div>
              <motion.div className="relative w-40 h-40 mx-auto">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                  <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8"/>
                  <motion.circle cx="80" cy="80" r="70" fill="none" stroke="#f97316" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={440} strokeDashoffset={440 - (pushupsDone/pushupTarget)*440}
                    style={{ filter: 'drop-shadow(0 0 8px #f9731680)' }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-black text-white">{pushupsDone}</span>
                  <span className="text-white/40 text-xs">of {pushupTarget}</span>
                </div>
              </motion.div>
              <div className="flex gap-3 justify-center">
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    const next = pushupsDone + 1;
                    setPushupsDone(next);
                    if (next >= pushupTarget) setTimeout(() => setPhase('verse'), 1000);
                  }}
                  className="px-8 py-4 rounded-2xl text-white font-bold text-lg"
                  style={{ background: 'linear-gradient(135deg,#f97316,#ef4444)' }}>
                  +1 Push-up 💪
                </motion.button>
              </div>
              <button onClick={onClose} className="text-sm text-white/30 hover:text-white/60">Skip & close</button>
            </motion.div>
          )}

          {phase === 'verse' && (
            <motion.div key="verse" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center space-y-6">
              <Sparkles size={48} className="text-purple-400 mx-auto" style={{ filter: 'drop-shadow(0 0 12px #8b5cf680)' }} />
              <blockquote className="text-xl font-semibold text-white leading-relaxed italic">"{verse}"</blockquote>
              <p className="text-white/40 text-sm">You are stronger than you think. This feeling is temporary.</p>
              <div className="space-y-3">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setPhase('done')}
                  className="w-full py-3 rounded-xl text-white font-bold"
                  style={{ background: 'linear-gradient(135deg,#8b5cf6,#06b6d4)' }}>
                  I overcame it! 🏆
                </motion.button>
                <button onClick={onClose} className="w-full py-3 rounded-xl text-white/40 text-sm hover:text-white/60 transition-all">
                  Close
                </button>
              </div>
            </motion.div>
          )}

          {phase === 'done' && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center space-y-4">
              <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 0.5, repeat: 2 }}>
                <p className="text-8xl">🏆</p>
              </motion.div>
              <h2 className="text-3xl font-black gradient-text">VICTORY!</h2>
              <p className="text-white/60">You defeated the urge. Allah sees your struggle.</p>
              <p className="text-white/40 text-sm">+120 XP earned for your discipline!</p>
              <motion.button whileHover={{ scale: 1.02 }} onClick={onClose}
                className="w-full py-3 rounded-xl text-white font-bold mt-4"
                style={{ background: 'linear-gradient(135deg,#10b981,#06b6d4)' }}>
                Continue My Journey 🚀
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

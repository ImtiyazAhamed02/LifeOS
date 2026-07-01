import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { ChevronRight, ChevronLeft, Sparkles, Target, Zap, Moon, Shield, DollarSign, Check, Plus, X } from 'lucide-react';
import { Auth } from '../admin/Auth';

const IDENTITIES = [
  'Disciplined Muslim', 'Elite Entrepreneur', 'Top Software Engineer',
  'Fitness Athlete', 'Financial Freedom Seeker', 'Deep Work Creator',
  'Mindful Leader', 'Academic Excellence', 'Content Creator', 'Health Optimizer'
];

const HABITS_OPTIONS = [
  'Wake up at 5am', 'Cold shower daily', 'No social media', 'Read 30 min',
  'Exercise daily', '8 hrs sleep', 'Meditate 10 min', 'No junk food',
  'Journal daily', 'Learn something new', 'Drink 3L water', 'No YouTube after 9pm'
];

const STEPS = [
  { id: 'welcome', icon: Sparkles, title: 'Welcome to DisciplineOS', subtitle: 'Your AI-powered Life Operating System' },
  { id: 'identity', icon: Target, title: 'Who do you want to become?', subtitle: 'Select your future identities' },
  { id: 'habits', icon: Zap, title: 'Pick your core habits', subtitle: 'Choose what you want to build' },
  { id: 'spirituality', icon: Moon, title: 'Spiritual baseline', subtitle: 'Set your prayer consistency goal' },
  { id: 'recovery', icon: Shield, title: 'Recovery mode', subtitle: 'Track your discipline streak' },
  { id: 'finance', icon: DollarSign, title: 'Financial snapshot', subtitle: 'Set your baseline numbers' },
];

interface OnboardingProps { onComplete: () => void; }

export function Onboarding({ onComplete }: OnboardingProps) {
  const completeOnboarding = useLifeStore(s => s.completeOnboarding);
  const [step, setStep] = useState(0);
  const [fullName, setFullName] = useState('');
  const [selectedIdentities, setSelectedIdentities] = useState<string[]>([]);
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);
  const [customGoal, setCustomGoal] = useState('');
  const [prayerConsistency, setPrayerConsistency] = useState('5');
  const [screenTimeHours, setScreenTimeHours] = useState(4);
  const [income, setIncome] = useState('');
  const [savings, setSavings] = useState('');
  const [showLogin, setShowLogin] = useState(false);

  const toggleItem = (item: string, list: string[], setList: (v: string[]) => void, max = 5) => {
    if (list.includes(item)) setList(list.filter(i => i !== item));
    else if (list.length < max) setList([...list, item]);
  };

  const handleFinish = () => {
    completeOnboarding({
      fullName: fullName || 'Disciplined Soul',
      futureIdentities: selectedIdentities,
      habits: selectedHabits,
      prayerConsistency,
      screenTimeHours,
      income: parseFloat(income) || 0,
      savings: parseFloat(savings) || 0,
      customGoal: customGoal || undefined,
    });
    onComplete();
  };

  const canProceed = () => {
    if (step === 0) return fullName.trim().length > 0;
    if (step === 1) return selectedIdentities.length > 0;
    return true;
  };

  const stepContent = [
    // Step 0 - Welcome
    <motion.div key="welcome" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="text-center mb-8">
        <motion.div
          className="w-24 h-24 rounded-3xl mx-auto mb-6 flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#8b5cf6,#06b6d4)' }}
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          <Sparkles size={40} className="text-white" />
        </motion.div>
        <p className="text-white/60 text-lg">The life operating system for the disciplined, focused, and unstoppable.</p>
      </div>
      <div>
        <label className="text-sm text-white/50 mb-2 block">What's your name?</label>
        <input
          className="input-field text-lg"
          placeholder="Enter your full name..."
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          autoFocus
        />
      </div>
      <div className="text-center pt-4 border-t border-white/5 mt-4">
        <button
          type="button"
          onClick={() => setShowLogin(true)}
          className="text-xs text-purple-400 hover:text-purple-300 hover:underline transition-all cursor-pointer"
        >
          Already have a cloud account? Sign In & Sync
        </button>
      </div>
    </motion.div>,

    // Step 1 - Identity
    <motion.div key="identity" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <p className="text-white/50 text-sm">Select up to 5 identities you want to build</p>
      <div className="grid grid-cols-2 gap-2">
        {IDENTITIES.map(id => (
          <motion.button
            key={id}
            whileTap={{ scale: 0.97 }}
            onClick={() => toggleItem(id, selectedIdentities, setSelectedIdentities)}
            className={`p-3 rounded-xl border text-sm font-medium text-left transition-all ${
              selectedIdentities.includes(id)
                ? 'border-purple-500/60 bg-purple-500/15 text-purple-300'
                : 'border-white/8 bg-white/3 text-white/60 hover:border-white/20 hover:text-white/80'
            }`}
          >
            <div className="flex items-center justify-between">
              {id}
              {selectedIdentities.includes(id) && <Check size={14} className="text-purple-400 flex-shrink-0" />}
            </div>
          </motion.button>
        ))}
      </div>
      <div>
        <input className="input-field" placeholder="Custom goal (optional)..." value={customGoal} onChange={e => setCustomGoal(e.target.value)} />
      </div>
    </motion.div>,

    // Step 2 - Habits
    <motion.div key="habits" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <p className="text-white/50 text-sm">Choose habits to build (up to 6)</p>
      <div className="grid grid-cols-2 gap-2">
        {HABITS_OPTIONS.map(h => (
          <motion.button
            key={h}
            whileTap={{ scale: 0.97 }}
            onClick={() => toggleItem(h, selectedHabits, setSelectedHabits, 6)}
            className={`p-3 rounded-xl border text-sm text-left transition-all ${
              selectedHabits.includes(h)
                ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-300'
                : 'border-white/8 bg-white/3 text-white/60 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              {h}
              {selectedHabits.includes(h) && <Check size={14} className="text-cyan-400 flex-shrink-0" />}
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>,

    // Step 3 - Spirituality
    <motion.div key="spirituality" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <label className="text-sm text-white/50 mb-3 block">How many prayers do you currently pray daily?</label>
        <div className="grid grid-cols-3 gap-2">
          {['1','2','3','4','5'].map(n => (
            <button key={n} onClick={() => setPrayerConsistency(n)}
              className={`py-3 rounded-xl border text-sm font-bold transition-all ${
                prayerConsistency === n ? 'border-purple-500/60 bg-purple-500/20 text-purple-300' : 'border-white/8 bg-white/3 text-white/50'
              }`}>
              {n} {n === '5' ? '🌟' : n === '1' ? '🌱' : ''}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="text-sm text-white/50 mb-3 block">Average daily screen time (hours): <strong className="text-white">{screenTimeHours}h</strong></label>
        <input type="range" min="1" max="12" value={screenTimeHours}
          onChange={e => setScreenTimeHours(parseInt(e.target.value))}
          className="w-full accent-purple-500" />
        <div className="flex justify-between text-xs text-white/30 mt-1">
          <span>1h (Elite)</span><span>6h (Average)</span><span>12h (High)</span>
        </div>
      </div>
    </motion.div>,

    // Step 4 - Recovery
    <motion.div key="recovery" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 text-center">
      <div className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center mb-4"
        style={{ background: 'linear-gradient(135deg,#10b981,#06b6d4)' }}>
        <Shield size={32} className="text-white" />
      </div>
      <p className="text-white/70 leading-relaxed text-sm">
        DisciplineOS AI includes a <strong className="text-green-400">private Recovery module</strong> to help you overcome destructive habits — completely confidential and encrypted.
      </p>
      <div className="glass p-4 text-left space-y-2">
        {['Track your clean streak', 'Log urges anonymously', 'Emergency SOS button', 'AI-powered support messages', 'Trigger analysis & patterns'].map(f => (
          <div key={f} className="flex items-center gap-2">
            <Check size={13} className="text-green-400 flex-shrink-0" />
            <span className="text-sm text-white/70">{f}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-white/30">All recovery data is stored locally — never uploaded.</p>
    </motion.div>,

    // Step 5 - Finance
    <motion.div key="finance" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <p className="text-white/50 text-sm">Optional: Set your baseline numbers to unlock financial forecasting</p>
      <div>
        <label className="text-sm text-white/50 mb-2 block">Monthly Income (₹)</label>
        <input className="input-field" type="number" placeholder="e.g. 50000" value={income} onChange={e => setIncome(e.target.value)} />
      </div>
      <div>
        <label className="text-sm text-white/50 mb-2 block">Current Savings / Assets (₹)</label>
        <input className="input-field" type="number" placeholder="e.g. 100000" value={savings} onChange={e => setSavings(e.target.value)} />
      </div>
      <div className="glass p-3 flex items-center gap-2">
        <Shield size={14} className="text-cyan-400" />
        <p className="text-xs text-white/40">Your financial data is stored locally on your device only.</p>
      </div>
    </motion.div>,
  ];

  const currentStep = STEPS[step];
  const Icon = currentStep.icon;

  return (
    <div className="min-h-screen bg-mesh bg-grid flex items-center justify-center p-4">
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl" style={{ background: '#8b5cf6' }} />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-8 blur-3xl" style={{ background: '#06b6d4' }} />
      </div>

      <motion.div
        className="w-full max-w-lg relative"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#8b5cf6,#06b6d4)' }}>
                <Icon size={14} className="text-white" />
              </div>
              <span className="text-xs text-white/40">Step {step + 1} of {STEPS.length}</span>
            </div>
            <span className="text-xs text-purple-400 font-medium">{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
          </div>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg,#8b5cf6,#06b6d4)' }}
              animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ duration: 0.5 }} />
          </div>
        </div>

        {/* Card */}
        <div className="glass-dark p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white mb-1">{currentStep.title}</h1>
            <p className="text-white/40 text-sm">{currentStep.subtitle}</p>
          </div>

          <div className="min-h-[300px]">
            <AnimatePresence mode="wait">
              {stepContent[step]}
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <button
              onClick={() => setStep(s => s - 1)}
              disabled={step === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/8 text-white/40 hover:text-white/70 hover:border-white/20 transition-all disabled:opacity-20 disabled:cursor-not-allowed text-sm"
            >
              <ChevronLeft size={15} /> Back
            </button>

            {step < STEPS.length - 1 ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => canProceed() && setStep(s => s + 1)}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  canProceed()
                    ? 'text-white cursor-pointer'
                    : 'text-white/30 cursor-not-allowed opacity-50'
                }`}
                style={canProceed() ? { background: 'linear-gradient(135deg,#8b5cf6,#3b82f6)' } : { background: 'rgba(255,255,255,0.05)' }}
              >
                Continue <ChevronRight size={15} />
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleFinish}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background: 'linear-gradient(135deg,#8b5cf6,#06b6d4)' }}
              >
                <Sparkles size={14} /> Launch DisciplineOS
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Login Modal */}
      <AnimatePresence>
        {showLogin && (
          <Auth 
            onSuccess={() => {
              setShowLogin(false);
              onComplete();
            }} 
            onCancel={() => setShowLogin(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

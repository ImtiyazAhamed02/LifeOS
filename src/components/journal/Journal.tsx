import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { BookMarked, Plus, Smile, Frown, Meh, Sun, Moon, Heart, Zap, Brain } from 'lucide-react';

const MOODS = [
  { id: 'happy', label: 'Happy', icon: '😊', color: '#10b981' },
  { id: 'motivated', label: 'Motivated', icon: '🔥', color: '#f97316' },
  { id: 'focused', label: 'Focused', icon: '🎯', color: '#3b82f6' },
  { id: 'calm', label: 'Calm', icon: '😌', color: '#8b5cf6' },
  { id: 'anxious', label: 'Anxious', icon: '😰', color: '#f59e0b' },
  { id: 'stressed', label: 'Stressed', icon: '😤', color: '#ef4444' },
  { id: 'sad', label: 'Sad', icon: '😢', color: '#6b7280' },
  { id: 'tired', label: 'Tired', icon: '😴', color: '#94a3b8' },
];

const JOURNAL_TYPES = [
  { id: 'morning', label: 'Morning', icon: Sun, color: '#f59e0b', prompt: 'What are your intentions for today? What are you grateful for?' },
  { id: 'night', label: 'Night', icon: Moon, color: '#8b5cf6', prompt: 'What did you accomplish today? What could you improve?' },
  { id: 'gratitude', label: 'Gratitude', icon: Heart, color: '#ec4899', prompt: 'List 3 things you are grateful to Allah for today...' },
  { id: 'urge', label: 'Urge Journal', icon: Zap, color: '#ef4444', prompt: 'Describe the urge you felt. What were you feeling before it? What will you do differently?' },
  { id: 'general', label: 'General', icon: Brain, color: '#06b6d4', prompt: 'What is on your mind right now?' },
];

export function Journal() {
  const { journals, addJournalEntry } = useLifeStore();
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState<any>('morning');
  const [mood, setMood] = useState('focused');
  const [content, setContent] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<string | null>(null);

  const activeType = JOURNAL_TYPES.find(t => t.id === type)!;
  const Icon = activeType.icon;

  const handleSave = () => {
    if (!content.trim()) return;
    addJournalEntry(type, content, mood);
    setContent('');
    setShowForm(false);
  };

  const moodColors: Record<string, string> = {
    happy: '#10b981', motivated: '#f97316', focused: '#3b82f6', calm: '#8b5cf6',
    anxious: '#f59e0b', stressed: '#ef4444', sad: '#6b7280', tired: '#94a3b8'
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title gradient-text">Journal</h1>
          <p className="text-white/40 text-sm">{journals.length} entries · Your private space</p>
        </div>
        <motion.button whileHover={{ scale: 1.04 }} onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={15} /> New Entry
        </motion.button>
      </div>

      {/* Journal type selector + form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="glass p-5 space-y-4 overflow-hidden">
            {/* Type tabs */}
            <div className="flex gap-2 flex-wrap">
              {JOURNAL_TYPES.map(t => {
                const TIcon = t.icon;
                return (
                  <button key={t.id} onClick={() => setType(t.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                      type===t.id ? 'text-white border-transparent' : 'border-white/8 bg-white/3 text-white/40'
                    }`}
                    style={type===t.id ? { background: `${t.color}25`, borderColor: `${t.color}40`, color: t.color } : {}}>
                    <TIcon size={11}/>{t.label}
                  </button>
                );
              })}
            </div>

            {/* Mood */}
            <div>
              <p className="text-xs text-white/40 mb-2">Current mood</p>
              <div className="flex flex-wrap gap-2">
                {MOODS.map(m => (
                  <button key={m.id} onClick={() => setMood(m.id)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs border transition-all ${
                      mood===m.id ? 'border-transparent text-white' : 'border-white/8 bg-white/3 text-white/40'
                    }`}
                    style={mood===m.id ? { background: `${m.color}25`, borderColor: `${m.color}40` } : {}}>
                    <span>{m.icon}</span>{m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt */}
            <p className="text-xs text-white/30 italic">Prompt: {activeType.prompt}</p>

            {/* Textarea */}
            <textarea className="input-field resize-none" rows={6}
              placeholder={`Write your ${activeType.label.toLowerCase()} journal entry...`}
              value={content} onChange={e => setContent(e.target.value)} autoFocus />

            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
              <button onClick={handleSave} className="btn-primary text-sm">Save Entry +75 XP</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Journal entries */}
      <div className="space-y-3">
        {journals.map(entry => {
          const jType = JOURNAL_TYPES.find(t => t.id === entry.type);
          const JIcon = jType?.icon || Brain;
          const isOpen = selectedEntry === entry.id;
          const moodEmoji = MOODS.find(m => m.id === entry.mood)?.icon ?? '😐';

          return (
            <motion.div key={entry.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="glass overflow-hidden">
              <div
                className="p-4 cursor-pointer"
                onClick={() => setSelectedEntry(isOpen ? null : entry.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${jType?.color ?? '#8b5cf6'}20` }}>
                    <JIcon size={16} style={{ color: jType?.color ?? '#8b5cf6' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold capitalize" style={{ color: jType?.color ?? '#8b5cf6' }}>{entry.type}</span>
                      <span className="text-xs">{moodEmoji}</span>
                      <span className="text-[10px] text-white/25">{entry.loggedDate}</span>
                    </div>
                    <p className={`text-sm text-white/70 mt-0.5 ${!isOpen ? 'truncate' : ''}`}>{entry.content}</p>
                  </div>
                </div>

                <AnimatePresence>
                  {isOpen && entry.aiReflectionAnalysis && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                      className="mt-4 p-3 rounded-xl bg-white/3 border border-purple-500/15 space-y-2">
                      <p className="text-xs font-semibold text-purple-400">✨ AI Reflection</p>
                      <p className="text-xs text-white/60">{entry.aiReflectionAnalysis.summary}</p>
                      {entry.aiReflectionAnalysis.suggestions.map((s, i) => (
                        <p key={i} className="text-xs text-white/40">→ {s}</p>
                      ))}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {entry.aiReflectionAnalysis.tags.map(tag => (
                          <span key={tag} className="badge badge-purple text-[10px]">{tag}</span>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
        {journals.length === 0 && (
          <div className="glass p-12 text-center">
            <BookMarked size={40} className="text-white/10 mx-auto mb-3" />
            <p className="text-white/30 text-sm">No journal entries yet. Start writing!</p>
          </div>
        )}
      </div>
    </div>
  );
}

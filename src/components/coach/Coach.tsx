import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { Bot, Send, Sparkles, Brain, Target, TrendingUp, Shield, Zap } from 'lucide-react';

const QUICK_PROMPTS = [
  { icon: '🎯', label: 'Analyze my goals', prompt: 'Analyze my current goals and give me actionable advice to achieve them faster.' },
  { icon: '💪', label: 'Motivate me', prompt: "I need motivation right now. Give me powerful words and a battle plan for today." },
  { icon: '🛡️', label: 'Recovery advice', prompt: 'Give me strategies to overcome destructive habits and stay on my clean streak.' },
  { icon: '📊', label: 'Life score tips', prompt: 'How can I improve my overall life discipline score this week?' },
  { icon: '🌙', label: 'Prayer tips', prompt: 'How can I become more consistent with my 5 daily prayers and spiritual routine?' },
  { icon: '💰', label: 'Finance advice', prompt: 'Give me a quick financial discipline plan for someone wanting to save more.' },
];

interface Message { role: 'user' | 'assistant'; content: string; }

const GROK_SYSTEM = `You are DisciplineOS AI Coach — a powerful, no-nonsense Islamic life coach and productivity mentor. You help users become disciplined, spiritually consistent, financially responsible, and free from destructive habits. You give practical, motivating advice. You reference Islamic wisdom when appropriate. Keep responses concise, action-oriented, and inspiring. Use bullet points and structure.`;

export function Coach() {
  const { profile, grokApiKey, habits, goals, prayerLogs, recoveryLogs, transactions } = useLifeStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Assalamualaikum ${profile.fullName.split(' ')[0] || 'Warrior'}! 👋\n\nI'm your **DisciplineOS AI Coach**, powered by Grok AI.\n\nI know your full life data — your habits, prayers, recovery streak, goals, and more. I'm here to give you **personalized, no-nonsense advice** to help you level up.\n\nAsk me anything or use the quick prompts below! 🚀`,
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const buildContext = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayPrayer = prayerLogs.find(p => p.loggedDate === today);
    const prayersDone = todayPrayer ? ['fajr','dhuhr','asr','maghrib','isha'].filter(k => (todayPrayer as any)[k]?.startsWith('completed')).length : 0;
    const totalIncome = transactions.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
    const totalExpenses = transactions.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
    return `
USER CONTEXT:
- Name: ${profile.fullName}
- Level: ${profile.level} | XP: ${profile.xp}
- Current recovery streak: ${profile.currentStreak} days
- Best recovery streak: ${profile.bestStreak} days
- Life Score: ${profile.lifeScore}
- Active goals: ${goals.filter(g=>g.status==='in_progress').map(g=>g.title).join(', ') || 'None'}
- Total habits: ${habits.length}
- Today's prayers: ${prayersDone}/5
- Total income: ₹${totalIncome.toLocaleString('en-IN')}
- Total expenses: ₹${totalExpenses.toLocaleString('en-IN')}
- Urges overcome: ${recoveryLogs.filter(r=>r.eventType==='urge_overcome').length}
- Relapses: ${recoveryLogs.filter(r=>r.eventType==='relapse').length}
`;
  };

  const sendMessage = async (userMsg: string) => {
    if (!userMsg.trim()) return;
    const newMessages: Message[] = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      if (!grokApiKey) {
        // Mock response if no API key
        setTimeout(() => {
          const mockResponses = [
            `**Great question!** Here's what I'd recommend:\n\n• **Focus on your top 1 priority** for the next 2 hours\n• Complete your prayers — they build the foundation of discipline\n• Log your habits daily to maintain momentum\n\nRemember: *"Allah does not change the condition of a people until they change what is in themselves."* — Quran 13:11\n\nYou've got this! 💪`,
            `Based on your current data, here are **3 immediate actions**:\n\n1. **Recovery**: Stay strong with your streak — every day you overcome is a victory\n2. **Prayers**: Aim for all 5 prayers today — they recenter your discipline\n3. **One goal**: Pick your most important goal and take ONE action today\n\nSmall consistent actions = massive results over time! 🎯`,
            `Here's your **personalized battle plan**:\n\n• 🌅 Morning: Prayer + journaling + cold shower\n• 🎯 Day: Deep work blocks with phone away\n• 🌙 Night: Review habits, pray Isha, sleep before midnight\n\nDiscipline is not about motivation — it's about **systems**. Build the system, and the results follow! 🚀`,
          ];
          setMessages(m => [...m, { role: 'assistant', content: mockResponses[Math.floor(Math.random() * mockResponses.length)] }]);
          setLoading(false);
        }, 1500);
        return;
      }

      const context = buildContext();
      const isGroq = grokApiKey.startsWith('gsk_');
      const apiUrl = isGroq 
        ? 'https://api.groq.com/openai/v1/chat/completions' 
        : 'https://api.x.ai/v1/chat/completions';
      
      const apiModel = isGroq 
        ? 'llama-3.3-70b-versatile' 
        : 'grok-3-mini';

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          'Authorization': `Bearer ${grokApiKey}` 
        },
        body: JSON.stringify({
          model: apiModel,
          messages: [
            { role: 'system', content: GROK_SYSTEM + '\n\n' + context },
            ...newMessages.map(m => ({ role: m.role, content: m.content }))
          ],
          max_tokens: 500,
          temperature: 0.7,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error?.message || 'API error');
      }
      const reply = data.choices?.[0]?.message?.content ?? "I couldn't process that. Try again!";
      setMessages(m => [...m, { role: 'assistant', content: reply }]);
    } catch (err: any) {
      console.error(err);
      setMessages(m => [
        ...m, 
        { 
          role: 'assistant', 
          content: `⚠️ Error: ${err?.message || "Couldn't connect to AI API. Please verify your API key in Settings!"}` 
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-4 h-full flex flex-col">
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="section-title gradient-text">AI Coach</h1>
          <p className="text-white/40 text-sm">
            Powered by {grokApiKey.startsWith('gsk_') ? 'Groq Cloud (Llama 3.3)' : 'Grok AI'} · Knows your full life data
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${grokApiKey ? 'bg-green-400' : 'bg-amber-400'}`} />
          <span className="text-xs text-white/40">{grokApiKey ? 'Live AI' : 'Demo mode'}</span>
        </div>
      </div>

      {/* Quick prompts */}
      <div className="grid grid-cols-3 gap-2 flex-shrink-0">
        {QUICK_PROMPTS.map(({ icon, label, prompt }) => (
          <motion.button key={label} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={() => sendMessage(prompt)}
            className="glass p-3 text-left text-xs font-medium text-white/60 hover:text-white hover:border-purple-500/30 transition-all rounded-xl border border-white/5">
            <span className="text-base block mb-1">{icon}</span>{label}
          </motion.button>
        ))}
      </div>

      {/* Chat area */}
      <div className="flex-1 glass p-4 overflow-y-auto space-y-4 min-h-0 max-h-96">
        {messages.map((msg, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
              msg.role === 'assistant' ? 'bg-gradient-to-br from-purple-500 to-blue-500' : 'bg-white/10'
            }`}>
              {msg.role === 'assistant' ? <Bot size={14} className="text-white" /> : <span className="text-xs">👤</span>}
            </div>
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
              msg.role === 'assistant'
                ? 'bg-white/5 border border-white/8 text-white/80'
                : 'text-white/90 border border-purple-500/30'
            }`}
              style={msg.role === 'user' ? { background: 'linear-gradient(135deg,rgba(139,92,246,0.2),rgba(59,130,246,0.15))' } : {}}>
              {msg.content}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <Bot size={14} className="text-white" />
            </div>
            <div className="flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-white/5 border border-white/8">
              {[0,1,2].map(i => (
                <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-purple-400"
                  animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="flex gap-2 flex-shrink-0">
        <input
          className="input-field flex-1"
          placeholder="Ask your AI coach anything..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
        />
        <motion.button
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={() => sendMessage(input)}
          disabled={loading || !input.trim()}
          className="w-11 h-11 rounded-xl flex items-center justify-center disabled:opacity-40 transition-all"
          style={{ background: 'linear-gradient(135deg,#8b5cf6,#3b82f6)' }}
        >
          <Send size={16} className="text-white" />
        </motion.button>
      </div>
    </div>
  );
}

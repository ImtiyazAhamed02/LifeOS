import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { DollarSign, TrendingUp, TrendingDown, Plus, Trash2, PiggyBank } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Business', 'Investment Returns', 'Gift', 'Other Income'],
  expense: ['Food', 'Transport', 'Bills', 'Shopping', 'Entertainment', 'Education', 'Health', 'Rent', 'Other'],
  investment: ['Mutual Funds', 'Stocks', 'Gold', 'Crypto', 'FD', 'PPF', 'Real Estate'],
  debt_payment: ['Loan EMI', 'Credit Card', 'Personal Loan', 'Other Debt'],
};

const COLORS = ['#8b5cf6','#3b82f6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899'];

export function Finance() {
  const { transactions, addTransaction, deleteTransaction } = useLifeStore();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<{
    type: 'income' | 'expense' | 'investment' | 'debt_payment';
    amount: string;
    category: string;
    description: string;
    transactionDate: string;
  }>({
    type: 'expense',
    amount: '',
    category: 'Food',
    description: '',
    transactionDate: ''
  });

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalInvestments = transactions.filter(t => t.type === 'investment').reduce((s, t) => s + t.amount, 0);
  const netSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  // Monthly bar chart data (last 6 months)
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5-i));
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const ym = `${year}-${month}`;
    const inc = transactions.filter(t => t.transactionDate.startsWith(ym) && t.type==='income').reduce((s,t)=>s+t.amount,0);
    const exp = transactions.filter(t => t.transactionDate.startsWith(ym) && t.type==='expense').reduce((s,t)=>s+t.amount,0);
    return { month: d.toLocaleDateString('en', { month: 'short' }), Income: inc, Expenses: exp };
  });

  // Expense by category pie
  const expByCategory = Object.entries(
    transactions.filter(t=>t.type==='expense').reduce((acc,t)=>({...acc,[t.category]:(acc[t.category]||0)+t.amount}),{} as Record<string,number>)
  ).map(([name,value])=>({name,value}));

  const handleAdd = () => {
    if (!form.amount || isNaN(parseFloat(form.amount))) return;
    addTransaction({ ...form, amount: parseFloat(form.amount) });
    setForm({ type: 'expense', amount: '', category: 'Food', description: '', transactionDate: '' });
    setShowForm(false);
  };

  const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title gradient-text">Finance</h1>
          <p className="text-white/40 text-sm">Track. Save. Grow. 💰</p>
        </div>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
          onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={15} /> Add Transaction
        </motion.button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Income', value: fmt(totalIncome), icon: TrendingUp, color: '#10b981', badge: 'badge-green' },
          { label: 'Total Expenses', value: fmt(totalExpenses), icon: TrendingDown, color: '#ef4444', badge: 'badge-red' },
          { label: 'Net Savings', value: fmt(netSavings), icon: PiggyBank, color: netSavings >= 0 ? '#06b6d4' : '#ef4444', badge: 'badge-cyan' },
          { label: 'Savings Rate', value: `${savingsRate}%`, icon: DollarSign, color: '#8b5cf6', badge: 'badge-purple' },
        ].map(({ label, value, icon: Icon, color }) => (
          <motion.div key={label} whileHover={{ y: -3 }} className="stat-card">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-white/40">{label}</p>
              <Icon size={14} style={{ color }} />
            </div>
            <p className="text-xl font-bold text-white">{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Add form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="glass p-5 space-y-3">
          <div className="grid grid-cols-4 gap-2">
            {(['income','expense','investment','debt_payment'] as const).map(t => (
              <button key={t} onClick={() => setForm(f=>({...f,type:t,category:(CATEGORIES[t])[0]}))}
                className={`py-2 rounded-xl text-xs font-medium capitalize border transition-all ${
                  form.type===t ? 'border-purple-500/50 bg-purple-500/20 text-purple-300' : 'border-white/8 bg-white/3 text-white/40'
                }`}>{t.replace('_',' ')}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input className="input-field" type="number" placeholder="Amount (₹)" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} />
            <select className="input-field" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>
              {CATEGORIES[form.type].map(c=><option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input className="input-field" placeholder="Description..." value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} />
            <input className="input-field" type="date" value={form.transactionDate} onChange={e=>setForm(f=>({...f,transactionDate:e.target.value}))} />
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={()=>setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
            <button onClick={handleAdd} className="btn-primary text-sm">Add Transaction</button>
          </div>
        </motion.div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-3 glass p-5">
          <h3 className="text-sm font-semibold text-white/70 mb-4">6-Month Overview</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={monthlyData} barGap={4}>
              <XAxis dataKey="month" tick={{fill:'rgba(255,255,255,0.3)',fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis hide />
              <Tooltip contentStyle={{background:'#0d0d1a',border:'1px solid rgba(139,92,246,0.3)',borderRadius:8,fontSize:11}}/>
              <Bar dataKey="Income" fill="#10b981" radius={[4,4,0,0]} />
              <Bar dataKey="Expenses" fill="#ef4444" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="col-span-2 glass p-5">
          <h3 className="text-sm font-semibold text-white/70 mb-2">Expenses by Category</h3>
          {expByCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={expByCategory} cx="50%" cy="50%" innerRadius={35} outerRadius={60} paddingAngle={3} dataKey="value">
                  {expByCategory.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Pie>
                <Tooltip contentStyle={{background:'#0d0d1a',border:'1px solid rgba(139,92,246,0.3)',borderRadius:8,fontSize:11}}/>
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-white/20 text-xs">No expense data yet</div>
          )}
        </div>
      </div>

      {/* Transaction list */}
      <div className="glass p-5">
        <h3 className="text-sm font-semibold text-white/70 mb-3">Recent Transactions</h3>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {transactions.slice(0,20).map(tx => (
            <div key={tx.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/3 group transition-all">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs flex-shrink-0 ${
                tx.type==='income' ? 'bg-green-500/20' : tx.type==='expense' ? 'bg-red-500/20' : 'bg-blue-500/20'
              }`}>
                {tx.type==='income'?'💰':tx.type==='expense'?'💸':tx.type==='investment'?'📈':'💳'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white/80 truncate">{tx.description || tx.category}</p>
                <p className="text-[10px] text-white/30">{tx.category} · {tx.transactionDate}</p>
              </div>
              <p className={`text-sm font-bold flex-shrink-0 ${tx.type==='income'?'text-green-400':tx.type==='expense'?'text-red-400':'text-blue-400'}`}>
                {tx.type==='income'?'+':'−'}₹{tx.amount.toLocaleString('en-IN')}
              </p>
              <button onClick={()=>deleteTransaction(tx.id)} className="p-1 text-white/10 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                <Trash2 size={12}/>
              </button>
            </div>
          ))}
          {transactions.length===0 && <p className="text-white/30 text-sm text-center py-6">No transactions yet. Start tracking!</p>}
        </div>
      </div>
    </div>
  );
}

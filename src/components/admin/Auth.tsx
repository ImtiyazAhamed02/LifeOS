import { useState } from 'react';
import { supabase } from '../../utils/supabaseClient';
import { useLifeStore } from '../../store/lifeStore';
import { Mail, Lock, LogIn, UserPlus, AlertCircle, Loader2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AuthProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function Auth({ onSuccess, onCancel }: AuthProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const setSessionUser = useLifeStore((state) => state.setSessionUser);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isSignUp) {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpErr) throw signUpErr;
        
        if (data.user) {
          await setSessionUser(data.user);
          if (onSuccess) onSuccess();
        } else {
          setError('Verification email sent! Please check your inbox.');
        }
      } else {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInErr) throw signInErr;

        if (data.user) {
          await setSessionUser(data.user);
          if (onSuccess) onSuccess();
        }
      }
    } catch (err: any) {
      setError(err.message || 'An authentication error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/80 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md p-8 overflow-hidden rounded-2xl glass border border-white/10 shadow-2xl"
      >
        {/* Close button */}
        {onCancel && (
          <button 
            onClick={onCancel}
            className="absolute top-4 right-4 text-white/40 hover:text-white/80 transition-colors p-1.5 rounded-lg hover:bg-white/5"
          >
            <X size={16} />
          </button>
        )}

        {/* Heading */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold gradient-text mb-2">
            {isSignUp ? 'Create Cloud Account' : 'Connect to Supabase'}
          </h2>
          <p className="text-xs text-white/40">
            {isSignUp 
              ? 'Back up your discipline tracker and access it from any device' 
              : 'Sign in to fetch your records and sync with the cloud database'}
          </p>
        </div>

        {/* Toggle tabs */}
        <div className="flex bg-white/5 p-1 rounded-xl mb-6">
          <button 
            type="button"
            onClick={() => { setIsSignUp(false); setError(null); }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
              !isSignUp ? 'bg-white/10 text-white shadow' : 'text-white/40 hover:text-white/60'
            }`}
          >
            <LogIn size={14} /> Sign In
          </button>
          <button 
            type="button"
            onClick={() => { setIsSignUp(true); setError(null); }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
              isSignUp ? 'bg-white/10 text-white shadow' : 'text-white/40 hover:text-white/60'
            }`}
          >
            <UserPlus size={14} /> Sign Up
          </button>
        </div>

        {/* Error Feedback */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs mb-6 ${
                error.includes('Verification') 
                  ? 'bg-blue-500/10 border-blue-500/20 text-blue-300' 
                  : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form */}
        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="text-[10px] text-white/40 uppercase tracking-wider block mb-2 font-semibold">
              Email Address
            </label>
            <div className="relative">
              <Mail size={14} className="absolute left-3.5 top-3 text-white/30" />
              <input 
                type="email" 
                required
                className="input-field pl-10 text-sm" 
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-white/40 uppercase tracking-wider block mb-2 font-semibold">
              Password
            </label>
            <div className="relative">
              <Lock size={14} className="absolute left-3.5 top-3 text-white/30" />
              <input 
                type="password" 
                required
                className="input-field pl-10 text-sm" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <motion.button 
            whileHover={{ scale: 1.01 }} 
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl text-white font-bold flex items-center justify-center gap-2 transition-all mt-6 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg,#8b5cf6,#3b82f6)' }}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                {isSignUp ? 'Creating Account...' : 'Connecting...'}
              </>
            ) : (
              <>
                {isSignUp ? <UserPlus size={16} /> : <LogIn size={16} />}
                {isSignUp ? 'Create Account' : 'Connect Sync'}
              </>
            )}
          </motion.button>
        </form>

        <p className="text-[10px] text-white/25 text-center mt-6">
          Security standard: Encrypted authentication provided securely via Supabase Auth services.
        </p>
      </motion.div>
    </div>
  );
}

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLifeStore } from '../../store/lifeStore';
import { supabase } from '../../utils/supabaseClient';
import { Auth } from './Auth';
import { Settings as SettingsIcon, Key, Database, Save, User, Trash2, CheckCircle2, LogOut, RefreshCw } from 'lucide-react';

export function Settings() {
  const { 
    profile, 
    grokApiKey, 
    supabaseUrl, 
    supabaseAnonKey, 
    isLiveSync, 
    sessionUser,
    setSessionUser,
    saveSettings, 
    updateProfile, 
    resetAllData 
  } = useLifeStore();

  const [saved, setSaved] = useState(false);
  const [apiKey, setApiKey] = useState(grokApiKey);
  const [sbUrl, setSbUrl] = useState(supabaseUrl);
  const [sbKey, setSbKey] = useState(supabaseAnonKey);
  const [liveSync, setLiveSync] = useState(isLiveSync);
  const [profileForm, setProfileForm] = useState({ fullName: profile.fullName });
  
  // Auth Modal state
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const handleSave = () => {
    saveSettings({ supabaseUrl: sbUrl, supabaseAnonKey: sbKey, grokApiKey: apiKey, isLiveSync: liveSync });
    updateProfile({ fullName: profileForm.fullName });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSignOut = async () => {
    if (window.confirm("Are you sure you want to sign out? Cloud sync will be disabled, but your data will remain locally.")) {
      await supabase.auth.signOut();
      await setSessionUser(null);
      setLiveSync(false);
    }
  };

  const handleToggleSync = (val: boolean) => {
    if (val && !sessionUser) {
      // User turned sync ON but isn't authenticated - prompt login
      setShowAuthModal(true);
    } else {
      setLiveSync(val);
    }
  };

  const handleManualSync = async () => {
    if (!sessionUser) return;
    setSyncing(true);
    try {
      const state = useLifeStore.getState();
      await setSessionUser(sessionUser); // triggers full cloud sync fetch/push
      alert("Database sync completed successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to synchronize with Supabase. Check your connection.");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6 pb-8 max-w-2xl">
      <div>
        <h1 className="section-title gradient-text">Settings</h1>
        <p className="text-white/40 text-sm">Configure DisciplineOS AI</p>
      </div>

      {/* Profile */}
      <div className="glass p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <User size={16} className="text-purple-400" />
          <h3 className="text-sm font-semibold text-white/80">Profile</h3>
        </div>
        <div>
          <label className="text-xs text-white/40 mb-2 block">Full Name</label>
          <input className="input-field" value={profileForm.fullName} onChange={e => setProfileForm(f=>({...f,fullName:e.target.value}))} />
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="stat-card">
            <p className="text-2xl font-bold gradient-text">{profile.level}</p>
            <p className="text-xs text-white/30">Level</p>
          </div>
          <div className="stat-card">
            <p className="text-2xl font-bold gradient-text">{profile.xp}</p>
            <p className="text-xs text-white/30">XP Points</p>
          </div>
          <div className="stat-card">
            <p className="text-2xl font-bold gradient-text">{profile.currentStreak}</p>
            <p className="text-xs text-white/30">Day Streak</p>
          </div>
        </div>
      </div>

      {/* Grok AI */}
      <div className="glass p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Key size={16} className="text-cyan-400" />
          <h3 className="text-sm font-semibold text-white/80">Grok AI Configuration</h3>
          <span className="badge badge-cyan ml-auto">x.ai</span>
        </div>
        <div>
          <label className="text-xs text-white/40 mb-2 block">Grok API Key</label>
          <input className="input-field font-mono text-xs" type="password" placeholder="xai-..." value={apiKey} onChange={e => setApiKey(e.target.value)} />
          <p className="text-[10px] text-white/25 mt-1">Get your key at <a href="https://console.x.ai" className="text-purple-400 hover:underline" target="_blank">console.x.ai</a>. Without a key, the app uses demo AI responses.</p>
        </div>
      </div>

      {/* Supabase */}
      <div className="glass p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Database size={16} className="text-blue-400" />
          <h3 className="text-sm font-semibold text-white/80">Supabase Cloud Sync</h3>
          <span className={`badge ml-auto ${liveSync ? 'badge-green' : 'badge-blue'}`}>
            {liveSync ? 'Live' : 'Local only'}
          </span>
        </div>

        {sessionUser ? (
          /* Logged In Info */
          <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/10 flex items-center justify-between">
            <div>
              <p className="text-xs text-white/40 uppercase font-semibold tracking-wider">Sync Connection Active</p>
              <p className="text-sm text-white/80 font-mono mt-0.5">{sessionUser.email}</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleManualSync}
                disabled={syncing}
                className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white/80 transition-all disabled:opacity-50"
                title="Force Sync Now"
              >
                <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
              </button>
              <button 
                onClick={handleSignOut}
                className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
                title="Sign Out"
              >
                <LogOut size={14} />
              </button>
            </div>
          </div>
        ) : (
          /* Logged Out Actions */
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center space-y-3">
            <p className="text-xs text-white/40">You are currently running in Local Offline Mode. Log in to backup your data.</p>
            <button 
              onClick={() => setShowAuthModal(true)}
              className="px-4 py-2 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-400 text-xs font-semibold hover:bg-blue-500/25 transition-all"
            >
              Sign In or Register
            </button>
          </div>
        )}

        <div>
          <label className="text-xs text-white/40 mb-2 block">Supabase Project URL</label>
          <input className="input-field" placeholder="https://xxxxx.supabase.co" value={sbUrl} onChange={e => setSbUrl(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-white/40 mb-2 block">Supabase Anon Key</label>
          <input className="input-field font-mono text-xs" type="password" placeholder="eyJ..." value={sbKey} onChange={e => setSbKey(e.target.value)} />
        </div>
        
        {sessionUser && (
          <div className="flex items-center gap-3 pt-2">
            <button onClick={() => handleToggleSync(!liveSync)}
              className={`relative w-10 h-5 rounded-full transition-all ${liveSync ? 'bg-green-500' : 'bg-white/10'}`}>
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${liveSync ? 'right-0.5' : 'left-0.5'}`} />
            </button>
            <span className="text-sm text-white/60">Enable cloud sync</span>
          </div>
        )}
        <p className="text-[10px] text-white/25">Your data is stored locally by default. Enable cloud sync to backup to Supabase.</p>
      </div>

      {/* Save button */}
      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
        onClick={handleSave}
        className="w-full py-3 rounded-xl text-white font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
        style={{ background: saved ? 'linear-gradient(135deg,#10b981,#06b6d4)' : 'linear-gradient(135deg,#8b5cf6,#3b82f6)' }}>
        {saved ? <><CheckCircle2 size={16}/> Saved!</> : <><Save size={16}/> Save Settings</>}
      </motion.button>

      {/* Danger zone */}
      <div className="glass p-6 border border-red-500/20">
        <h3 className="text-sm font-semibold text-red-400 mb-3 flex items-center gap-2"><Trash2 size={14}/>Danger Zone</h3>
        <p className="text-xs text-white/40 mb-4">Reset all data and return to onboarding. This cannot be undone.</p>
        <button onClick={() => {
          if (window.confirm('Are you sure? All your data will be permanently deleted.')) resetAllData();
        }} className="px-4 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-sm hover:bg-red-500/25 transition-all cursor-pointer">
          Reset All Data
        </button>
      </div>

      {/* Auth Modal Overlay */}
      <AnimatePresence>
        {showAuthModal && (
          <Auth 
            onSuccess={() => { setShowAuthModal(false); setLiveSync(true); }}
            onCancel={() => setShowAuthModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useLifeStore } from './store/lifeStore';
import { supabase } from './utils/supabaseClient';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Onboarding } from './components/onboarding/Onboarding';
import { Dashboard } from './components/dashboard/Dashboard';
import { Goals } from './components/goals/Goals';
import { Tasks } from './components/tasks/Tasks';
import { Habits } from './components/habits/Habits';
import { Prayers } from './components/prayers/Prayers';
import { Recovery } from './components/recovery/Recovery';
import { EmergencyUrge } from './components/recovery/EmergencyUrge';
import { Screentime } from './components/screentime/Screentime';
import { Finance } from './components/finance/Finance';
import { Learning } from './components/learning/Learning';
import { Health } from './components/health/Health';
import { Journal } from './components/journal/Journal';
import { Coach } from './components/coach/Coach';
import { Settings } from './components/admin/Settings';

function App() {
  const profile = useLifeStore((state) => state.profile);
  const resetAllData = useLifeStore((state) => state.resetAllData);
  const setSessionUser = useLifeStore((state) => state.setSessionUser);

  const [currentTab, setCurrentTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [emergencyActive, setEmergencyActive] = useState(false);

  // Initialize Supabase Auth listener on mount
  useEffect(() => {
    // Check for active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setSessionUser(session.user);
      }
    });

    // Listen to changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionUser(session?.user || null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [setSessionUser]);

  // If onboarding not completed, force onboarding questionnaire
  if (!profile.onboardingCompleted) {
    return <Onboarding onComplete={() => setCurrentTab('dashboard')} />;
  }

  // Active view resolver
  const renderActiveView = () => {
    switch (currentTab) {
      case 'dashboard':
        return <Dashboard setTab={setCurrentTab} triggerEmergency={() => setEmergencyActive(true)} />;
      case 'goals':
        return <Goals />;
      case 'tasks':
        return <Tasks />;
      case 'habits':
        return <Habits />;
      case 'prayers':
        return <Prayers />;
      case 'recovery':
        return <Recovery />;
      case 'screentime':
        return <Screentime />;
      case 'finance':
        return <Finance />;
      case 'learning':
        return <Learning />;
      case 'health':
        return <Health />;
      case 'journal':
        return <Journal />;
      case 'coach':
        return <Coach />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard setTab={setCurrentTab} triggerEmergency={() => setEmergencyActive(true)} />;
    }
  };

  const handleGlobalReset = () => {
    if (window.confirm("Confirm reset of all database parameters? You will re-initiate onboarding.")) {
      resetAllData();
    }
  };

  return (
    <div className="flex h-screen overflow-hidden text-white relative">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setTab={setCurrentTab} 
        collapsed={sidebarCollapsed} 
        setCollapsed={setSidebarCollapsed} 
        triggerEmergency={() => setEmergencyActive(true)}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden bg-black bg-grid-overlay">
        
        {/* Sticky top metrics banner */}
        <Header onReset={handleGlobalReset} />

        {/* Scrollable View Container */}
        <main className="flex-1 overflow-y-auto px-6 py-6 scroll-smooth">
          <div className="max-w-7xl mx-auto">
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* Full screen emergency panic overlay */}
      {emergencyActive && (
        <EmergencyUrge onClose={() => setEmergencyActive(false)} />
      )}
    </div>
  );
}

export default App;

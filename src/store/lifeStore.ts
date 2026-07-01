import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import confetti from 'canvas-confetti';
import type { 
  Profile, Goal, Task, Habit, HabitLog, PrayerLog, 
  RecoveryLog, ScreenTimeLog, FinanceTransaction, 
  LearningLog, HealthLog, JournalEntry, Achievement, 
  PrayerStatus, Milestone, QuranLog
} from '../types';
import { getInitialDemoData, formatDateStr } from '../utils/demoData';
import { supabaseSync } from '../utils/supabaseSync';
import { supabase } from '../utils/supabaseClient';

// Helper to check if a string is a valid UUID
const isUUID = (str: string) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};

// Migration helper to map old non-UUID keys to standard UUID v4s
const migrateIds = (state: any) => {
  const idMap = new Map<string, string>();
  
  const getNewId = (oldId: string) => {
    if (!oldId) return crypto.randomUUID();
    if (isUUID(oldId)) return oldId;
    if (idMap.has(oldId)) return idMap.get(oldId)!;
    const newId = crypto.randomUUID();
    idMap.set(oldId, newId);
    return newId;
  };

  // 1. Goals and milestones
  const migratedGoals = (state.goals || []).map((g: any) => {
    const newGoalId = getNewId(g.id);
    const migratedMilestones = (g.milestones || []).map((m: any) => {
      const newMId = getNewId(m.id);
      return { ...m, id: newMId, goalId: newGoalId };
    });
    return { ...g, id: newGoalId, milestones: migratedMilestones };
  });

  // 2. Tasks
  const migratedTasks = (state.tasks || []).map((t: any) => {
    const newTaskId = getNewId(t.id);
    const goalId = t.goalId ? getNewId(t.goalId) : undefined;
    const milestoneId = t.milestoneId ? getNewId(t.milestoneId) : undefined;
    return { ...t, id: newTaskId, goalId, milestoneId };
  });

  // 3. Habits
  const migratedHabits = (state.habits || []).map((h: any) => {
    const newHabitId = getNewId(h.id);
    return { ...h, id: newHabitId };
  });

  // 4. Habit logs
  const migratedHabitLogs = (state.habitLogs || []).map((l: any) => {
    const newLogId = getNewId(l.id);
    const habitId = getNewId(l.habitId);
    return { ...l, id: newLogId, habitId };
  });

  // 5. Prayer logs
  const migratedPrayerLogs = (state.prayerLogs || []).map((l: any) => {
    const newLogId = getNewId(l.id);
    return { ...l, id: newLogId };
  });

  // 6. Recovery logs
  const migratedRecoveryLogs = (state.recoveryLogs || []).map((l: any) => {
    const newLogId = getNewId(l.id);
    return { ...l, id: newLogId };
  });

  // 7. Finance transactions
  const migratedTransactions = (state.transactions || []).map((t: any) => {
    const newTxId = getNewId(t.id);
    return { ...t, id: newTxId };
  });

  // 8. Learning logs
  const migratedLearningLogs = (state.learningLogs || []).map((l: any) => {
    const newLogId = getNewId(l.id);
    return { ...l, id: newLogId };
  });

  // 9. Journal entries
  const migratedJournals = (state.journals || []).map((j: any) => {
    const newJournalId = getNewId(j.id);
    return { ...j, id: newJournalId };
  });

  return {
    goals: migratedGoals,
    tasks: migratedTasks,
    habits: migratedHabits,
    habitLogs: migratedHabitLogs,
    prayerLogs: migratedPrayerLogs,
    recoveryLogs: migratedRecoveryLogs,
    transactions: migratedTransactions,
    learningLogs: migratedLearningLogs,
    journals: migratedJournals
  };
};

interface LifeState {
  profile: Profile;
  habits: Habit[];
  habitLogs: HabitLog[];
  prayerLogs: PrayerLog[];
  goals: Goal[];
  tasks: Task[];
  screentimeLogs: ScreenTimeLog[];
  transactions: FinanceTransaction[];
  recoveryLogs: RecoveryLog[];
  learningLogs: LearningLog[];
  healthLogs: HealthLog[];
  achievements: Achievement[];
  journals: JournalEntry[];
  
  // Configurations for live syncing
  supabaseUrl: string;
  supabaseAnonKey: string;
  grokApiKey: string;
  isLiveSync: boolean;
  sessionUser: any | null;

  // Global Actions
  setSessionUser: (user: any | null) => Promise<void>;
  completeOnboarding: (data: {
    fullName: string;
    futureIdentities: string[];
    habits: string[];
    prayerConsistency: string;
    screenTimeHours: number;
    income: number;
    savings: number;
    customGoal?: string;
  }) => void;

  addXp: (amount: number) => void;
  updateProfile: (updates: Partial<Profile>) => void;
  
  // Goals Actions
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'progress'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;
  deleteGoal: (id: string) => void;

  // Tasks Actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'status'>) => void;
  toggleTask: (id: string) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  // Habits Actions
  addHabit: (title: string, frequency: 'daily' | 'weekly' | 'monthly') => void;
  toggleHabit: (habitId: string, date: string) => void;
  deleteHabit: (id: string) => void;

  // Prayer Actions
  logPrayer: (date: string, prayer: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha', status: PrayerStatus) => void;
  logQuranDhikr: (date: string, quranPages: number, dhikrCount: number) => void;
  updateQadaMissed: (updates: Partial<NonNullable<Profile['qadaMissed']>>) => void;
  logQuranEntry: (date: string, entry: Omit<QuranLog, 'id' | 'timestamp'>) => void;
  toggleSunnahPrayer: (date: string, sunnahKey: string) => void;

  // Recovery (No Porn) Actions
  logRelapse: (trigger: string, notes: string, moodBefore: string, moodAfter: string) => void;
  logUrgeOvercome: (severity: number, trigger: string, moodBefore: string, notes: string) => void;

  // Finance Actions
  addTransaction: (tx: Omit<FinanceTransaction, 'id' | 'transactionDate'> & { transactionDate?: string }) => void;
  deleteTransaction: (id: string) => void;

  // Learning Actions
  logLearning: (topic: string, activityType: 'study' | 'coding' | 'practice' | 'reading', minutes: number, source?: string, notes?: string, rating?: number) => void;

  // Health Actions
  logHealth: (date: string, updates: Partial<HealthLog>) => void;

  // Journal Actions
  addJournalEntry: (type: 'morning' | 'night' | 'gratitude' | 'urge' | 'general', content: string, mood: string) => void;

  // Settings Actions
  saveSettings: (config: { supabaseUrl: string; supabaseAnonKey: string; grokApiKey: string; isLiveSync: boolean }) => void;
  resetAllData: () => void;
}

const getXPNeededForLevel = (level: number) => level * 1000;

const canSync = (state: LifeState) => {
  return state.isLiveSync && state.sessionUser;
};

export const useLifeStore = create<LifeState>()(
  persist(
    (set, get) => ({
      // Start with clean empty state for actual usage
      profile: {
        id: 'user-1',
        username: 'disciplined_soul',
        fullName: '',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        currentStreak: 0,
        bestStreak: 0,
        level: 1,
        xp: 0,
        focusScore: 100,
        lifeScore: 100,
        futureIdentities: [],
        onboardingCompleted: false,
        qadaMissed: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
        createdAt: formatDateStr(new Date())
      },
      goals: [],
      tasks: [],
      habits: [],
      habitLogs: [],
      prayerLogs: [],
      screentimeLogs: [],
      transactions: [],
      recoveryLogs: [],
      learningLogs: [],
      healthLogs: [],
      journals: [],
      achievements: [
        { id: 'ach1', code: '30_days_prayer', title: 'Spiritual Pillar', description: 'Maintain 5 daily prayers for 30 consecutive days.', xpReward: 500, badgeIcon: 'Mosque' },
        { id: 'ach2', code: '100_study_hours', title: 'Deep Scholar', description: 'Log 100 learning and coding hours in total.', xpReward: 400, badgeIcon: 'BookOpen' },
        { id: 'ach3', code: '30_days_noporn', title: 'Pure Mindset', description: 'Keep No Porn recovery streak active for 30 days.', xpReward: 600, badgeIcon: 'Shield' },
        { id: 'ach4', code: '100_tasks_completed', title: 'Execution Machine', description: 'Complete 100 goals or daily tasks.', xpReward: 300, badgeIcon: 'CheckCircle' },
        { id: 'ach5', code: '365_days_consistency', title: 'The Chosen One', description: 'Achieve 365 days of consistent life score above 80.', xpReward: 2500, badgeIcon: 'Flame' },
      ],
      
      // Default live sync values
      supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
      supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
      grokApiKey: import.meta.env.VITE_GROK_API_KEY || '',
      isLiveSync: false,
      sessionUser: null,

      // AUTH SESSION BINDER
      setSessionUser: async (user) => {
        if (!user) {
          set({ sessionUser: null, isLiveSync: false });
          return;
        }

        set({ sessionUser: user, isLiveSync: true });

        try {
          // Fetch from Supabase
          const cloudData = await supabaseSync.fetchCloudToLocal(user.id);
          
          if (cloudData.profile) {
            // Existing cloud user - load their cloud data
            set({
              profile: cloudData.profile,
              goals: cloudData.goals,
              tasks: cloudData.tasks,
              habits: cloudData.habits,
              habitLogs: cloudData.habitLogs,
              prayerLogs: cloudData.prayerLogs,
              recoveryLogs: cloudData.recoveryLogs,
              screentimeLogs: cloudData.screentimeLogs,
              transactions: cloudData.transactions,
              learningLogs: cloudData.learningLogs,
              healthLogs: cloudData.healthLogs,
              journals: cloudData.journals
            });
          } else {
            // New cloud user - push current local data to Supabase
            const currentState = get();
            const localProfile = { ...currentState.profile, id: user.id };
            set({ profile: localProfile });
            await supabaseSync.syncLocalToCloud(user.id, { ...currentState, profile: localProfile });
          }
        } catch (err) {
          console.error("Error loading/syncing cloud data:", err);
        }
      },

      // ONBOARDING COMPLETE ACTION
      completeOnboarding: (data) => {
        const todayStr = formatDateStr(new Date());
        
        // Build initial custom tasks based on selected goals
        const newGoals: Goal[] = data.futureIdentities.map((identity) => {
          const goalId = crypto.randomUUID();
          const m: Milestone[] = [
            { id: crypto.randomUUID(), goalId: goalId, title: `Establish daily identity habits`, isCompleted: false },
            { id: crypto.randomUUID(), goalId: goalId, title: `Complete first milestone towards ${identity}`, isCompleted: false },
          ];
          return {
            id: goalId,
            title: identity,
            description: `Personalized AI roadmap milestone to become a ${identity}.`,
            targetDate: formatDateStr(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)),
            status: 'in_progress',
            progress: 0,
            milestones: m,
            createdAt: todayStr
          };
        });

        // If customGoal, add it
        if (data.customGoal) {
          const customGoalId = crypto.randomUUID();
          newGoals.push({
            id: customGoalId,
            title: data.customGoal,
            description: 'Custom self-improvement target.',
            targetDate: formatDateStr(new Date(Date.now() + 60 * 24 * 60 * 60 * 1000)),
            status: 'in_progress',
            progress: 0,
            milestones: [{ id: crypto.randomUUID(), goalId: customGoalId, title: 'Begin execution plan', isCompleted: false }],
            createdAt: todayStr
          });
        }

        // Setup base habits
        const newHabits: Habit[] = [
          { id: crypto.randomUUID(), title: 'Drink 3L Water', frequency: 'daily', streak: 0, bestStreak: 0, isCustom: false, createdAt: todayStr },
          { id: crypto.randomUUID(), title: 'Early Morning Routine', frequency: 'daily', streak: 0, bestStreak: 0, isCustom: false, createdAt: todayStr },
        ];
        
        data.habits.forEach((habitTitle) => {
          newHabits.push({
            id: crypto.randomUUID(),
            title: habitTitle,
            frequency: 'daily',
            streak: 0,
            bestStreak: 0,
            isCustom: true,
            createdAt: todayStr
          });
        });

        // Set baseline finance
        const onboardingTxs: FinanceTransaction[] = [];
        if (data.income > 0) {
          onboardingTxs.push({
            id: crypto.randomUUID(),
            type: 'income',
            amount: data.income,
            category: 'Salary',
            description: 'Baseline monthly income set during onboarding',
            transactionDate: todayStr
          });
        }
        if (data.savings > 0) {
          onboardingTxs.push({
            id: crypto.randomUUID(),
            type: 'investment',
            amount: data.savings,
            category: 'Mutual Funds',
            description: 'Baseline initial savings asset',
            transactionDate: todayStr
          });
        }

        // Set baseline health
        const onboardingHealth: HealthLog = {
          loggedDate: todayStr,
          waterIntakeMl: 0,
          stepsCount: 0,
          sleepDurationHours: 7,
          sleepQuality: 7
        };

        set((state) => {
          const nextProfile = {
            ...state.profile,
            fullName: data.fullName,
            futureIdentities: data.futureIdentities,
            onboardingCompleted: true,
            level: 1,
            xp: 100, // starting gift
          };

          const nextState = {
            profile: nextProfile,
            goals: newGoals,
            habits: newHabits,
            transactions: [...state.transactions, ...onboardingTxs],
            healthLogs: [onboardingHealth, ...state.healthLogs.filter(h => h.loggedDate !== todayStr)]
          };

          // If logged in, sync this onboarding data up to Supabase
          if (can(state)) {
            const userId = state.sessionUser.id;
            const syncedProfile = { ...nextProfile, id: userId };
            supabaseSync.syncLocalToCloud(userId, { ...nextState, profile: syncedProfile }).catch(console.error);
          }

          return nextState;
        });

        // Fire levels confetti
        confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
      },

      // XP GAMIFICATION ENGINE
      addXp: (amount) => {
        set((state) => {
          let newXp = state.profile.xp + amount;
          let currentLevel = state.profile.level;
          let levelUp = false;

          while (newXp >= getXPNeededForLevel(currentLevel)) {
            newXp -= getXPNeededForLevel(currentLevel);
            currentLevel += 1;
            levelUp = true;
          }

          if (levelUp) {
            // Trigger glorious Level Up particles!
            setTimeout(() => {
              confetti({
                particleCount: 200,
                spread: 100,
                colors: ['#8b5cf6', '#3b82f6', '#06b6d4'],
                origin: { y: 0.5 }
              });
            }, 100);
          }

          const nextProfile = {
            ...state.profile,
            level: currentLevel,
            xp: newXp
          };

          if (canSync(state)) {
            supabaseSync.upsertProfile(nextProfile).catch(console.error);
          }

          return { profile: nextProfile };
        });
      },

      updateProfile: (updates) => {
        set((state) => {
          const nextProfile = { ...state.profile, ...updates };
          if (canSync(state)) {
            supabaseSync.upsertProfile(nextProfile).catch(console.error);
          }
          return { profile: nextProfile };
        });
      },

      // GOALS ACTIONS
      addGoal: (goalData) => {
        const todayStr = formatDateStr(new Date());
        const newGoal: Goal = {
          ...goalData,
          id: crypto.randomUUID(),
          progress: 0,
          createdAt: todayStr
        };
        set((state) => {
          if (canSync(state)) {
            supabaseSync.upsertGoal(state.sessionUser.id, newGoal).catch(console.error);
          }
          return { goals: [newGoal, ...state.goals] };
        });
        get().addXp(150); // XP for setting ambitious targets!
      },

      updateGoal: (id, updates) => {
        set((state) => {
          const nextGoals = state.goals.map((g) => {
            if (g.id !== id) return g;
            const updatedGoal = { ...g, ...updates };
            
            // Recalculate progress if milestones changed
            if (updates.milestones) {
              const completedCount = updates.milestones.filter(m => m.isCompleted).length;
              updatedGoal.progress = updates.milestones.length > 0 
                ? Math.round((completedCount / updates.milestones.length) * 100)
                : 0;
            }
            return updatedGoal;
          });

          const targetGoal = nextGoals.find(g => g.id === id);
          if (targetGoal && canSync(state)) {
            supabaseSync.upsertGoal(state.sessionUser.id, targetGoal).catch(console.error);
          }

          return { goals: nextGoals };
        });
      },

      toggleMilestone: (goalId, milestoneId) => {
        set((state) => {
          let toggledMilestone: Milestone | null = null;
          const nextGoals = state.goals.map((g) => {
            if (g.id !== goalId) return g;
            const newMilestones = g.milestones.map((m) => {
              if (m.id !== milestoneId) return m;
              const nextVal = !m.isCompleted;
              if (nextVal) {
                get().addXp(100); // 100 XP per milestone hit
              }
              toggledMilestone = {
                ...m,
                isCompleted: nextVal,
                completedAt: nextVal ? formatDateStr(new Date()) : undefined
              };
              return toggledMilestone;
            });
            const completedCount = newMilestones.filter(m => m.isCompleted).length;
            const progress = newMilestones.length > 0 
              ? Math.round((completedCount / newMilestones.length) * 100)
              : 0;
            return {
              ...g,
              milestones: newMilestones,
              progress
            };
          });

          if (toggledMilestone && canSync(state)) {
            supabaseSync.upsertMilestone(toggledMilestone).catch(console.error);
            const updatedGoal = nextGoals.find(g => g.id === goalId);
            if (updatedGoal) {
              supabaseSync.upsertGoal(state.sessionUser.id, updatedGoal).catch(console.error);
            }
          }

          return { goals: nextGoals };
        });
      },

      deleteGoal: (id) => {
        set((state) => {
          if (canSync(state)) {
            supabaseSync.deleteGoal(id).catch(console.error);
          }
          return { goals: state.goals.filter(g => g.id !== id) };
        });
      },

      // TASKS ACTIONS
      addTask: (taskData) => {
        const newTask: Task = {
          ...taskData,
          id: crypto.randomUUID(),
          status: 'todo',
          createdAt: formatDateStr(new Date())
        };
        set((state) => {
          if (canSync(state)) {
            supabaseSync.upsertTask(state.sessionUser.id, newTask).catch(console.error);
          }
          return { tasks: [newTask, ...state.tasks] };
        });
        get().addXp(20);
      },

      toggleTask: (id) => {
        let xpGained = 0;
        set((state) => {
          let toggledTask: Task | null = null;
          const nextTasks = state.tasks.map((t) => {
            if (t.id !== id) return t;
            const isCompleted = t.status === 'completed';
            const newStatus = isCompleted ? 'todo' : 'completed';
            xpGained = isCompleted ? 0 : 50; // Earn 50 XP on completion
            toggledTask = {
              ...t,
              status: newStatus as any,
              completedAt: newStatus === 'completed' ? formatDateStr(new Date()) : undefined
            };
            return toggledTask;
          });

          if (toggledTask && canSync(state)) {
            supabaseSync.upsertTask(state.sessionUser.id, toggledTask).catch(console.error);
          }

          return { tasks: nextTasks };
        });
        if (xpGained > 0) get().addXp(xpGained);
      },

      deleteTask: (id) => {
        set((state) => {
          if (canSync(state)) {
            supabaseSync.deleteTask(id).catch(console.error);
          }
          return { tasks: state.tasks.filter(t => t.id !== id) };
        });
      },

      updateTask: (id, updates) => {
        set((state) => {
          let updatedTask: Task | null = null;
          const nextTasks = state.tasks.map((t) => {
            if (t.id !== id) return t;
            updatedTask = {
              ...t,
              ...updates
            };
            return updatedTask;
          });

          if (updatedTask && canSync(state)) {
            supabaseSync.upsertTask(state.sessionUser.id, updatedTask).catch(console.error);
          }

          return { tasks: nextTasks };
        });
      },

      // HABITS ACTIONS
      addHabit: (title, frequency) => {
        const newHabit: Habit = {
          id: crypto.randomUUID(),
          title,
          frequency,
          streak: 0,
          bestStreak: 0,
          isCustom: true,
          createdAt: formatDateStr(new Date())
        };
        set((state) => {
          if (canSync(state)) {
            supabaseSync.upsertHabit(state.sessionUser.id, newHabit).catch(console.error);
          }
          return { habits: [newHabit, ...state.habits] };
        });
        get().addXp(100);
      },

      toggleHabit: (habitId, date) => {
        let xpGained = 0;
        set((state) => {
          const alreadyLogged = state.habitLogs.find(
            l => l.habitId === habitId && l.loggedDate === date
          );
          
          let nextLogs = [];
          if (alreadyLogged) {
            // Uncheck habit
            nextLogs = state.habitLogs.filter(l => !(l.habitId === habitId && l.loggedDate === date));
            if (canSync(state)) {
              supabaseSync.deleteHabitLog(alreadyLogged.id).catch(console.error);
            }
          } else {
            // Check habit
            const newLog: HabitLog = {
              id: crypto.randomUUID(),
              habitId,
              loggedDate: date,
              completed: true
            };
            nextLogs = [...state.habitLogs, newLog];
            xpGained = 30; // 30 XP on habit completion!
            if (canSync(state)) {
              supabaseSync.upsertHabitLog(newLog).catch(console.error);
            }
          }

          // Recalculate streak for this habit
          const nextHabits = state.habits.map((h) => {
            if (h.id !== habitId) return h;
            
            // Calculate current streak
            let currStreak = h.streak;
            let bestStreak = h.bestStreak;

            if (!alreadyLogged) {
              currStreak += 1;
              if (currStreak > bestStreak) bestStreak = currStreak;
            } else {
              currStreak = Math.max(0, currStreak - 1);
            }

            const updatedHabit = {
              ...h,
              streak: currStreak,
              bestStreak
            };

            if (canSync(state)) {
              supabaseSync.upsertHabit(state.sessionUser.id, updatedHabit).catch(console.error);
            }

            return updatedHabit;
          });

          return {
            habitLogs: nextLogs,
            habits: nextHabits
          };
        });

        if (xpGained > 0) get().addXp(xpGained);
      },

      deleteHabit: (id) => {
        set((state) => {
          if (canSync(state)) {
            supabaseSync.deleteHabit(id).catch(console.error);
          }
          return {
            habits: state.habits.filter(h => h.id !== id),
            habitLogs: state.habitLogs.filter(l => l.habitId !== id)
          };
        });
      },

      // PRAYER LOGS ACTIONS
      logPrayer: (date, prayer, status) => {
        let xpGained = 0;
        set((state) => {
          const existingIndex = state.prayerLogs.findIndex(l => l.loggedDate === date);
          const nextLogs = [...state.prayerLogs];
          
          const isCompleted = status.startsWith('completed');
          let updatedLog: PrayerLog | null = null;
          
          if (existingIndex > -1) {
            const currentRecord = nextLogs[existingIndex];
            const wasCompleted = currentRecord[prayer]?.startsWith('completed');
            
            if (isCompleted && !wasCompleted) {
              xpGained = status === 'completed_congregation' ? 40 : 30; // extra reward for jamat!
            }
            
            updatedLog = {
              ...currentRecord,
              [prayer]: status
            };
            nextLogs[existingIndex] = updatedLog;
          } else {
            if (isCompleted) {
              xpGained = status === 'completed_congregation' ? 40 : 30;
            }
            
            updatedLog = {
              id: crypto.randomUUID(),
              loggedDate: date,
              fajr: 'missed', dhuhr: 'missed', asr: 'missed', maghrib: 'missed', isha: 'missed',
              quranPagesRead: 0,
              dhikrCount: 0,
              [prayer]: status
            };
            nextLogs.push(updatedLog);
          }

          if (updatedLog && canSync(state)) {
            supabaseSync.upsertPrayerLog(state.sessionUser.id, updatedLog).catch(console.error);
          }

          return { prayerLogs: nextLogs };
        });

        if (xpGained > 0) get().addXp(xpGained);
      },

      logQuranDhikr: (date, quranPages, dhikrCount) => {
        set((state) => {
          const existingIndex = state.prayerLogs.findIndex(l => l.loggedDate === date);
          const nextLogs = [...state.prayerLogs];
          
          let xpReward = 0;
          let updatedLog: PrayerLog | null = null;

          if (existingIndex > -1) {
            const record = nextLogs[existingIndex];
            const diffQuran = quranPages - record.quranPagesRead;
            const diffDhikr = dhikrCount - record.dhikrCount;

            if (diffQuran > 0) xpReward += diffQuran * 15;
            if (diffDhikr > 0) xpReward += Math.floor(diffDhikr / 33) * 10;

            updatedLog = {
              ...record,
              quranPagesRead: quranPages,
              dhikrCount
            };
            nextLogs[existingIndex] = updatedLog;
          } else {
            xpReward += quranPages * 15 + Math.floor(dhikrCount / 33) * 10;
            updatedLog = {
              id: crypto.randomUUID(),
              loggedDate: date,
              fajr: 'missed', dhuhr: 'missed', asr: 'missed', maghrib: 'missed', isha: 'missed',
              quranPagesRead: quranPages,
              dhikrCount
            };
            nextLogs.push(updatedLog);
          }

          if (updatedLog && canSync(state)) {
            supabaseSync.upsertPrayerLog(state.sessionUser.id, updatedLog).catch(console.error);
          }

          if (xpReward > 0) {
            setTimeout(() => get().addXp(xpReward), 10);
          }

          return { prayerLogs: nextLogs };
        });
      },

      updateQadaMissed: (updates) => {
        set((state) => {
          const currentQada = state.profile.qadaMissed || { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
          const nextProfile = {
            ...state.profile,
            qadaMissed: {
              ...currentQada,
              ...updates
            }
          };
          if (canSync(state)) {
            supabaseSync.upsertProfile(nextProfile).catch(console.error);
          }
          return { profile: nextProfile };
        });
      },

      logQuranEntry: (date, entry) => {
        const newLog: QuranLog = {
          ...entry,
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString()
        };
        set((state) => {
          const existingIndex = state.prayerLogs.findIndex(l => l.loggedDate === date);
          const nextLogs = [...state.prayerLogs];
          let updatedLog: PrayerLog;

          if (existingIndex > -1) {
            const record = nextLogs[existingIndex];
            const logs = record.quranLogs || [];
            const newLogs = [...logs, newLog];
            const newPagesRead = record.quranPagesRead + entry.pages;
            
            updatedLog = {
              ...record,
              quranPagesRead: newPagesRead,
              quranLogs: newLogs
            };
            nextLogs[existingIndex] = updatedLog;
          } else {
            updatedLog = {
              id: crypto.randomUUID(),
              loggedDate: date,
              fajr: 'missed', dhuhr: 'missed', asr: 'missed', maghrib: 'missed', isha: 'missed',
              quranPagesRead: entry.pages,
              dhikrCount: 0,
              quranLogs: [newLog]
            };
            nextLogs.push(updatedLog);
          }

          if (canSync(state)) {
            supabaseSync.upsertPrayerLog(state.sessionUser.id, updatedLog).catch(console.error);
          }

          return { prayerLogs: nextLogs };
        });

        // XP for reading Quran (e.g. 15 XP per page)
        get().addXp(entry.pages * 15);
      },

      toggleSunnahPrayer: (date, sunnahKey) => {
        set((state) => {
          const existingIndex = state.prayerLogs.findIndex(l => l.loggedDate === date);
          const nextLogs = [...state.prayerLogs];
          let updatedLog: PrayerLog;

          if (existingIndex > -1) {
            const record = nextLogs[existingIndex];
            const sunnah = record.sunnahPrayers || [];
            const newSunnah = sunnah.includes(sunnahKey)
              ? sunnah.filter(k => k !== sunnahKey)
              : [...sunnah, sunnahKey];
            
            updatedLog = {
              ...record,
              sunnahPrayers: newSunnah
            };
            nextLogs[existingIndex] = updatedLog;
          } else {
            updatedLog = {
              id: crypto.randomUUID(),
              loggedDate: date,
              fajr: 'missed', dhuhr: 'missed', asr: 'missed', maghrib: 'missed', isha: 'missed',
              quranPagesRead: 0,
              dhikrCount: 0,
              sunnahPrayers: [sunnahKey]
            };
            nextLogs.push(updatedLog);
          }

          if (canSync(state)) {
            supabaseSync.upsertPrayerLog(state.sessionUser.id, updatedLog).catch(console.error);
          }

          return { prayerLogs: nextLogs };
        });

        // Reward minor XP for Sunnah prayer (e.g. 10 XP)
        get().addXp(10);
      },

      // NO PORN RECOVERY MODULE
      logRelapse: (trigger, notes, moodBefore, moodAfter) => {
        const todayStr = new Date().toISOString();
        const newLog: RecoveryLog = {
          id: crypto.randomUUID(),
          eventType: 'relapse',
          triggerFactor: trigger,
          moodBefore,
          moodAfter,
          notes,
          createdAt: todayStr
        };

        set((state) => {
          const nextProfile = {
            ...state.profile,
            currentStreak: 0 // Reset current recovery streak!
          };

          if (canSync(state)) {
            supabaseSync.upsertRecoveryLog(state.sessionUser.id, newLog).catch(console.error);
            supabaseSync.upsertProfile(nextProfile).catch(console.error);
          }

          return {
            recoveryLogs: [newLog, ...state.recoveryLogs],
            profile: nextProfile
          };
        });
      },

      logUrgeOvercome: (severity, trigger, moodBefore, notes) => {
        const todayStr = new Date().toISOString();
        const newLog: RecoveryLog = {
          id: crypto.randomUUID(),
          eventType: 'urge_overcome',
          severity,
          triggerFactor: trigger,
          moodBefore,
          moodAfter: 'focused',
          notes,
          createdAt: todayStr
        };

        set((state) => {
          const nextProfile = {
            ...state.profile,
            currentStreak: state.profile.currentStreak + 1,
            bestStreak: Math.max(state.profile.bestStreak, state.profile.currentStreak + 1)
          };

          if (canSync(state)) {
            supabaseSync.upsertRecoveryLog(state.sessionUser.id, newLog).catch(console.error);
            supabaseSync.upsertProfile(nextProfile).catch(console.error);
          }

          return {
            recoveryLogs: [newLog, ...state.recoveryLogs],
            profile: nextProfile
          };
        });
        
        get().addXp(120); // Big reward for defeating the dark urge!
      },

      // FINANCE TRACKING ACTIONS
      addTransaction: (txData) => {
        const newTx: FinanceTransaction = {
          ...txData,
          id: crypto.randomUUID(),
          transactionDate: txData.transactionDate || formatDateStr(new Date())
        };
        set((state) => {
          if (canSync(state)) {
            supabaseSync.upsertTransaction(state.sessionUser.id, newTx).catch(console.error);
          }
          return {
            transactions: [newTx, ...state.transactions]
          };
        });
        // Earn minor discipline XP for tracking finance
        get().addXp(15);
      },

      deleteTransaction: (id) => {
        set((state) => {
          if (canSync(state)) {
            supabaseSync.deleteTransaction(id).catch(console.error);
          }
          return {
            transactions: state.transactions.filter(t => t.id !== id)
          };
        });
      },

      // LEARNING ACTIONS
      logLearning: (topic, activityType, minutes, source, notes, rating) => {
        const newLog: LearningLog = {
          id: crypto.randomUUID(),
          topic,
          activityType,
          durationMinutes: minutes,
          sourceName: source || 'Self-study',
          notes,
          rating,
          createdAt: new Date().toISOString()
        };
        set((state) => {
          if (canSync(state)) {
            supabaseSync.upsertLearningLog(state.sessionUser.id, newLog).catch(console.error);
          }
          return {
            learningLogs: [newLog, ...state.learningLogs]
          };
        });
        
        // 2 XP per minute learned
        get().addXp(minutes * 2);
      },

      // HEALTH & SLEEP ACTIONS
      logHealth: (date, updates) => {
        set((state) => {
          const index = state.healthLogs.findIndex(h => h.loggedDate === date);
          const nextHealth = [...state.healthLogs];
          let updatedLog: HealthLog;

          if (index > -1) {
            updatedLog = {
              ...nextHealth[index],
              ...updates
            };
            nextHealth[index] = updatedLog;
          } else {
            updatedLog = {
              loggedDate: date,
              ...updates
            };
            nextHealth.push(updatedLog);
          }

          if (canSync(state)) {
            supabaseSync.upsertHealthLog(state.sessionUser.id, updatedLog).catch(console.error);
          }

          return { healthLogs: nextHealth };
        });
        get().addXp(15);
      },

      // JOURNAL LOGGING ACTIONS (Mock AI Reflections analysis)
      addJournalEntry: (type, content, mood) => {
        const todayStr = formatDateStr(new Date());
        
        // Mock sentiment analyzer output
        const summaries = {
          morning: "Focusing thoughts on daily objectives and maintaining strict routines.",
          night: "Reflecting on achievements, productivity, and sleep quality.",
          gratitude: "Grateful for energy levels, spiritual safety, and cognitive clarity.",
          urge: "Coping with active urge by journaling triggers and strengthening willpower.",
          general: "Expressing thoughts regarding career tracks, project structure, and focus."
        };

        const mockAnalysis = {
          summary: summaries[type],
          sentimentScore: mood === 'happy' || mood === 'focused' || mood === 'motivated' ? 0.8 : -0.2,
          suggestions: [
            "Nice self-reflection. Focus on incremental progress.",
            "Write three actionable micro-tasks for tomorrow."
          ],
          tags: [type, mood, 'discipline']
        };

        const newJournal: JournalEntry = {
          id: crypto.randomUUID(),
          loggedDate: todayStr,
          type,
          content,
          mood,
          aiSentiment: mockAnalysis.sentimentScore > 0 ? 'positive' : 'neutral',
          aiReflectionAnalysis: mockAnalysis
        };

        set((state) => {
          if (canSync(state)) {
            supabaseSync.upsertJournalEntry(state.sessionUser.id, newJournal).catch(console.error);
          }
          return {
            journals: [newJournal, ...state.journals.filter(j => !(j.loggedDate === todayStr && j.type === type))]
          };
        });

        get().addXp(75); // Reflecting is highly disciplined!
      },

      saveSettings: (config) => {
        set(() => ({
          supabaseUrl: config.supabaseUrl,
          supabaseAnonKey: config.supabaseAnonKey,
          grokApiKey: config.grokApiKey,
          isLiveSync: config.isLiveSync
        }));
      },

      resetAllData: () => {
        // Reset everything back to blank onboarding status
        set(() => ({
          profile: {
            id: 'user-1',
            username: 'disciplined_soul',
            fullName: '',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
            currentStreak: 0,
            bestStreak: 0,
            level: 1,
            xp: 0,
            focusScore: 100,
            lifeScore: 100,
            futureIdentities: [],
            onboardingCompleted: false,
            qadaMissed: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
            createdAt: formatDateStr(new Date())
          },
          goals: [],
          tasks: [],
          habits: [],
          habitLogs: [],
          prayerLogs: [],
          screentimeLogs: [],
          transactions: [],
          recoveryLogs: [],
          learningLogs: [],
          healthLogs: [],
          journals: [],
          supabaseUrl: '',
          supabaseAnonKey: '',
          grokApiKey: '',
          isLiveSync: false,
          sessionUser: null
        }));
      }
    }),
    {
      name: 'discipline-os-store', // persist in localStorage
      merge: (persistedState: unknown, currentState: LifeState): LifeState => {
        const persisted = persistedState as Partial<LifeState> | null;
        if (!persisted) return currentState;

        // Perform standard state merge
        const baseMerged = {
          ...currentState,
          ...persisted,
          supabaseUrl: persisted.supabaseUrl || currentState.supabaseUrl,
          supabaseAnonKey: persisted.supabaseAnonKey || currentState.supabaseAnonKey,
          grokApiKey: persisted.grokApiKey || currentState.grokApiKey,
          isLiveSync: persisted.isLiveSync !== undefined ? persisted.isLiveSync : currentState.isLiveSync,
          sessionUser: persisted.sessionUser || currentState.sessionUser
        };

        // Silently migrate old local non-UUID ids to standard UUIDs for DB compatibility
        const migrated = migrateIds(baseMerged);
        
        return {
          ...baseMerged,
          ...migrated
        };
      }
    }
  )
);

// Helper function to check if sync is active and valid (avoiding ts self-reference)
function can(state: LifeState) {
  return state.isLiveSync && state.sessionUser;
}

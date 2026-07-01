import { supabase } from './supabaseClient';
import type { 
  Profile, Goal, Milestone, Task, Habit, HabitLog, 
  PrayerLog, RecoveryLog, ScreenTimeLog, FinanceTransaction, 
  LearningLog, HealthLog, JournalEntry 
} from '../types';

// ====================================================================
// DATA MAPPINGS: LOCAL (camelCase) <-> DATABASE (snake_case)
// ====================================================================

export const mapProfileToDB = (profile: Profile) => ({
  id: profile.id,
  username: profile.username || 'disciplined_soul',
  full_name: profile.fullName,
  avatar_url: profile.avatarUrl,
  current_streak: profile.currentStreak,
  best_streak: profile.bestStreak,
  level: profile.level,
  xp: profile.xp,
  focus_score: profile.focusScore,
  life_score: profile.lifeScore,
  future_identities: profile.futureIdentities,
  onboarding_completed: profile.onboardingCompleted,
  created_at: profile.createdAt ? new Date(profile.createdAt).toISOString() : new Date().toISOString()
});

export const mapDBToProfile = (db: any): Profile => ({
  id: db.id,
  username: db.username,
  fullName: db.full_name || '',
  avatarUrl: db.avatar_url || '',
  currentStreak: db.current_streak || 0,
  bestStreak: db.best_streak || 0,
  level: db.level || 1,
  xp: db.xp || 0,
  focusScore: db.focus_score || 100,
  lifeScore: db.life_score || 100,
  futureIdentities: db.future_identities || [],
  onboardingCompleted: db.onboarding_completed || false,
  createdAt: db.created_at ? db.created_at.split('T')[0] : ''
});

export const mapGoalToDB = (goal: Goal, userId: string) => ({
  id: goal.id,
  user_id: userId,
  title: goal.title,
  description: goal.description || null,
  target_date: goal.targetDate || null,
  status: goal.status,
  progress: goal.progress,
  ai_roadmap: goal.aiRoadmap || {},
  created_at: goal.createdAt ? new Date(goal.createdAt).toISOString() : new Date().toISOString()
});

export const mapDBToGoal = (db: any, milestones: Milestone[] = []): Goal => ({
  id: db.id,
  title: db.title,
  description: db.description || '',
  targetDate: db.target_date || '',
  status: db.status || 'in_progress',
  progress: db.progress ? parseFloat(db.progress) : 0,
  aiRoadmap: db.ai_roadmap || undefined,
  createdAt: db.created_at ? db.created_at.split('T')[0] : '',
  milestones
});

export const mapMilestoneToDB = (milestone: Milestone) => ({
  id: milestone.id,
  goal_id: milestone.goalId,
  title: milestone.title,
  description: milestone.description || null,
  due_date: milestone.dueDate || null,
  is_completed: milestone.isCompleted,
  completed_at: milestone.completedAt ? new Date(milestone.completedAt).toISOString() : null
});

export const mapDBToMilestone = (db: any): Milestone => ({
  id: db.id,
  goalId: db.goal_id,
  title: db.title,
  description: db.description || '',
  dueDate: db.due_date || '',
  isCompleted: db.is_completed || false,
  completedAt: db.completed_at ? db.completed_at.split('T')[0] : undefined
});

export const mapTaskToDB = (task: Task, userId: string) => ({
  id: task.id,
  user_id: userId,
  goal_id: task.goalId || null,
  milestone_id: task.milestoneId || null,
  title: task.title,
  description: task.description || null,
  status: task.status,
  priority: task.priority,
  category: task.category,
  due_date: task.dueDate || null,
  recurrence: task.recurrence,
  sub_tasks: task.subTasks || [],
  completed_at: task.completedAt ? new Date(task.completedAt).toISOString() : null,
  created_at: task.createdAt ? new Date(task.createdAt).toISOString() : new Date().toISOString()
});

export const mapDBToTask = (db: any): Task => ({
  id: db.id,
  goalId: db.goal_id || undefined,
  milestoneId: db.milestone_id || undefined,
  title: db.title,
  description: db.description || '',
  status: db.status || 'todo',
  priority: db.priority || 'medium',
  category: db.category || 'general',
  dueDate: db.due_date || '',
  recurrence: db.recurrence || 'none',
  subTasks: db.sub_tasks || [],
  completedAt: db.completed_at ? db.completed_at.split('T')[0] : undefined,
  createdAt: db.created_at ? db.created_at.split('T')[0] : ''
});

export const mapHabitToDB = (habit: Habit, userId: string) => ({
  id: habit.id,
  user_id: userId,
  title: habit.title,
  description: habit.description || null,
  frequency: habit.frequency,
  streak: habit.streak,
  best_streak: habit.bestStreak,
  is_custom: habit.isCustom,
  created_at: habit.createdAt ? new Date(habit.createdAt).toISOString() : new Date().toISOString()
});

export const mapDBToHabit = (db: any): Habit => ({
  id: db.id,
  title: db.title,
  description: db.description || '',
  frequency: db.frequency || 'daily',
  streak: db.streak || 0,
  bestStreak: db.best_streak || 0,
  isCustom: db.is_custom || false,
  createdAt: db.created_at ? db.created_at.split('T')[0] : ''
});

export const mapHabitLogToDB = (log: HabitLog) => ({
  id: log.id,
  habit_id: log.habitId,
  logged_date: log.loggedDate,
  completed: log.completed
});

export const mapDBToHabitLog = (db: any): HabitLog => ({
  id: db.id,
  habitId: db.habit_id,
  loggedDate: db.logged_date,
  completed: db.completed
});

export const mapPrayerLogToDB = (log: PrayerLog, userId: string) => ({
  id: log.id,
  user_id: userId,
  logged_date: log.loggedDate,
  fajr: log.fajr,
  dhuhr: log.dhuhr,
  asr: log.asr,
  maghrib: log.maghrib,
  isha: log.isha,
  quran_pages_read: log.quranPagesRead,
  dhikr_count: log.dhikrCount
});

export const mapDBToPrayerLog = (db: any): PrayerLog => ({
  id: db.id,
  loggedDate: db.logged_date,
  fajr: db.fajr || 'missed',
  dhuhr: db.dhuhr || 'missed',
  asr: db.asr || 'missed',
  maghrib: db.maghrib || 'missed',
  isha: db.isha || 'missed',
  quranPagesRead: db.quran_pages_read || 0,
  dhikrCount: db.dhikr_count || 0
});

export const mapRecoveryLogToDB = (log: RecoveryLog, userId: string) => ({
  id: log.id,
  user_id: userId,
  event_type: log.eventType,
  severity: log.severity || null,
  trigger_factor: log.triggerFactor || null,
  mood_before: log.moodBefore || null,
  mood_after: log.moodAfter || null,
  notes: log.notes || null,
  created_at: log.createdAt ? new Date(log.createdAt).toISOString() : new Date().toISOString()
});

export const mapDBToRecoveryLog = (db: any): RecoveryLog => ({
  id: db.id,
  eventType: db.event_type || 'relapse',
  severity: db.severity || undefined,
  triggerFactor: db.trigger_factor || '',
  moodBefore: db.mood_before || '',
  moodAfter: db.mood_after || '',
  notes: db.notes || '',
  createdAt: db.created_at ? db.created_at.split('T')[0] : ''
});

export const mapScreenTimeLogToDB = (log: ScreenTimeLog, userId: string) => ({
  id: log.id,
  user_id: userId,
  logged_date: log.loggedDate,
  app_name: log.appName,
  duration_minutes: log.durationMinutes,
  category: log.category
});

export const mapDBToScreenTimeLog = (db: any): ScreenTimeLog => ({
  id: db.id,
  loggedDate: db.logged_date,
  appName: db.app_name,
  durationMinutes: db.duration_minutes,
  category: db.category || 'distraction'
});

export const mapTransactionToDB = (tx: FinanceTransaction, userId: string) => ({
  id: tx.id,
  user_id: userId,
  type: tx.type,
  amount: tx.amount,
  category: tx.category,
  description: tx.description || null,
  transaction_date: tx.transactionDate
});

export const mapDBToTransaction = (db: any): FinanceTransaction => ({
  id: db.id,
  type: db.type || 'expense',
  amount: db.amount ? parseFloat(db.amount) : 0,
  category: db.category || 'general',
  description: db.description || '',
  transactionDate: db.transaction_date
});

export const mapLearningLogToDB = (log: LearningLog, userId: string) => ({
  id: log.id,
  user_id: userId,
  topic: log.topic,
  activity_type: log.activityType,
  duration_minutes: log.durationMinutes,
  source_name: log.sourceName || null,
  notes: log.notes || null,
  productivity_rating: log.rating || null,
  created_at: log.createdAt ? new Date(log.createdAt).toISOString() : new Date().toISOString()
});

export const mapDBToLearningLog = (db: any): LearningLog => ({
  id: db.id,
  topic: db.topic,
  activityType: db.activity_type || 'study',
  durationMinutes: db.duration_minutes || 0,
  sourceName: db.source_name || '',
  notes: db.notes || '',
  rating: db.productivity_rating || undefined,
  createdAt: db.created_at ? db.created_at.split('T')[0] : ''
});

export const mapHealthLogToDB = (log: HealthLog, userId: string) => ({
  user_id: userId,
  logged_date: log.loggedDate,
  weight_kg: log.weightKg || null,
  calories_consumed: log.caloriesConsumed || null,
  water_intake_ml: log.waterIntakeMl || null,
  steps_count: log.stepsCount || null,
  sleep_duration_hours: log.sleepDurationHours || null,
  sleep_quality: log.sleepQuality || null,
  sleep_start: log.sleepStart ? new Date(log.sleepStart).toISOString() : null,
  sleep_end: log.sleepEnd ? new Date(log.sleepEnd).toISOString() : null
});

export const mapDBToHealthLog = (db: any): HealthLog => ({
  loggedDate: db.logged_date,
  weightKg: db.weight_kg ? parseFloat(db.weight_kg) : undefined,
  caloriesConsumed: db.calories_consumed || undefined,
  waterIntakeMl: db.water_intake_ml || undefined,
  stepsCount: db.steps_count || undefined,
  sleepDurationHours: db.sleep_duration_hours ? parseFloat(db.sleep_duration_hours) : undefined,
  sleepQuality: db.sleep_quality || undefined,
  sleepStart: db.sleep_start || undefined,
  sleepEnd: db.sleep_end || undefined
});

export const mapJournalToDB = (entry: JournalEntry, userId: string) => ({
  id: entry.id,
  user_id: userId,
  logged_date: entry.loggedDate,
  type: entry.type,
  content: entry.content,
  mood: entry.mood,
  ai_sentiment: entry.aiSentiment || null,
  ai_reflection_analysis: entry.aiReflectionAnalysis || {}
});

export const mapDBToJournal = (db: any): JournalEntry => ({
  id: db.id,
  loggedDate: db.logged_date,
  type: db.type || 'general',
  content: db.content || '',
  mood: db.mood || 'focused',
  aiSentiment: db.ai_sentiment || undefined,
  aiReflectionAnalysis: db.ai_reflection_analysis || undefined
});

// ====================================================================
// SYNC ACTIONS (CRUD API OPERATIONS)
// ====================================================================

export const supabaseSync = {
  // Profiles
  async upsertProfile(profile: Profile): Promise<void> {
    const data = mapProfileToDB(profile);
    const { error } = await supabase.from('profiles').upsert(data);
    if (error) throw error;
  },

  // Goals & Milestones
  async upsertGoal(userId: string, goal: Goal): Promise<void> {
    const dbGoal = mapGoalToDB(goal, userId);
    const { error: goalErr } = await supabase.from('goals').upsert(dbGoal);
    if (goalErr) throw goalErr;

    // Handle milestones sequentially
    if (goal.milestones && goal.milestones.length > 0) {
      const dbMilestones = goal.milestones.map(m => mapMilestoneToDB(m));
      const { error: msErr } = await supabase.from('milestones').upsert(dbMilestones);
      if (msErr) throw msErr;
    }
  },

  async deleteGoal(goalId: string): Promise<void> {
    const { error } = await supabase.from('goals').delete().eq('id', goalId);
    if (error) throw error;
  },

  async upsertMilestone(milestone: Milestone): Promise<void> {
    const dbMilestone = mapMilestoneToDB(milestone);
    const { error } = await supabase.from('milestones').upsert(dbMilestone);
    if (error) throw error;
  },

  async deleteMilestone(milestoneId: string): Promise<void> {
    const { error } = await supabase.from('milestones').delete().eq('id', milestoneId);
    if (error) throw error;
  },

  // Tasks
  async upsertTask(userId: string, task: Task): Promise<void> {
    const dbTask = mapTaskToDB(task, userId);
    const { error } = await supabase.from('tasks').upsert(dbTask);
    if (error) throw error;
  },

  async deleteTask(taskId: string): Promise<void> {
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) throw error;
  },

  // Habits & Logs
  async upsertHabit(userId: string, habit: Habit): Promise<void> {
    const dbHabit = mapHabitToDB(habit, userId);
    const { error } = await supabase.from('habits').upsert(dbHabit);
    if (error) throw error;
  },

  async deleteHabit(habitId: string): Promise<void> {
    const { error } = await supabase.from('habits').delete().eq('id', habitId);
    if (error) throw error;
  },

  async upsertHabitLog(log: HabitLog): Promise<void> {
    const dbLog = mapHabitLogToDB(log);
    const { error } = await supabase.from('habit_logs').upsert(dbLog);
    if (error) throw error;
  },

  async deleteHabitLog(logId: string): Promise<void> {
    const { error } = await supabase.from('habit_logs').delete().eq('id', logId);
    if (error) throw error;
  },

  // Prayers
  async upsertPrayerLog(userId: string, log: PrayerLog): Promise<void> {
    const dbLog = mapPrayerLogToDB(log, userId);
    const { error } = await supabase.from('prayer_logs').upsert(dbLog);
    if (error) throw error;
  },

  // Recovery
  async upsertRecoveryLog(userId: string, log: RecoveryLog): Promise<void> {
    const dbLog = mapRecoveryLogToDB(log, userId);
    const { error } = await supabase.from('recovery_logs').upsert(dbLog);
    if (error) throw error;
  },

  // Screen Time
  async upsertScreenTimeLog(userId: string, log: ScreenTimeLog): Promise<void> {
    const dbLog = mapScreenTimeLogToDB(log, userId);
    const { error } = await supabase.from('screentime_logs').upsert(dbLog);
    if (error) throw error;
  },

  // Finance Transactions
  async upsertTransaction(userId: string, tx: FinanceTransaction): Promise<void> {
    const dbTx = mapTransactionToDB(tx, userId);
    const { error } = await supabase.from('finance_transactions').upsert(dbTx);
    if (error) throw error;
  },

  async deleteTransaction(txId: string): Promise<void> {
    const { error } = await supabase.from('finance_transactions').delete().eq('id', txId);
    if (error) throw error;
  },

  // Learning Logs
  async upsertLearningLog(userId: string, log: LearningLog): Promise<void> {
    const dbLog = mapLearningLogToDB(log, userId);
    const { error } = await supabase.from('learning_logs').upsert(dbLog);
    if (error) throw error;
  },

  // Health Logs
  async upsertHealthLog(userId: string, log: HealthLog): Promise<void> {
    const dbLog = mapHealthLogToDB(log, userId);
    const { error } = await supabase.from('health_logs').upsert(dbLog);
    if (error) throw error;
  },

  // Journal Entries
  async upsertJournalEntry(userId: string, entry: JournalEntry): Promise<void> {
    const dbEntry = mapJournalToDB(entry, userId);
    const { error } = await supabase.from('journal_entries').upsert(dbEntry);
    if (error) throw error;
  },

  // ====================================================================
  // BATCH SYNC & FETCH ALL OPERATORS
  // ====================================================================

  /**
   * Pushes all current local data in Zustand to the cloud database
   */
  async syncLocalToCloud(userId: string, state: any): Promise<void> {
    // 1. Profile
    if (state.profile) {
      await this.upsertProfile({ ...state.profile, id: userId });
    }

    // 2. Goals & Milestones
    if (state.goals && state.goals.length > 0) {
      for (const goal of state.goals) {
        await this.upsertGoal(userId, goal);
      }
    }

    // 3. Tasks
    if (state.tasks && state.tasks.length > 0) {
      const dbTasks = state.tasks.map((t: any) => mapTaskToDB(t, userId));
      const { error } = await supabase.from('tasks').upsert(dbTasks);
      if (error) throw error;
    }

    // 4. Habits
    if (state.habits && state.habits.length > 0) {
      const dbHabits = state.habits.map((h: any) => mapHabitToDB(h, userId));
      const { error } = await supabase.from('habits').upsert(dbHabits);
      if (error) throw error;
    }

    // 5. Habit Logs
    if (state.habitLogs && state.habitLogs.length > 0) {
      const dbLogs = state.habitLogs.map((l: any) => mapHabitLogToDB(l));
      const { error } = await supabase.from('habit_logs').upsert(dbLogs);
      if (error) throw error;
    }

    // 6. Prayer Logs
    if (state.prayerLogs && state.prayerLogs.length > 0) {
      const dbLogs = state.prayerLogs.map((l: any) => mapPrayerLogToDB(l, userId));
      const { error } = await supabase.from('prayer_logs').upsert(dbLogs);
      if (error) throw error;
    }

    // 7. Recovery Logs
    if (state.recoveryLogs && state.recoveryLogs.length > 0) {
      const dbLogs = state.recoveryLogs.map((l: any) => mapRecoveryLogToDB(l, userId));
      const { error } = await supabase.from('recovery_logs').upsert(dbLogs);
      if (error) throw error;
    }

    // 8. Screen Time Logs
    if (state.screentimeLogs && state.screentimeLogs.length > 0) {
      const dbLogs = state.screentimeLogs.map((l: any) => mapScreenTimeLogToDB(l, userId));
      const { error } = await supabase.from('screentime_logs').upsert(dbLogs);
      if (error) throw error;
    }

    // 9. Finance Transactions
    if (state.transactions && state.transactions.length > 0) {
      const dbTxs = state.transactions.map((t: any) => mapTransactionToDB(t, userId));
      const { error } = await supabase.from('finance_transactions').upsert(dbTxs);
      if (error) throw error;
    }

    // 10. Learning Logs
    if (state.learningLogs && state.learningLogs.length > 0) {
      const dbLogs = state.learningLogs.map((l: any) => mapLearningLogToDB(l, userId));
      const { error } = await supabase.from('learning_logs').upsert(dbLogs);
      if (error) throw error;
    }

    // 11. Health Logs
    if (state.healthLogs && state.healthLogs.length > 0) {
      const dbLogs = state.healthLogs.map((l: any) => mapHealthLogToDB(l, userId));
      const { error } = await supabase.from('health_logs').upsert(dbLogs);
      if (error) throw error;
    }

    // 12. Journal Entries
    if (state.journals && state.journals.length > 0) {
      const dbLogs = state.journals.map((j: any) => mapJournalToDB(j, userId));
      const { error } = await supabase.from('journal_entries').upsert(dbLogs);
      if (error) throw error;
    }
  },

  /**
   * Fetches all user data from the cloud and maps it into state format
   */
  async fetchCloudToLocal(userId: string): Promise<any> {
    // 1. Fetch Profile
    const { data: dbProfile, error: profileErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileErr && profileErr.code !== 'PGRST116') {
      throw profileErr; // PGRST116 is "No rows returned", which is fine for brand new users
    }

    const profile = dbProfile ? mapDBToProfile(dbProfile) : null;

    // 2. Fetch Goals & Milestones
    const { data: dbGoals, error: goalsErr } = await supabase.from('goals').select('*').eq('user_id', userId);
    if (goalsErr) throw goalsErr;

    const goalsList = dbGoals || [];
    const goals: Goal[] = [];

    if (goalsList.length > 0) {
      const goalIds = goalsList.map(g => g.id);
      const { data: dbMilestones, error: msErr } = await supabase
        .from('milestones')
        .select('*')
        .in('goal_id', goalIds);
      if (msErr) throw msErr;

      const milestones = dbMilestones || [];

      for (const dbGoal of goalsList) {
        const goalMs = milestones.filter(m => m.goal_id === dbGoal.id).map(mapDBToMilestone);
        goals.push(mapDBToGoal(dbGoal, goalMs));
      }
    }

    // 3. Fetch Tasks
    const { data: dbTasks, error: tasksErr } = await supabase.from('tasks').select('*').eq('user_id', userId);
    if (tasksErr) throw tasksErr;
    const tasks = (dbTasks || []).map(mapDBToTask);

    // 4. Fetch Habits
    const { data: dbHabits, error: habitsErr } = await supabase.from('habits').select('*').eq('user_id', userId);
    if (habitsErr) throw habitsErr;
    const habits = (dbHabits || []).map(mapDBToHabit);

    // 5. Fetch Habit Logs
    let habitLogs: HabitLog[] = [];
    if (habits.length > 0) {
      const habitIds = habits.map(h => h.id);
      const { data: dbHabitLogs, error: hlErr } = await supabase
        .from('habit_logs')
        .select('*')
        .in('habit_id', habitIds);
      if (hlErr) throw hlErr;
      habitLogs = (dbHabitLogs || []).map(mapDBToHabitLog);
    }

    // 6. Fetch Prayer Logs
    const { data: dbPrayers, error: prayersErr } = await supabase.from('prayer_logs').select('*').eq('user_id', userId);
    if (prayersErr) throw prayersErr;
    const prayerLogs = (dbPrayers || []).map(mapDBToPrayerLog);

    // 7. Fetch Recovery Logs
    const { data: dbRecovery, error: recErr } = await supabase.from('recovery_logs').select('*').eq('user_id', userId);
    if (recErr) throw recErr;
    const recoveryLogs = (dbRecovery || []).map(mapDBToRecoveryLog);

    // 8. Fetch Screen Time Logs
    const { data: dbScreen, error: scrErr } = await supabase.from('screentime_logs').select('*').eq('user_id', userId);
    if (scrErr) throw scrErr;
    const screentimeLogs = (dbScreen || []).map(mapDBToScreenTimeLog);

    // 9. Fetch Finance Transactions
    const { data: dbFinance, error: finErr } = await supabase.from('finance_transactions').select('*').eq('user_id', userId);
    if (finErr) throw finErr;
    const transactions = (dbFinance || []).map(mapDBToTransaction);

    // 10. Fetch Learning Logs
    const { data: dbLearn, error: learnErr } = await supabase.from('learning_logs').select('*').eq('user_id', userId);
    if (learnErr) throw learnErr;
    const learningLogs = (dbLearn || []).map(mapDBToLearningLog);

    // 11. Fetch Health Logs
    const { data: dbHealth, error: healthErr } = await supabase.from('health_logs').select('*').eq('user_id', userId);
    if (healthErr) throw healthErr;
    const healthLogs = (dbHealth || []).map(mapDBToHealthLog);

    // 12. Fetch Journal Entries
    const { data: dbJournals, error: journalErr } = await supabase.from('journal_entries').select('*').eq('user_id', userId);
    if (journalErr) throw journalErr;
    const journals = (dbJournals || []).map(mapDBToJournal);

    return {
      profile,
      goals,
      tasks,
      habits,
      habitLogs,
      prayerLogs,
      recoveryLogs,
      screentimeLogs,
      transactions,
      learningLogs,
      healthLogs,
      journals
    };
  }
};

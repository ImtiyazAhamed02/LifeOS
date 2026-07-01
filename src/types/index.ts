// ====================================================================
// DISCIPLINEOS AI - TYPESCRIPT DEFINITIONS
// ====================================================================

export interface Profile {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  currentStreak: number;
  bestStreak: number;
  level: number;
  xp: number;
  focusScore: number;
  lifeScore: number;
  futureIdentities: string[];
  onboardingCompleted: boolean;
  qadaMissed?: {
    fajr: number;
    dhuhr: number;
    asr: number;
    maghrib: number;
    isha: number;
  };
  createdAt: string;
}

export interface Milestone {
  id: string;
  goalId: string;
  title: string;
  description?: string;
  dueDate?: string;
  isCompleted: boolean;
  completedAt?: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  targetDate?: string;
  status: 'in_progress' | 'completed' | 'archived';
  progress: number; // 0 to 100
  milestones: Milestone[];
  aiRoadmap?: {
    overview: string;
    phases: {
      name: string;
      tasks: string[];
    }[];
  };
  createdAt: string;
}

export interface SubTask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Task {
  id: string;
  goalId?: string;
  milestoneId?: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string; // 'work', 'health', 'learning', 'spirituality', 'general'
  dueDate?: string;
  recurrence: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  subTasks?: SubTask[];
  completedAt?: string;
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  description?: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  streak: number;
  bestStreak: number;
  isCustom: boolean;
  createdAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  loggedDate: string; // YYYY-MM-DD
  completed: boolean;
}

export type PrayerStatus = 'completed_congregation' | 'completed_individual' | 'missed' | 'excused';

export interface QuranLog {
  id: string;
  surah: string;
  verses: string;
  pages: number;
  timestamp: string;
}

export interface PrayerLog {
  id: string;
  loggedDate: string; // YYYY-MM-DD
  fajr: PrayerStatus;
  dhuhr: PrayerStatus;
  asr: PrayerStatus;
  maghrib: PrayerStatus;
  isha: PrayerStatus;
  quranPagesRead: number;
  dhikrCount: number;
  sunnahPrayers?: string[];
  quranLogs?: QuranLog[];
}

export interface RecoveryLog {
  id: string;
  eventType: 'relapse' | 'urge_overcome' | 'journal_entry';
  severity?: number; // 1-5 urge strength
  triggerFactor?: string; // 'boredom', 'stress', 'instagram', etc.
  moodBefore?: string;
  moodAfter?: string;
  notes?: string;
  createdAt: string;
}

export interface ScreenTimeLog {
  id: string;
  loggedDate: string; // YYYY-MM-DD
  appName: string;
  durationMinutes: number;
  category: 'productive' | 'utility' | 'distraction' | 'social';
}

export interface FinanceTransaction {
  id: string;
  type: 'income' | 'expense' | 'investment' | 'debt_payment';
  amount: number;
  category: string; // 'Food', 'Travel', 'Education', 'Bills', etc.
  description?: string;
  transactionDate: string; // YYYY-MM-DD
}

export interface LearningLog {
  id: string;
  topic: string; // e.g. 'React', 'DSA'
  activityType: 'study' | 'coding' | 'practice' | 'reading';
  durationMinutes: number;
  sourceName?: string;
  notes?: string;
  rating?: number; // 1 to 5 productivity rating
  createdAt: string;
}

export interface HealthLog {
  loggedDate: string; // YYYY-MM-DD
  weightKg?: number;
  caloriesConsumed?: number;
  waterIntakeMl?: number;
  stepsCount?: number;
  sleepDurationHours?: number;
  sleepQuality?: number; // 1-10
  sleepStart?: string;
  sleepEnd?: string;
}

export interface JournalEntry {
  id: string;
  loggedDate: string; // YYYY-MM-DD
  type: 'morning' | 'night' | 'gratitude' | 'urge' | 'general';
  content: string;
  mood: string;
  aiSentiment?: string;
  aiReflectionAnalysis?: {
    summary: string;
    sentimentScore: number; // -1 to 1
    suggestions: string[];
    tags: string[];
  };
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  xpReward: number;
  badgeIcon: string;
  unlockedAt?: string;
}

export interface AnalyticsReport {
  id: string;
  type: 'daily' | 'weekly' | 'monthly';
  startDate: string;
  endDate: string;
  scores: {
    prayer: number;
    goals: number;
    habits: number;
    screentime: number;
    noporn: number;
    learning: number;
    finance: number;
    health: number;
  };
  overallDisciplineScore: number;
  aiSummary: string;
  aiSuggestions: string[];
}

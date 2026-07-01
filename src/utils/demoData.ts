import type { 
  Profile, Goal, Task, Habit, HabitLog, PrayerLog, 
  RecoveryLog, ScreenTimeLog, FinanceTransaction, 
  LearningLog, HealthLog, JournalEntry, Achievement 
} from '../types';

// Helper to format date as YYYY-MM-DD
export const formatDateStr = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getPastDates = (daysCount: number): Date[] => {
  const dates: Date[] = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d);
  }
  return dates;
};

export const getInitialDemoData = () => {
  const pastDates = getPastDates(60);
  const todayStr = formatDateStr(new Date());

  // 1. Profile Initial Data
  const profile: Profile = {
    id: 'demo-user-123',
    username: 'disciplined_soul',
    fullName: 'Imthiyas Ahmed',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', // Premium profile avatar
    currentStreak: 18,
    bestStreak: 27,
    level: 7,
    xp: 2450,
    focusScore: 84,
    lifeScore: 78,
    futureIdentities: ['Strong Muslim', 'Full Stack Developer', 'Financially Free', 'Fit Body'],
    onboardingCompleted: true,
    createdAt: formatDateStr(new Date(Date.now() - 60 * 24 * 60 * 60 * 1000)),
  };

  // 2. Habits Definitions
  const habits: Habit[] = [
    { id: 'h1', title: 'Wake at 5:00 AM', frequency: 'daily', streak: 12, bestStreak: 24, isCustom: false, createdAt: '2026-04-05' },
    { id: 'h2', title: 'Read 5 Pages Quran', frequency: 'daily', streak: 18, bestStreak: 18, isCustom: false, createdAt: '2026-04-05' },
    { id: 'h3', title: 'Gym Workout', frequency: 'daily', streak: 4, bestStreak: 8, isCustom: false, createdAt: '2026-04-05' },
    { id: 'h4', title: 'Drink 3L Water', frequency: 'daily', streak: 15, bestStreak: 30, isCustom: false, createdAt: '2026-04-05' },
    { id: 'h5', title: 'Meditation', frequency: 'daily', streak: 0, bestStreak: 10, isCustom: false, createdAt: '2026-04-05' },
    { id: 'h6', title: 'Coding Practice', frequency: 'daily', streak: 8, bestStreak: 15, isCustom: false, createdAt: '2026-04-05' },
  ];

  // 3. Generate Habit Completion Logs (Heatmap)
  const habitLogs: HabitLog[] = [];
  pastDates.forEach(date => {
    const dStr = formatDateStr(date);
    habits.forEach(habit => {
      // Create random but realistic completions (e.g., 75% check rate)
      let completionChance = 0.75;
      if (habit.id === 'h2') completionChance = 0.85; // highly spiritual
      if (habit.id === 'h5') completionChance = 0.40; // harder to maintain meditation

      // Ensure recent streaks are completed
      const diffDays = Math.floor((new Date(todayStr).getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      let isCompleted = Math.random() < completionChance;
      
      if (diffDays <= habit.streak && diffDays > 0) {
        isCompleted = true;
      }

      if (isCompleted) {
        habitLogs.push({
          id: `hl-${habit.id}-${dStr}`,
          habitId: habit.id,
          loggedDate: dStr,
          completed: true
        });
      }
    });
  });

  // 4. Generate Prayer Logs (60-day history)
  const prayerLogs: PrayerLog[] = [];
  pastDates.forEach(date => {
    const dStr = formatDateStr(date);
    
    // Strong Muslim tries hard! 85% congregation or individual completions
    const prayerChance = 0.85;
    
    const getStatus = (baseChance: number): 'completed_congregation' | 'completed_individual' | 'missed' => {
      const rand = Math.random();
      if (rand < baseChance * 0.5) return 'completed_congregation';
      if (rand < baseChance) return 'completed_individual';
      return 'missed';
    };

    prayerLogs.push({
      id: `p-${dStr}`,
      loggedDate: dStr,
      fajr: getStatus(prayerChance - 0.05), // Fajr is slightly harder
      dhuhr: getStatus(prayerChance),
      asr: getStatus(prayerChance),
      maghrib: getStatus(prayerChance + 0.05), // Maghrib is usually easy to catch
      isha: getStatus(prayerChance - 0.02),
      quranPagesRead: Math.random() > 0.3 ? Math.floor(Math.random() * 8) + 3 : 0,
      dhikrCount: Math.random() > 0.4 ? Math.floor(Math.random() * 3) * 33 + 33 : 0,
    });
  });

  // 5. Generate Goals & Roadmap
  const goals: Goal[] = [
    {
      id: 'g-dev',
      title: 'Become Full Stack Developer',
      description: 'Acquire deep knowledge in modern frontend, backend systems, database performance, and Cloud hosting.',
      targetDate: '2026-12-31',
      status: 'in_progress',
      progress: 60,
      createdAt: '2026-04-05',
      milestones: [
        { id: 'm1', goalId: 'g-dev', title: 'Master React & TypeScript', description: 'Deep dive into rendering lifecycles, advanced hook systems, dynamic design APIs', isCompleted: true, completedAt: '2026-05-10' },
        { id: 'm2', goalId: 'g-dev', title: 'Database Optimization & Supabase', description: 'Indexes, relational rules, row level security policies, database design', isCompleted: true, completedAt: '2026-05-28' },
        { id: 'm3', goalId: 'g-dev', title: 'Build DisciplineOS Production Backend', description: 'Complete API modeling, Zustand state transitions, AI API calls', isCompleted: false },
        { id: 'm4', goalId: 'g-dev', title: 'Deploy on Vercel/Docker', description: 'Setup CD/CI integrations, environment keys, performance optimizations', isCompleted: false },
      ],
      aiRoadmap: {
        overview: "A custom generated curriculum tailored by DisciplineOS AI to bridge database logic and premium UI architectures.",
        phases: [
          {
            name: "Phase 1: Advanced Frontend Mechanics",
            tasks: ["TailwindCSS glassmorphism utilities creation", "Framer Motion layout transitions setup", "Interactive state hooks linking"]
          },
          {
            name: "Phase 2: Database Scalability & Syncing",
            tasks: ["PostgreSQL table indexing & constraints mapping", "Supabase authentication and data syncing implementation", "Edge Functions deployment"]
          },
          {
            name: "Phase 3: Deep AI Integrations",
            tasks: ["Connect Grok APIs for automated daily reflections", "Implement Screen Time cognitive distraction reports", "Design emergency coping widgets"]
          }
        ]
      }
    },
    {
      id: 'g-muslim',
      title: 'Align with Islamic Spirituality',
      description: 'Strengthen daily prayers, maintain early morning Quran habits, practice dhikr regularly.',
      targetDate: '2026-09-01',
      status: 'in_progress',
      progress: 82,
      createdAt: '2026-04-05',
      milestones: [
        { id: 'm-m1', goalId: 'g-muslim', title: 'Establish 5 Daily Prayers Streak', description: 'No missed prayers for 30 consecutive days', isCompleted: true, completedAt: '2026-05-15' },
        { id: 'm-m2', goalId: 'g-muslim', title: 'Read 2 Juz of Quran', description: 'Daily readings right after Fajr', isCompleted: true, completedAt: '2026-05-30' },
        { id: 'm-m3', goalId: 'g-muslim', title: 'Memorize Selected Surahs', description: 'Surah Al-Mulk, Surah Al-Kahf verses', isCompleted: false },
      ]
    },
    {
      id: 'g-fit',
      title: 'Sculpt Fit Body (12% Body Fat)',
      description: 'Reach athletic weight of 72kg, hit consistent strength workouts, optimize hydration and sleep consistency.',
      targetDate: '2026-10-15',
      status: 'in_progress',
      progress: 45,
      createdAt: '2026-04-05',
      milestones: [
        { id: 'm-f1', goalId: 'g-fit', title: 'Drop weight to 78kg', description: 'Calorie deficit diet and cardio consistency', isCompleted: true, completedAt: '2026-05-02' },
        { id: 'm-f2', goalId: 'g-fit', title: '100 Gym Workouts Completed', description: 'Log strength exercises daily', isCompleted: false },
        { id: 'm-f3', goalId: 'g-fit', title: 'Sleep quality consistency above 85%', description: 'Maintain 7.5 hours duration on average', isCompleted: false },
      ]
    }
  ];

  // 6. Generate Tasks matching milestones
  const tasks: Task[] = [
    { id: 't1', goalId: 'g-dev', milestoneId: 'm1', title: 'Complete React Advanced Hooks course module', status: 'completed', priority: 'high', category: 'learning', dueDate: '2026-05-08', completedAt: '2026-05-08', createdAt: '2026-05-01', recurrence: 'none' },
    { id: 't2', goalId: 'g-dev', milestoneId: 'm1', title: 'Build glassmorphic layout prototype using Tailwind', status: 'completed', priority: 'medium', category: 'work', dueDate: '2026-05-10', completedAt: '2026-05-10', createdAt: '2026-05-02', recurrence: 'none' },
    { id: 't3', goalId: 'g-dev', milestoneId: 'm2', title: 'Create PostgreSQL database indexing schema', status: 'completed', priority: 'high', category: 'work', dueDate: '2026-05-25', completedAt: '2026-05-25', createdAt: '2026-05-20', recurrence: 'none' },
    { id: 't4', goalId: 'g-dev', milestoneId: 'm2', title: 'Implement RLS filters in Supabase admin client', status: 'completed', priority: 'high', category: 'work', dueDate: '2026-05-28', completedAt: '2026-05-28', createdAt: '2026-05-22', recurrence: 'none' },
    { id: 't5', goalId: 'g-dev', milestoneId: 'm3', title: 'Establish global Zustand store and demo state', status: 'todo', priority: 'urgent', category: 'work', dueDate: '2026-06-05', createdAt: '2026-06-01', recurrence: 'none' },
    { id: 't6', goalId: 'g-dev', milestoneId: 'm3', title: 'Write AI Coach components & routing configs', status: 'todo', priority: 'high', category: 'work', dueDate: '2026-06-06', createdAt: '2026-06-01', recurrence: 'none' },
    { id: 't7', goalId: 'g-dev', milestoneId: 'm4', title: 'Configure CI pipeline for automatic Vercel preview deploys', status: 'todo', priority: 'low', category: 'work', dueDate: '2026-06-15', createdAt: '2026-06-02', recurrence: 'none' },
    
    { id: 't8', goalId: 'g-muslim', milestoneId: 'm-m1', title: 'Set alarm reminders for Fajr prayer', status: 'completed', priority: 'high', category: 'spirituality', dueDate: '2026-04-10', completedAt: '2026-04-10', createdAt: '2026-04-05', recurrence: 'none' },
    { id: 't9', goalId: 'g-muslim', milestoneId: 'm-m2', title: 'Buy premium Quran translation booklet', status: 'completed', priority: 'medium', category: 'spirituality', dueDate: '2026-05-20', completedAt: '2026-05-20', createdAt: '2026-05-18', recurrence: 'none' },
    { id: 't10', goalId: 'g-muslim', milestoneId: 'm-m3', title: 'Memorize Surah Al-Mulk Verses 1-10', status: 'todo', priority: 'medium', category: 'spirituality', dueDate: '2026-06-10', createdAt: '2026-06-02', recurrence: 'none' },
    
    { id: 't11', goalId: 'g-fit', milestoneId: 'm-f1', title: 'Perform body fat index measurement', status: 'completed', priority: 'medium', category: 'health', dueDate: '2026-04-15', completedAt: '2026-04-14', createdAt: '2026-04-05', recurrence: 'none' },
    { id: 't12', goalId: 'g-fit', milestoneId: 'm-f2', title: 'Log 25 pushups on off-gym days', status: 'todo', priority: 'medium', category: 'health', dueDate: '2026-06-04', createdAt: '2026-06-02', recurrence: 'none' },
  ];

  // 7. Generate Screen Time logs (60 days)
  const screentimeLogs: ScreenTimeLog[] = [];
  pastDates.forEach(date => {
    const dStr = formatDateStr(date);
    // Typical app distribution: Chrome (work), YouTube, Instagram (distraction), WhatsApp (social)
    // Strong correlation with relapse: higher Instagram time -> relapse
    // Let's model high distraction days
    const isHighDistraction = Math.random() > 0.8;
    
    screentimeLogs.push({
      id: `st-c-${dStr}`, loggedDate: dStr, appName: 'Chrome',
      durationMinutes: isHighDistraction ? 40 : Math.floor(Math.random() * 150) + 90,
      category: 'productive'
    });
    
    screentimeLogs.push({
      id: `st-i-${dStr}`, loggedDate: dStr, appName: 'Instagram',
      durationMinutes: isHighDistraction ? Math.floor(Math.random() * 120) + 90 : Math.floor(Math.random() * 45) + 15,
      category: 'distraction'
    });

    screentimeLogs.push({
      id: `st-y-${dStr}`, loggedDate: dStr, appName: 'YouTube',
      durationMinutes: isHighDistraction ? Math.floor(Math.random() * 180) + 60 : Math.floor(Math.random() * 60) + 20,
      category: 'social'
    });

    screentimeLogs.push({
      id: `st-w-${dStr}`, loggedDate: dStr, appName: 'WhatsApp',
      durationMinutes: Math.floor(Math.random() * 45) + 10,
      category: 'social'
    });
  });

  // 8. Generate Financial Transactions (60 days of logs)
  const transactions: FinanceTransaction[] = [];
  
  // Salary incoming once a month
  transactions.push({
    id: 'tx-sal1', type: 'income', amount: 85000, category: 'Salary',
    description: 'Tech Freelance Milestone Payment', transactionDate: '2026-04-30'
  });
  transactions.push({
    id: 'tx-sal2', type: 'income', amount: 92000, category: 'Salary',
    description: 'Full Stack Contract Salary', transactionDate: '2026-05-30'
  });

  // Daily expenses
  pastDates.forEach(date => {
    const dStr = formatDateStr(date);
    const dayOfWeek = date.getDay();
    
    // Lunch expense
    transactions.push({
      id: `tx-f-${dStr}`, type: 'expense', amount: Math.floor(Math.random() * 250) + 150,
      category: 'Food', description: 'Daily Lunch & Groceries', transactionDate: dStr
    });

    // Travel expense on weekdays
    if (dayOfWeek > 0 && dayOfWeek < 6) {
      transactions.push({
        id: `tx-t-${dStr}`, type: 'expense', amount: Math.floor(Math.random() * 120) + 80,
        category: 'Travel', description: 'Metro Travel', transactionDate: dStr
      });
    }

    // Weekend shopping / entertainment
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      if (Math.random() > 0.6) {
        transactions.push({
          id: `tx-s-${dStr}`, type: 'expense', amount: Math.floor(Math.random() * 1200) + 400,
          category: 'Shopping', description: 'Weekend Purchases / Tech gear', transactionDate: dStr
        });
      }
    }

    // Weekly savings deposit
    if (dayOfWeek === 5) {
      transactions.push({
        id: `tx-i-${dStr}`, type: 'investment', amount: 5000,
        category: 'Mutual Funds', description: 'Weekly Mutual Fund Investment', transactionDate: dStr
      });
    }
  });

  // 9. Generate Recovery logs (No Porn)
  // Let's model: Started recovery 60 days ago. Relapsed on day 42 (18 days ago).
  // Current streak = 18 days. Best streak = 42 - 0 = 42 days? Or best streak = 27 days.
  // Let's register urge overcome logs and relapse logs
  const recoveryLogs: RecoveryLog[] = [];
  
  // Relapse incident 18 days ago
  const relapseDate = new Date();
  relapseDate.setDate(relapseDate.getDate() - 18);
  const relapseDateStr = formatDateStr(relapseDate);
  
  recoveryLogs.push({
    id: 'rec-r1',
    eventType: 'relapse',
    triggerFactor: 'Late night phone usage in bed',
    moodBefore: 'anxious',
    moodAfter: 'tired',
    notes: 'Triggered by mindless browsing on Instagram late at night. Need to keep phone outside bedroom.',
    createdAt: `${relapseDateStr}T23:30:00Z`
  });

  // Urges overcome successfully
  const urgeDatesCount = [45, 41, 35, 30, 22, 17, 12, 8, 4, 1];
  urgeDatesCount.forEach(daysAgo => {
    const urgeDate = new Date();
    urgeDate.setDate(urgeDate.getDate() - daysAgo);
    const uStr = formatDateStr(urgeDate);

    recoveryLogs.push({
      id: `rec-u-${daysAgo}`,
      eventType: 'urge_overcome',
      severity: Math.floor(Math.random() * 3) + 2, // 2-5 severity
      triggerFactor: daysAgo % 2 === 0 ? 'Instagram feed' : 'Stress from coding bug',
      moodBefore: 'distracted',
      moodAfter: 'focused',
      notes: daysAgo === 1 
        ? 'Used Emergency Mode to practice deep breathing and do 25 pushups. Saved the streak!'
        : 'Overcame urge by closing browser and reading Quran verses.',
      createdAt: `${uStr}T21:00:00Z`
    });
  });

  // 10. Generate Learning logs
  const learningLogs: LearningLog[] = [];
  pastDates.forEach(date => {
    const dStr = formatDateStr(date);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    
    // Add coding hours (more on weekends)
    learningLogs.push({
      id: `learn-cd-${dStr}`,
      topic: 'Full Stack React & Node',
      activityType: 'coding',
      durationMinutes: isWeekend ? Math.floor(Math.random() * 120) + 120 : Math.floor(Math.random() * 60) + 30,
      sourceName: 'DisciplineOS Development',
      createdAt: `${dStr}T18:00:00Z`
    });

    // Add study hours
    if (Math.random() > 0.4) {
      learningLogs.push({
        id: `learn-st-${dStr}`,
        topic: 'System Design & Postgres Indexes',
        activityType: 'study',
        durationMinutes: Math.floor(Math.random() * 45) + 15,
        sourceName: 'Designing Data-Intensive Applications Book',
        createdAt: `${dStr}T20:30:00Z`
      });
    }
  });

  // 11. Generate Health & Sleep logs
  const healthLogs: HealthLog[] = [];
  pastDates.forEach(date => {
    const dStr = formatDateStr(date);
    const dayIndex = pastDates.indexOf(date);
    
    // Calorie & steps details
    // Weight gradually decreasing from 82.5kg to 78.4kg
    const weightTrend = 82.5 - (dayIndex * (4.1 / 60));
    
    healthLogs.push({
      loggedDate: dStr,
      weightKg: Number(weightTrend.toFixed(2)),
      caloriesConsumed: Math.floor(Math.random() * 500) + 1800, // Deficit target
      waterIntakeMl: Math.floor(Math.random() * 1500) + 2000,
      stepsCount: Math.floor(Math.random() * 7000) + 5000, // 5000-12000 steps
      sleepDurationHours: Number((Math.random() * 2 + 6.5).toFixed(2)), // 6.5 to 8.5 hours
      sleepQuality: Math.floor(Math.random() * 4) + 6, // 6-10 scale
    });
  });

  // 12. Pre-made Achievements configurations
  const achievements: Achievement[] = [
    { id: 'ach1', code: '30_days_prayer', title: 'Spiritual Pillar', description: 'Maintain 5 daily prayers for 30 consecutive days.', xpReward: 500, badgeIcon: 'Mosque', unlockedAt: '2026-05-15' },
    { id: 'ach2', code: '100_study_hours', title: 'Deep Scholar', description: 'Log 100 learning and coding hours in total.', xpReward: 400, badgeIcon: 'BookOpen', unlockedAt: '2026-05-24' },
    { id: 'ach3', code: '30_days_noporn', title: 'Pure Mindset', description: 'Keep No Porn recovery streak active for 30 days.', xpReward: 600, badgeIcon: 'Shield' },
    { id: 'ach4', code: '100_tasks_completed', title: 'Execution Machine', description: 'Complete 100 goals or daily tasks.', xpReward: 300, badgeIcon: 'CheckCircle', unlockedAt: '2026-05-20' },
    { id: 'ach5', code: '365_days_consistency', title: 'The Chosen One', description: 'Achieve 365 days of consistent life score above 80.', xpReward: 2500, badgeIcon: 'Flame' },
  ];

  // 13. Generate Journal Entries
  const journals: JournalEntry[] = [];
  const journalPrompts = [
    { type: 'morning', content: 'Woke up energized. Completed Fajr in congregation. Ready to tackle the React state machine logic. Grateful for clarity of mind.' },
    { type: 'night', content: 'Very productive day. Study hours logged were 120 mins. Gym session felt intense. Met target budget. Need to ensure sleep consistency tonight.' }
  ];

  pastDates.forEach(date => {
    const dStr = formatDateStr(date);
    if (Math.random() > 0.4) {
      journals.push({
        id: `j-m-${dStr}`,
        loggedDate: dStr,
        type: 'morning',
        content: journalPrompts[0].content,
        mood: 'focused',
        aiSentiment: 'positive',
        aiReflectionAnalysis: {
          summary: 'Highly energetic morning routine focused on software tasks and congregational prayers.',
          sentimentScore: 0.85,
          suggestions: ['Maintain early sleep schedule to preserve morning focus.', 'Incorporate a short morning stretching routine.'],
          tags: ['fajr', 'coding', 'discipline']
        }
      });
    }

    if (Math.random() > 0.5) {
      journals.push({
        id: `j-n-${dStr}`,
        loggedDate: dStr,
        type: 'night',
        content: journalPrompts[1].content,
        mood: 'motivated',
        aiSentiment: 'positive',
        aiReflectionAnalysis: {
          summary: 'Productive evening review, showing balance in coding, fitness, and budgets.',
          sentimentScore: 0.90,
          suggestions: ['Limit screen exposure 30 minutes before shut-eye to maximize sleep depth.'],
          tags: ['gym', 'learning', 'finance']
        }
      });
    }
  });

  return {
    profile,
    habits,
    habitLogs,
    prayerLogs,
    goals,
    tasks,
    screentimeLogs,
    transactions,
    recoveryLogs,
    learningLogs,
    healthLogs,
    achievements,
    journals
  };
};

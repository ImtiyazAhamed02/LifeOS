import type { 
  PrayerLog, HabitLog, Habit, Goal, 
  ScreenTimeLog, RecoveryLog, LearningLog, FinanceTransaction, HealthLog 
} from '../types';
import { formatDateStr, getPastDates } from './demoData';

export interface LifeScoreBreakdown {
  prayer: number;
  habits: number;
  goals: number;
  screentime: number;
  noporn: number;
  learning: number;
  finance: number;
  health: number;
  overall: number;
}

export const calculateLifeScore = (
  prayerLogs: PrayerLog[],
  habits: Habit[],
  habitLogs: HabitLog[],
  goals: Goal[],
  screentimeLogs: ScreenTimeLog[],
  recoveryLogs: RecoveryLog[],
  learningLogs: LearningLog[],
  transactions: FinanceTransaction[],
  healthLogs: HealthLog[]
): LifeScoreBreakdown => {
  const last7Dates = getPastDates(7).map(d => formatDateStr(d));

  // 1. Prayer Score (Last 7 days)
  // 5 prayers a day = 35 prayers total.
  // Congregation = 100%, Individual = 80%, missed = 0%, excused = excluded.
  let prayerPoints = 0;
  let prayerCount = 0;

  last7Dates.forEach(date => {
    const log = prayerLogs.find(p => p.loggedDate === date);
    const prayers: ('fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha')[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    
    prayers.forEach(p => {
      if (log) {
        const val = log[p];
        if (val === 'completed_congregation') {
          prayerPoints += 100;
          prayerCount++;
        } else if (val === 'completed_individual') {
          prayerPoints += 80;
          prayerCount++;
        } else if (val === 'missed') {
          prayerPoints += 0;
          prayerCount++;
        }
        // excused does not count
      } else {
        // missed by omission
        prayerPoints += 0;
        prayerCount++;
      }
    });
  });
  const prayerScore = prayerCount > 0 ? Math.round(prayerPoints / prayerCount) : 75;

  // 2. Habits Score (Last 7 days)
  // Percentage of habits completed vs expected
  let habitCompleted = 0;
  const habitExpected = habits.length * 7;
  
  last7Dates.forEach(date => {
    habits.forEach(h => {
      const logged = habitLogs.find(l => l.habitId === h.id && l.loggedDate === date && l.completed);
      if (logged) habitCompleted++;
    });
  });
  const habitsScore = habitExpected > 0 ? Math.round((habitCompleted / habitExpected) * 100) : 70;

  // 3. Goals Score (Average active goals progress)
  const activeGoals = goals.filter(g => g.status === 'in_progress');
  const goalsScore = activeGoals.length > 0 
    ? Math.round(activeGoals.reduce((sum, g) => sum + g.progress, 0) / activeGoals.length)
    : 50;

  // 4. Screen Time Score (Focus Score)
  // Expected social/distraction time < 90 mins daily.
  // 100% at 0 mins social, 0% at 240+ mins social.
  let totalDistractionMinutes = 0;
  let screenDays = 0;

  last7Dates.forEach(date => {
    const logs = screentimeLogs.filter(s => s.loggedDate === date && s.category === 'distraction');
    if (logs.length > 0) {
      totalDistractionMinutes += logs.reduce((sum, l) => sum + l.durationMinutes, 0);
      screenDays++;
    }
  });
  const avgSocialMins = screenDays > 0 ? totalDistractionMinutes / screenDays : 45;
  const screentimeScore = Math.max(0, Math.min(100, Math.round(100 - (avgSocialMins / 200) * 100)));

  // 5. No Porn Recovery Score
  // 100% if no relapses in last 30 days. -35 points per relapse.
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const relapses = recoveryLogs.filter(
    l => l.eventType === 'relapse' && new Date(l.createdAt) >= thirtyDaysAgo
  );
  const nopornScore = Math.max(0, 100 - relapses.length * 35);

  // 6. Learning Score (Target: 5 hours = 300 minutes coding/study per week)
  let totalLearnMinutes = 0;
  last7Dates.forEach(date => {
    const logs = learningLogs.filter(l => l.createdAt.startsWith(date));
    totalLearnMinutes += logs.reduce((sum, l) => sum + l.durationMinutes, 0);
  });
  const learningScore = Math.min(100, Math.round((totalLearnMinutes / 300) * 100));

  // 7. Finance Score
  // Savings rate indicator + budget adherence
  // savings_rate = savings / total income
  let incomeTotal = 0;
  let expenseTotal = 0;
  let savingsTotal = 0;

  transactions.forEach(t => {
    if (t.type === 'income') incomeTotal += t.amount;
    else if (t.type === 'expense') expenseTotal += t.amount;
    else if (t.type === 'investment') savingsTotal += t.amount;
  });

  let financeScore = 70;
  if (incomeTotal > 0) {
    const savingsRate = savingsTotal / incomeTotal;
    const surplusRate = (incomeTotal - expenseTotal) / incomeTotal;
    financeScore = Math.max(10, Math.min(100, Math.round(savingsRate * 150 + surplusRate * 50)));
  }

  // 8. Health Score
  // Weighted: Steps (avg 8,000 = 100 pts) 40%, sleep duration (avg 7.5 hrs = 100 pts) 30%, sleep quality (avg 8/10 = 100 pts) 30%
  let totalSteps = 0;
  let totalSleepDuration = 0;
  let totalSleepQuality = 0;
  let healthDays = 0;

  last7Dates.forEach(date => {
    const log = healthLogs.find(h => h.loggedDate === date);
    if (log) {
      totalSteps += log.stepsCount || 0;
      totalSleepDuration += log.sleepDurationHours || 0;
      totalSleepQuality += log.sleepQuality || 0;
      healthDays++;
    }
  });

  let healthScore = 75;
  if (healthDays > 0) {
    const avgSteps = totalSteps / healthDays;
    const avgSleep = totalSleepDuration / healthDays;
    const avgQuality = totalSleepQuality / healthDays;

    const stepsPt = Math.min(100, (avgSteps / 8500) * 100);
    const sleepPt = Math.min(100, (avgSleep / 7.5) * 100);
    const qualityPt = Math.min(100, (avgQuality / 8) * 100);

    healthScore = Math.round(stepsPt * 0.4 + sleepPt * 0.3 + qualityPt * 0.3);
  }

  // Weighted Life Score calculation
  // Prayer (20%), Habits (15%), Goals (10%), Screen Time (10%), No Porn (15%), Learning (10%), Finance (10%), Health (10%)
  const overall = Math.round(
    prayerScore * 0.20 +
    habitsScore * 0.15 +
    goalsScore * 0.10 +
    screentimeScore * 0.10 +
    nopornScore * 0.15 +
    learningScore * 0.10 +
    financeScore * 0.10 +
    healthScore * 0.10
  );

  return {
    prayer: prayerScore,
    habits: habitsScore,
    goals: goalsScore,
    screentime: screentimeScore,
    noporn: nopornScore,
    learning: learningScore,
    finance: financeScore,
    health: healthScore,
    overall
  };
};

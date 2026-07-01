-- ====================================================================
-- DISCIPLINEOS AI - SUPABASE / POSTGRESQL PRODUCTION SCHEMA
-- ====================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. USERS PROFILE TABLE
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    updated_at timestamp with time zone,
    username text unique,
    full_name text,
    avatar_url text,
    current_streak integer default 0,
    best_streak integer default 0,
    level integer default 1,
    xp integer default 0,
    focus_score integer default 100,
    life_score integer default 100,
    future_identities text[] default '{}', -- e.g., '{"Strong Muslim", "Full Stack Developer"}'
    onboarding_completed boolean default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. GOALS TABLE
create table public.goals (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    title text not null,
    description text,
    target_date date,
    status text default 'in_progress' check (status in ('in_progress', 'completed', 'archived')),
    progress numeric(5,2) default 0.00,
    ai_roadmap jsonb default '{}'::jsonb, -- AI generated roadmap milestones & steps
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. GOAL MILESTONES TABLE
create table public.milestones (
    id uuid default uuid_generate_v4() primary key,
    goal_id uuid references public.goals(id) on delete cascade not null,
    title text not null,
    description text,
    due_date date,
    is_completed boolean default false,
    completed_at timestamp with time zone,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. TASKS TABLE
create table public.tasks (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    goal_id uuid references public.goals(id) on delete set null,
    milestone_id uuid references public.milestones(id) on delete set null,
    title text not null,
    description text,
    status text default 'todo' check (status in ('todo', 'in_progress', 'completed')),
    priority text default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
    category text default 'general', -- e.g., 'work', 'health', 'learning', 'spirituality'
    due_date date,
    recurrence text default 'none' check (recurrence in ('none', 'daily', 'weekly', 'monthly', 'yearly')),
    completed_at timestamp with time zone,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. HABITS TABLE
create table public.habits (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    title text not null,
    description text,
    frequency text default 'daily' check (frequency in ('daily', 'weekly', 'monthly')),
    streak integer default 0,
    best_streak integer default 0,
    is_custom boolean default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. HABIT TRACKING LOGS (Heatmap entries)
create table public.habit_logs (
    id uuid default uuid_generate_v4() primary key,
    habit_id uuid references public.habits(id) on delete cascade not null,
    logged_date date not null,
    completed boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(habit_id, logged_date)
);

-- 7. PRAYER COMPANION LOGS
create table public.prayer_logs (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    logged_date date not null,
    fajr text default 'missed' check (fajr in ('completed_congregation', 'completed_individual', 'missed', 'excused')),
    dhuhr text default 'missed' check (dhuhr in ('completed_congregation', 'completed_individual', 'missed', 'excused')),
    asr text default 'missed' check (asr in ('completed_congregation', 'completed_individual', 'missed', 'excused')),
    maghrib text default 'missed' check (maghrib in ('completed_congregation', 'completed_individual', 'missed', 'excused')),
    isha text default 'missed' check (isha in ('completed_congregation', 'completed_individual', 'missed', 'excused')),
    quran_pages_read integer default 0,
    dhikr_count integer default 0,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, logged_date)
);

-- 8. NO PORN RECOVERY MODULE
create table public.recovery_logs (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    event_type text not null check (event_type in ('relapse', 'urge_overcome', 'journal_entry')),
    severity integer check (severity between 1 and 5), -- Urge strength if urge_overcome
    trigger_factor text, -- e.g., 'boredom', 'stress', 'instagram', 'late_night'
    mood_before text,
    mood_after text,
    notes text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 9. SCREEN TIME TRACKING
create table public.screentime_logs (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    logged_date date not null,
    app_name text not null, -- e.g., 'Instagram', 'YouTube', 'Chrome'
    duration_minutes integer not null,
    category text default 'distraction' check (category in ('productive', 'utility', 'distraction', 'social')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, logged_date, app_name)
);

-- 10. FINANCE TRACKING
create table public.finance_transactions (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    type text not null check (type in ('income', 'expense', 'investment', 'debt_payment')),
    amount numeric(12,2) not null,
    category text not null, -- e.g., 'Food', 'Travel', 'Education', 'Bills'
    description text,
    transaction_date date not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 11. LEARNING MODULE
create table public.learning_logs (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    topic text not null, -- e.g., 'Frontend React', 'System Design', 'DSA'
    activity_type text default 'study' check (activity_type in ('study', 'coding', 'practice', 'reading')),
    duration_minutes integer not null,
    source_name text, -- e.g., 'Udemy Course', 'LeetCode'
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 12. HEALTH & SLEEP MODULE
create table public.health_logs (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    logged_date date not null,
    unique(user_id, logged_date),
    weight_kg numeric(5,2),
    calories_consumed integer,
    water_intake_ml integer,
    steps_count integer,
    sleep_duration_hours numeric(4,2),
    sleep_quality integer check (sleep_quality between 1 and 10),
    sleep_start timestamp with time zone,
    sleep_end timestamp with time zone,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 13. JOURNAL ENTRY TABLE
create table public.journal_entries (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    logged_date date not null,
    type text not null check (type in ('morning', 'night', 'gratitude', 'urge', 'general')),
    content text not null,
    mood text not null, -- e.g., 'happy', 'focused', 'anxious', 'tired'
    ai_sentiment text,
    ai_reflection_analysis jsonb default '{}'::jsonb, -- AI response with keywords, suggestions
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, logged_date, type)
);

-- 14. REPORTS (Daily, Weekly, Monthly Summary Table)
create table public.analytics_reports (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    type text not null check (type in ('daily', 'weekly', 'monthly')),
    start_date date not null,
    end_date date not null,
    scores jsonb not null, -- e.g., {prayer_score: 95, habit_score: 80, finance_score: 90}
    overall_discipline_score integer not null,
    ai_summary text,
    ai_suggestions text[],
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 15. GAMIFICATION ACHIEVEMENTS
create table public.achievements (
    id uuid default uuid_generate_v4() primary key,
    code text unique not null, -- e.g., '30_days_prayer', '100_study_hours'
    title text not null,
    description text not null,
    xp_reward integer not null,
    badge_icon text not null -- Icon identifier
);

create table public.user_achievements (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    achievement_id uuid references public.achievements(id) on delete cascade not null,
    unlocked_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, achievement_id)
);

-- ====================================================================
-- RLS (ROW LEVEL SECURITY) POLICIES
-- ====================================================================

alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.milestones enable row level security;
alter table public.tasks enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.prayer_logs enable row level security;
alter table public.recovery_logs enable row level security;
alter table public.screentime_logs enable row level security;
alter table public.finance_transactions enable row level security;
alter table public.learning_logs enable row level security;
alter table public.health_logs enable row level security;
alter table public.journal_entries enable row level security;
alter table public.analytics_reports enable row level security;
alter table public.user_achievements enable row level security;

-- Setup generic select/insert/update/delete policies for current authenticated user
create policy "Users can view and manage their own profiles"
    on public.profiles for all using (auth.uid() = id);

create policy "Users can view and manage their own goals"
    on public.goals for all using (auth.uid() = user_id);

create policy "Users can view and manage their own milestones"
    on public.milestones for all using (
        exists (select 1 from public.goals g where g.id = milestones.goal_id and g.user_id = auth.uid())
    );

create policy "Users can view and manage their own tasks"
    on public.tasks for all using (auth.uid() = user_id);

create policy "Users can view and manage their own habits"
    on public.habits for all using (auth.uid() = user_id);

create policy "Users can view and manage their own habit logs"
    on public.habit_logs for all using (
        exists (select 1 from public.habits h where h.id = habit_logs.habit_id and h.user_id = auth.uid())
    );

create policy "Users can view and manage their own prayer logs"
    on public.prayer_logs for all using (auth.uid() = user_id);

create policy "Users can view and manage their own recovery logs"
    on public.recovery_logs for all using (auth.uid() = user_id);

create policy "Users can view and manage their own screen time logs"
    on public.screentime_logs for all using (auth.uid() = user_id);

create policy "Users can view and manage their own finance transactions"
    on public.finance_transactions for all using (auth.uid() = user_id);

create policy "Users can view and manage their own learning logs"
    on public.learning_logs for all using (auth.uid() = user_id);

create policy "Users can view and manage their own health logs"
    on public.health_logs for all using (auth.uid() = user_id);

create policy "Users can view and manage their own journal entries"
    on public.journal_entries for all using (auth.uid() = user_id);

create policy "Users can view and manage their own analytics reports"
    on public.analytics_reports for all using (auth.uid() = user_id);

create policy "Users can view and manage their own achievements"
    on public.user_achievements for all using (auth.uid() = user_id);

-- Setup index for optimization
create index idx_goals_user on public.goals(user_id);
create index idx_tasks_user on public.tasks(user_id);
create index idx_habits_user on public.habits(user_id);
create index idx_prayer_user_date on public.prayer_logs(user_id, logged_date);
create index idx_finance_user_date on public.finance_transactions(user_id, transaction_date);
create index idx_screentime_user_date on public.screentime_logs(user_id, logged_date);
create index idx_journal_user_date on public.journal_entries(user_id, logged_date);
create index idx_health_user_date on public.health_logs(user_id, logged_date);

-- ============================================================
-- TaskCo — Supabase SQL Schema
-- Paste this entire file into: Supabase Dashboard → SQL Editor → New Query → Run
-- ============================================================

-- ─────────────────────────────────────────────
-- 0. Auth session duration: 7 days (604800 seconds)
-- ─────────────────────────────────────────────
-- Set JWT expiry to 7 days via Supabase Dashboard:
--   Authentication → Settings → JWT Expiry → 604800
-- Or via the Management API. The SQL below updates the auth config if available.
-- Note: This may require Supabase CLI or Dashboard for some projects.

-- ─────────────────────────────────────────────
-- 1. PROFILES — auto-created on user signup
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT,
  email       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles: user can read own"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "profiles: user can update own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Auto-create profile row when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- ─────────────────────────────────────────────
-- 2. TASKS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.tasks (
  id          TEXT        PRIMARY KEY,
  user_id     UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       TEXT        NOT NULL,
  description TEXT        DEFAULT '',
  status      TEXT        NOT NULL DEFAULT 'not_started'
                          CHECK (status IN ('not_started', 'in_progress', 'completed')),
  priority    TEXT        NOT NULL DEFAULT 'medium'
                          CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  start_date  DATE,
  due_date    DATE,
  "group"     TEXT        DEFAULT 'General',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tasks: user reads own"
  ON public.tasks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "tasks: user inserts own"
  ON public.tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "tasks: user updates own"
  ON public.tasks FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "tasks: user deletes own"
  ON public.tasks FOR DELETE
  USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_tasks_user_id     ON public.tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date     ON public.tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_status       ON public.tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at   ON public.tasks(created_at DESC);


-- ─────────────────────────────────────────────
-- 3. POMODORO SESSIONS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.pomodoro_sessions (
  id               TEXT        PRIMARY KEY,
  user_id          UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id          TEXT        REFERENCES public.tasks(id) ON DELETE SET NULL,
  task_title       TEXT,
  mode             TEXT        NOT NULL DEFAULT 'focus'
                               CHECK (mode IN ('focus', 'shortBreak', 'longBreak')),
  duration_minutes INTEGER     NOT NULL DEFAULT 25,
  completed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.pomodoro_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "pomodoro: user reads own"
  ON public.pomodoro_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "pomodoro: user inserts own"
  ON public.pomodoro_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "pomodoro: user deletes own"
  ON public.pomodoro_sessions FOR DELETE
  USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pomodoro_user_id      ON public.pomodoro_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_pomodoro_completed_at ON public.pomodoro_sessions(completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_pomodoro_task_id      ON public.pomodoro_sessions(task_id);


-- ─────────────────────────────────────────────
-- 4. Auto-update updated_at on tasks
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tasks_set_updated_at ON public.tasks;
CREATE TRIGGER tasks_set_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();


-- ─────────────────────────────────────────────
-- Done. Next steps:
-- 1. Jalankan SQL ini di Supabase Dashboard → SQL Editor
-- 2. Buka Authentication → Settings → JWT Expiry → set ke 604800 (7 hari)
-- 3. Salin Project URL & anon key ke file .env:
--      VITE_SUPABASE_URL=https://xxx.supabase.co
--      VITE_SUPABASE_ANON_KEY=eyJ...
-- ─────────────────────────────────────────────

import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';

const TaskContext = createContext(null);

const STORAGE_KEY = 'taskco_local_tasks_v2';

// Helper to format date strings YYYY-MM-DD
export function formatDateISO(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// Generate realistic seed tasks centered around current date
function getInitialSeedTasks() {
  const today = new Date();
  const dMinus2 = formatDateISO(addDays(today, -2));
  const dMinus1 = formatDateISO(addDays(today, -1));
  const d0 = formatDateISO(today);
  const dPlus1 = formatDateISO(addDays(today, 1));
  const dPlus2 = formatDateISO(addDays(today, 2));
  const dPlus3 = formatDateISO(addDays(today, 3));
  const dPlus5 = formatDateISO(addDays(today, 5));
  const dPlus7 = formatDateISO(addDays(today, 7));

  return [
    {
      id: 'task-101',
      title: 'Review Supabase Auth & Session Refresh',
      description: 'Audit session persistence and ensure token refresh behaves cleanly across multiple browser tabs.',
      status: 'in_progress',
      priority: 'high',
      start_date: dMinus1,
      due_date: dPlus1,
      group: 'Backend',
      created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'task-102',
      title: 'Refactor Task List into Unified Table Row Format',
      description: 'Remove multi-column Kanban board and unify task views into accessible, sorted rows with inline status selection.',
      status: 'in_progress',
      priority: 'urgent',
      start_date: dMinus2,
      due_date: d0,
      group: 'Frontend',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'task-103',
      title: 'Monochrome Palette & Contrast Verification',
      description: 'Test all text tokens against WCAG AA standards in both light and dark mode.',
      status: 'completed',
      priority: 'medium',
      start_date: dMinus2,
      due_date: dMinus1,
      group: 'Design',
      created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'task-104',
      title: 'Implement Lightweight Timeline Schedule Chart',
      description: 'Build horizontal date axis chart with week and month views, overdue highlights, and bottleneck alerts.',
      status: 'in_progress',
      priority: 'high',
      start_date: d0,
      due_date: dPlus3,
      group: 'Frontend',
      created_at: new Date(Date.now() - 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'task-105',
      title: 'Background-Resilient Pomodoro Focus Engine',
      description: 'Use absolute timestamp calculation to avoid timer drift when the tab is backgrounded or suspended.',
      status: 'not_started',
      priority: 'medium',
      start_date: dPlus1,
      due_date: dPlus2,
      group: 'Frontend',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'task-106',
      title: 'Prepare TaskCo Project Showcase Documentation',
      description: 'Compile core workflows, architecture decisions, and demo guidelines for the team.',
      status: 'not_started',
      priority: 'low',
      start_date: dPlus2,
      due_date: dPlus7,
      group: 'General',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'task-107',
      title: 'Draft API Contract for Multi-Member Workspaces',
      description: 'Define member roles and workspace invitation payload structure.',
      status: 'not_started',
      priority: 'medium',
      start_date: dPlus1,
      due_date: dPlus5,
      group: 'Backend',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  ];
}

export function TaskProvider({ children }) {
  const { user } = useAuth();

  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore parse error
    }
    return getInitialSeedTasks();
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // ignore storage error
    }
  }, [tasks]);

  // Fetch tasks from Supabase when user is authenticated
  useEffect(() => {
    let isMounted = true;

    async function fetchTasks() {
      if (!isSupabaseConfigured || !user || user.isGuest) return;

      try {
        setLoading(true);
        const { data, error: sbError } = await supabase
          .from('tasks')
          .select('*')
          .order('created_at', { ascending: false });

        if (sbError) {
          console.warn('Supabase fetch error, using local fallback:', sbError.message);
          return;
        }

        if (isMounted && data && data.length > 0) {
          setTasks(data);
        }
      } catch (err) {
        console.warn('Supabase connect error:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchTasks();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const createTask = useCallback(async (taskInput) => {
    const newTask = {
      id: `task-${Date.now()}`,
      user_id: user?.id || 'guest-user-session',
      title: taskInput.title.trim(),
      description: taskInput.description ? taskInput.description.trim() : '',
      status: taskInput.status || 'not_started',
      priority: taskInput.priority || 'medium',
      start_date: taskInput.start_date || formatDateISO(new Date()),
      due_date: taskInput.due_date || formatDateISO(addDays(new Date(), 1)),
      group: taskInput.group ? taskInput.group.trim() : 'General',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);

    // Try Supabase insert if logged in
    if (isSupabaseConfigured && user && !user.isGuest) {
      try {
        await supabase.from('tasks').insert([
          {
            id: newTask.id,
            user_id: user.id,
            title: newTask.title,
            description: newTask.description,
            status: newTask.status,
            priority: newTask.priority,
            start_date: newTask.start_date,
            due_date: newTask.due_date,
            group: newTask.group,
          }
        ]);
      } catch (err) {
        console.warn('Supabase insert skipped, saved locally:', err);
      }
    }

    return newTask;
  }, [user]);

  const updateTask = useCallback(async (taskId, updates) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, ...updates, updated_at: new Date().toISOString() }
          : t
      )
    );

    if (isSupabaseConfigured && user && !user.isGuest) {
      try {
        await supabase
          .from('tasks')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('id', taskId);
      } catch (err) {
        console.warn('Supabase update skipped, updated locally:', err);
      }
    }
  }, [user]);

  const deleteTask = useCallback(async (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    if (isSupabaseConfigured && user && !user.isGuest) {
      try {
        await supabase.from('tasks').delete().eq('id', taskId);
      } catch (err) {
        console.warn('Supabase delete skipped, deleted locally:', err);
      }
    }
  }, [user]);

  const toggleTaskStatus = useCallback(async (taskId, explicitStatus) => {
    let resolvedStatus = explicitStatus;

    setTasks((prev) => {
      const task = prev.find((t) => t.id === taskId);
      if (!task) return prev;

      if (!resolvedStatus) {
        if (task.status === 'completed') resolvedStatus = 'not_started';
        else if (task.status === 'not_started') resolvedStatus = 'in_progress';
        else resolvedStatus = 'completed';
      }

      return prev.map((t) =>
        t.id === taskId
          ? { ...t, status: resolvedStatus, updated_at: new Date().toISOString() }
          : t
      );
    });

    if (isSupabaseConfigured && user && !user.isGuest && resolvedStatus) {
      try {
        await supabase
          .from('tasks')
          .update({ status: resolvedStatus, updated_at: new Date().toISOString() })
          .eq('id', taskId);
      } catch (err) {
        console.warn('Supabase status toggle fallback to local:', err);
      }
    }
  }, [user]);

  const getTaskById = useCallback(
    (taskId) => {
      return tasks.find((t) => String(t.id) === String(taskId));
    },
    [tasks]
  );

  // Derived Metrics & Heuristic Bottlenecks
  const analytics = useMemo(() => {
    const todayStr = formatDateISO(new Date());
    const tomorrowStr = formatDateISO(addDays(new Date(), 1));
    const twoDaysStr = formatDateISO(addDays(new Date(), 2));

    let completedCount = 0;
    let inProgressCount = 0;
    let notStartedCount = 0;
    const overdueTasks = [];
    const dueTodayTasks = [];
    const approachingTasks = [];
    const urgentTasks = [];

    const dateClusters = {};

    tasks.forEach((task) => {
      if (task.status === 'completed') {
        completedCount += 1;
        return;
      }

      if (task.status === 'in_progress') inProgressCount += 1;
      if (task.status === 'not_started') notStartedCount += 1;
      if (task.priority === 'urgent') urgentTasks.push(task);

      if (task.due_date) {
        dateClusters[task.due_date] = (dateClusters[task.due_date] || 0) + 1;

        if (task.due_date < todayStr) {
          overdueTasks.push(task);
        } else if (task.due_date === todayStr) {
          dueTodayTasks.push(task);
        } else if (task.due_date <= twoDaysStr) {
          approachingTasks.push(task);
        }
      }
    });

    // Detect bottlenecks
    const bottlenecks = [];

    if (overdueTasks.length > 0) {
      bottlenecks.push({
        type: 'overdue',
        title: `${overdueTasks.length} task overdue`,
        detail: `Ada ${overdueTasks.length} tugas yang melewati tanggal deadline dan belum selesai.`,
        tasks: overdueTasks,
      });
    }

    if (dueTodayTasks.length + approachingTasks.length >= 3) {
      bottlenecks.push({
        type: 'congestion',
        title: 'Beban deadline padat (48 jam ke depan)',
        detail: `${dueTodayTasks.length + approachingTasks.length} tugas jatuh tempo hari ini atau dalam 2 hari ke depan.`,
        tasks: [...dueTodayTasks, ...approachingTasks],
      });
    }

    Object.entries(dateClusters).forEach(([date, count]) => {
      if (count >= 3 && date >= todayStr) {
        bottlenecks.push({
          type: 'cluster',
          title: `Penumpukan jadwal pada ${date}`,
          detail: `Terdapat ${count} tugas dengan tenggat waktu bersamaan pada tanggal ${date}.`,
          tasks: tasks.filter((t) => t.due_date === date && t.status !== 'completed'),
        });
      }
    });

    const activeCount = inProgressCount + notStartedCount;
    const totalCount = tasks.length;
    const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
      totalCount,
      activeCount,
      completedCount,
      inProgressCount,
      notStartedCount,
      overdueTasks,
      dueTodayTasks,
      approachingTasks,
      urgentTasks,
      bottlenecks,
      completionRate,
    };
  }, [tasks]);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        error,
        createTask,
        updateTask,
        deleteTask,
        toggleTaskStatus,
        getTaskById,
        analytics,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}

import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';

const TaskContext = createContext(null);

const STORAGE_KEY = 'taskco_local_tasks_v3';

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

export function TaskProvider({ children }) {
  const { user } = useAuth();

  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore parse error
    }
    return [];
  });

  const [loading, setLoading] = useState(false);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [error, setError] = useState(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // ignore storage error
    }
  }, [tasks]);

  // Fetch tasks and subtasks from Supabase when user is authenticated
  useEffect(() => {
    let isMounted = true;

    async function fetchTasks() {
      if (!isSupabaseConfigured || !user || user.isGuest) {
        if (isMounted) setInitialLoaded(true);
        return;
      }

      try {
        if (!initialLoaded) {
          setLoading(true);
        }
        const { data: tasksData, error: sbError } = await supabase
          .from('tasks')
          .select('*')
          .order('created_at', { ascending: false });

        if (sbError) {
          console.warn('Supabase fetch error, using local fallback:', sbError.message);
          return;
        }

        // Try fetching subtasks from relational 'subtasks' table
        let subtasksData = [];
        try {
          const { data: subs, error: subError } = await supabase
            .from('subtasks')
            .select('*')
            .order('created_at', { ascending: true });

          if (!subError && subs) {
            subtasksData = subs;
          }
        } catch {
          // Relational subtasks table optional fallback
        }

        const mergedRemote = (tasksData || []).map((t) => {
          const relSubs = subtasksData.filter((s) => s.task_id === t.id);
          return {
            ...t,
            subtasks: relSubs.length > 0 ? relSubs : (Array.isArray(t.subtasks) ? t.subtasks : []),
          };
        });

        if (isMounted) {
          setTasks((currentTasks) => {
            const remoteIds = new Set(mergedRemote.map((t) => String(t.id)));
            // Keep local tasks that haven't been pushed to Supabase yet so they are never lost on refresh
            const unsynced = currentTasks.filter((lt) => !remoteIds.has(String(lt.id)));

            // Background-sync any unsynced local tasks to Supabase
            if (unsynced.length > 0) {
              (async () => {
                for (const t of unsynced) {
                  try {
                    const taskPayload = {
                      id: t.id,
                      user_id: user.id,
                      title: t.title,
                      description: t.description || '',
                      status: t.status || 'not_started',
                      priority: t.priority || 'medium',
                      start_date: t.start_date || null,
                      due_date: t.due_date || null,
                      group: t.group || 'General',
                    };
                    await supabase.from('tasks').upsert([taskPayload]);

                    if (Array.isArray(t.subtasks) && t.subtasks.length > 0) {
                      const subsPayload = t.subtasks.map((s) => ({
                        id: s.id || `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
                        task_id: t.id,
                        user_id: user.id,
                        title: s.title,
                        status: s.status || 'not_started',
                      }));
                      await supabase.from('subtasks').upsert(subsPayload);
                    }
                  } catch (syncErr) {
                    console.warn('Sync fallback error:', syncErr);
                  }
                }
              })();
            }

            return [...unsynced, ...mergedRemote];
          });
        }
      } catch (err) {
        console.warn('Supabase connect error:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
          setInitialLoaded(true);
        }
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
      subtasks: taskInput.subtasks || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);

    // Try Supabase insert if logged in
    if (isSupabaseConfigured && user && !user.isGuest) {
      try {
        const taskPayload = {
          id: newTask.id,
          user_id: user.id,
          title: newTask.title,
          description: newTask.description || '',
          status: newTask.status,
          priority: newTask.priority,
          start_date: newTask.start_date || null,
          due_date: newTask.due_date || null,
          group: newTask.group || 'General',
        };

        const { error: insertError } = await supabase.from('tasks').insert([taskPayload]);
        if (insertError) {
          console.error('Supabase task insert error:', insertError.message, insertError);
        } else if (Array.isArray(newTask.subtasks) && newTask.subtasks.length > 0) {
          const subtasksPayload = newTask.subtasks.map((st) => ({
            id: st.id || `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            task_id: newTask.id,
            user_id: user.id,
            title: st.title,
            status: st.status || 'not_started',
          }));
          const { error: subErr } = await supabase.from('subtasks').insert(subtasksPayload);
          if (subErr) {
            console.error('Supabase subtasks insert error:', subErr.message, subErr);
          }
        }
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
        const { subtasks: _, ...cleanUpdates } = updates;
        if (cleanUpdates.start_date === '') cleanUpdates.start_date = null;
        if (cleanUpdates.due_date === '') cleanUpdates.due_date = null;

        const { error: updateErr } = await supabase
          .from('tasks')
          .update({ ...cleanUpdates, updated_at: new Date().toISOString() })
          .eq('id', taskId);

        if (updateErr) {
          console.error('Supabase update task error:', updateErr.message, updateErr);
        }
      } catch (err) {
        console.warn('Supabase update skipped, updated locally:', err);
      }
    }
  }, [user]);

  const addSubtask = useCallback(async (taskId, subtaskTitle) => {
    if (!subtaskTitle.trim()) return;

    const newSubtask = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      task_id: taskId,
      user_id: user?.id || 'guest-user-session',
      title: subtaskTitle.trim(),
      status: 'not_started',
      created_at: new Date().toISOString(),
    };

    let updatedSubtasks = [];
    let updatedParentStatus = null;

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const currentSubs = Array.isArray(t.subtasks) ? t.subtasks : [];
          updatedSubtasks = [...currentSubs, newSubtask];
          updatedParentStatus = t.status === 'completed' ? 'in_progress' : t.status;
          return {
            ...t,
            subtasks: updatedSubtasks,
            status: updatedParentStatus,
            updated_at: new Date().toISOString(),
          };
        }
        return t;
      })
    );

    if (isSupabaseConfigured && user && !user.isGuest) {
      try {
        // 1. Insert into relational 'subtasks' table
        await supabase.from('subtasks').insert([
          {
            id: newSubtask.id,
            task_id: taskId,
            user_id: user.id,
            title: newSubtask.title,
            status: newSubtask.status,
          }
        ]);

        // 2. Also update parent task status
        if (updatedParentStatus) {
          await supabase
            .from('tasks')
            .update({ status: updatedParentStatus, updated_at: new Date().toISOString() })
            .eq('id', taskId);
        }
      } catch (err) {
        console.warn('Supabase addSubtask update skipped:', err);
      }
    }
  }, [user]);

  const toggleSubtaskStatus = useCallback(async (taskId, subtaskId, explicitStatus) => {
    let updatedSubtasks = [];
    let updatedParentStatus = null;
    let targetSubStatus = null;

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const currentSubs = Array.isArray(t.subtasks) ? t.subtasks : [];
          updatedSubtasks = currentSubs.map((sub) => {
            if (sub.id === subtaskId) {
              let nextStatus = explicitStatus;
              if (!nextStatus) {
                if (sub.status === 'completed') nextStatus = 'not_started';
                else if (sub.status === 'not_started') nextStatus = 'in_progress';
                else nextStatus = 'completed';
              }
              targetSubStatus = nextStatus;
              return { ...sub, status: nextStatus };
            }
            return sub;
          });

          const totalSubs = updatedSubtasks.length;
          const completedSubs = updatedSubtasks.filter((s) => s.status === 'completed').length;
          if (totalSubs > 0 && completedSubs === totalSubs) {
            updatedParentStatus = 'completed';
          } else if (completedSubs > 0 || updatedSubtasks.some((s) => s.status === 'in_progress')) {
            updatedParentStatus = 'in_progress';
          } else {
            updatedParentStatus = t.status;
          }

          return {
            ...t,
            subtasks: updatedSubtasks,
            status: updatedParentStatus,
            updated_at: new Date().toISOString(),
          };
        }
        return t;
      })
    );

    if (isSupabaseConfigured && user && !user.isGuest) {
      try {
        // Update relational subtasks table
        if (targetSubStatus) {
          await supabase
            .from('subtasks')
            .update({ status: targetSubStatus, updated_at: new Date().toISOString() })
            .eq('id', subtaskId);
        }

        // Update parent task
        if (updatedParentStatus) {
          await supabase
            .from('tasks')
            .update({
              status: updatedParentStatus,
              updated_at: new Date().toISOString(),
            })
            .eq('id', taskId);
        }
      } catch (err) {
        console.warn('Supabase toggleSubtaskStatus update skipped:', err);
      }
    }
  }, [user]);

  const updateSubtask = useCallback(async (taskId, subtaskId, updates) => {
    let updatedSubtasks = [];

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const currentSubs = Array.isArray(t.subtasks) ? t.subtasks : [];
          updatedSubtasks = currentSubs.map((sub) =>
            sub.id === subtaskId ? { ...sub, ...updates } : sub
          );
          return {
            ...t,
            subtasks: updatedSubtasks,
            updated_at: new Date().toISOString(),
          };
        }
        return t;
      })
    );

    if (isSupabaseConfigured && user && !user.isGuest) {
      try {
        await supabase
          .from('subtasks')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('id', subtaskId);

        await supabase
          .from('tasks')
          .update({ updated_at: new Date().toISOString() })
          .eq('id', taskId);
      } catch (err) {
        console.warn('Supabase updateSubtask skipped:', err);
      }
    }
  }, [user]);

  const deleteSubtask = useCallback(async (taskId, subtaskId) => {
    let updatedSubtasks = [];

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const currentSubs = Array.isArray(t.subtasks) ? t.subtasks : [];
          updatedSubtasks = currentSubs.filter((sub) => sub.id !== subtaskId);
          return {
            ...t,
            subtasks: updatedSubtasks,
            updated_at: new Date().toISOString(),
          };
        }
        return t;
      })
    );

    if (isSupabaseConfigured && user && !user.isGuest) {
      try {
        await supabase.from('subtasks').delete().eq('id', subtaskId);

        await supabase
          .from('tasks')
          .update({ updated_at: new Date().toISOString() })
          .eq('id', taskId);
      } catch (err) {
        console.warn('Supabase deleteSubtask skipped:', err);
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
        addSubtask,
        toggleSubtaskStatus,
        updateSubtask,
        deleteSubtask,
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

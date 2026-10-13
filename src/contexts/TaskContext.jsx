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
            const remoteMap = new Map(mergedRemote.map((t) => [String(t.id), t]));
            const localMap = new Map(currentTasks.map((t) => [String(t.id), t]));
            const tasksToSync = [];
            const merged = [];

            for (const [id, remoteTask] of remoteMap.entries()) {
              const localTask = localMap.get(id);
              if (
                localTask &&
                localTask.updated_at &&
                remoteTask.updated_at &&
                new Date(localTask.updated_at).getTime() > new Date(remoteTask.updated_at).getTime()
              ) {
                merged.push(localTask);
                tasksToSync.push(localTask);
              } else {
                merged.push(remoteTask);
              }
            }

            for (const [id, localTask] of localMap.entries()) {
              if (!remoteMap.has(id)) {
                merged.push(localTask);
                tasksToSync.push(localTask);
              }
            }

            if (tasksToSync.length > 0) {
              (async () => {
                for (const t of tasksToSync) {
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
                      updated_at: t.updated_at || new Date().toISOString(),
                    };
                    await supabase.from('tasks').upsert([taskPayload]);

                    if (Array.isArray(t.subtasks) && t.subtasks.length > 0) {
                      const subsPayload = t.subtasks.map((s) => ({
                        id: s.id || `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
                        task_id: t.id,
                        user_id: user.id,
                        title: s.title,
                        status: s.status || 'not_started',
                        updated_at: s.updated_at || new Date().toISOString(),
                      }));
                      await supabase.from('subtasks').upsert(subsPayload);
                    }
                  } catch (syncErr) {
                    console.warn('Sync fallback error:', syncErr);
                  }
                }
              })();
            }

            return merged;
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

    const parent = tasks.find((t) => String(t.id) === String(taskId));
    const newSubtask = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      task_id: taskId,
      user_id: user?.id || 'guest-user-session',
      title: subtaskTitle.trim(),
      status: 'not_started',
      created_at: new Date().toISOString(),
    };

    const nextParentStatus = parent?.status === 'completed' ? 'in_progress' : (parent?.status || 'not_started');
    const updatedAt = new Date().toISOString();

    setTasks((prev) =>
      prev.map((t) => {
        if (String(t.id) === String(taskId)) {
          const currentSubs = Array.isArray(t.subtasks) ? t.subtasks : [];
          return {
            ...t,
            subtasks: [...currentSubs, newSubtask],
            status: nextParentStatus,
            updated_at: updatedAt,
          };
        }
        return t;
      })
    );

    if (isSupabaseConfigured && user && !user.isGuest) {
      try {
        const { error: insertErr } = await supabase.from('subtasks').insert([
          {
            id: newSubtask.id,
            task_id: taskId,
            user_id: user.id,
            title: newSubtask.title,
            status: newSubtask.status,
          }
        ]);

        if (insertErr) {
          console.error('Supabase addSubtask insert error:', insertErr.message, insertErr);
        }

        if (parent && nextParentStatus !== parent.status) {
          const { error: updateErr } = await supabase
            .from('tasks')
            .update({ status: nextParentStatus, updated_at: updatedAt })
            .eq('id', taskId);

          if (updateErr) {
            console.error('Supabase addSubtask parent status error:', updateErr.message, updateErr);
          }
        }
      } catch (err) {
        console.warn('Supabase addSubtask update skipped:', err);
      }
    }
  }, [tasks, user]);

  const toggleSubtaskStatus = useCallback(async (taskId, subtaskId, explicitStatus) => {
    const parent = tasks.find((t) => String(t.id) === String(taskId));
    const currentSubs = Array.isArray(parent?.subtasks) ? parent.subtasks : [];
    const targetSub = currentSubs.find((s) => String(s.id) === String(subtaskId));

    let nextSubStatus = explicitStatus;
    if (!nextSubStatus && targetSub) {
      nextSubStatus = targetSub.status === 'completed' ? 'not_started' : 'completed';
    }

    const updatedAt = new Date().toISOString();
    let nextParentStatus = null;

    setTasks((prev) =>
      prev.map((t) => {
        if (String(t.id) === String(taskId)) {
          const subs = Array.isArray(t.subtasks) ? t.subtasks : [];
          const updatedSubs = subs.map((sub) => {
            if (String(sub.id) === String(subtaskId)) {
              const statusToApply = nextSubStatus || (sub.status === 'completed' ? 'not_started' : 'completed');
              nextSubStatus = statusToApply;
              return { ...sub, status: statusToApply };
            }
            return sub;
          });

          const totalSubs = updatedSubs.length;
          const completedSubs = updatedSubs.filter((s) => s.status === 'completed').length;
          if (totalSubs > 0 && completedSubs === totalSubs) {
            nextParentStatus = 'completed';
          } else if (completedSubs > 0 || updatedSubs.some((s) => s.status === 'in_progress')) {
            nextParentStatus = 'in_progress';
          } else {
            nextParentStatus = t.status === 'completed' ? 'not_started' : t.status;
          }

          return {
            ...t,
            subtasks: updatedSubs,
            status: nextParentStatus,
            updated_at: updatedAt,
          };
        }
        return t;
      })
    );

    if (isSupabaseConfigured && user && !user.isGuest && nextSubStatus) {
      try {
        const { error: subErr } = await supabase
          .from('subtasks')
          .update({ status: nextSubStatus, updated_at: updatedAt })
          .eq('id', subtaskId);

        if (subErr) {
          console.error('Supabase subtask toggle error:', subErr.message, subErr);
        }

        if (nextParentStatus && nextParentStatus !== parent?.status) {
          const { error: parentErr } = await supabase
            .from('tasks')
            .update({ status: nextParentStatus, updated_at: updatedAt })
            .eq('id', taskId);

          if (parentErr) {
            console.error('Supabase parent task update error:', parentErr.message, parentErr);
          }
        }
      } catch (err) {
        console.warn('Supabase toggleSubtaskStatus update skipped:', err);
      }
    }
  }, [tasks, user]);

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
    let targetStatus = explicitStatus;
    const updatedAt = new Date().toISOString();

    setTasks((prev) => {
      const task = prev.find((t) => String(t.id) === String(taskId));
      if (!task) return prev;

      if (!targetStatus) {
        targetStatus = task.status === 'completed' ? 'not_started' : 'completed';
      }

      return prev.map((t) =>
        String(t.id) === String(taskId)
          ? { ...t, status: targetStatus, updated_at: updatedAt }
          : t
      );
    });

    if (!targetStatus) {
      const current = tasks.find((t) => String(t.id) === String(taskId));
      if (current) {
        targetStatus = current.status === 'completed' ? 'not_started' : 'completed';
      }
    }

    if (isSupabaseConfigured && user && !user.isGuest && targetStatus) {
      try {
        const { error } = await supabase
          .from('tasks')
          .update({ status: targetStatus, updated_at: updatedAt })
          .eq('id', taskId);

        if (error) {
          console.error('Supabase toggleTaskStatus update error:', error.message, error);
        }
      } catch (err) {
        console.warn('Supabase status toggle fallback to local:', err);
      }
    }
  }, [tasks, user]);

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

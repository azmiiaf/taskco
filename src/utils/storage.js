// Storage Management for TaskCo - Supabase Adapter
// This file acts as the Interface/Service layer that components interact with.
// NOW ASYNCHRONOUS because of Supabase

import { supabase } from "../lib/supabaseClient";

// Helper to standardize responses
const handleResponse = async (promise) => {
  const { data, error } = await promise;
  if (error) {
    console.error("Supabase Error:", error);
    throw error;
  }
  return data;
};

// Realtime Subscription Helper
export const subscribe = (table, callback) => {
  const channel = supabase
    .channel(`public:${table}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: table },
      () => {
        // Fetch fresh data when something changes
        // Optimization: Payload often has the new row, but for a list view we might want to refresh valid data
        // For simplicity now: just invoke callback (likely a refetch function)
        callback();
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};

export const initializeDemoData = () => {
  // No-op for Supabase
  console.log("Supabase initialized");
};

// User Storage
export const userStorage = {
  getAll: async () => {
    return handleResponse(supabase.from("profiles").select("*"));
  },
  getByEmail: async (email) => {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("email", email)
      .single();
    return data;
  },
  getById: async (id) => {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .single();
    return data;
  },
  getByInviteId: async (inviteId) => {
    if (!inviteId) return null;
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("invite_id", inviteId) // Note: PostgreSQL column is invite_id
      .single();
    return data;
  },
  // Auth methods
  setCurrent: () => {
    // No-op, Supabase manages session
  },
  getCurrent: async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    // Map database field names to frontend expectations
    return {
      ...user,
      ...profile,
      inviteId: profile?.invite_id, // Map snake_case to camelCase
    };
  },
  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;

    // Fetch profile data immediately
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();

    return {
      ...data.user,
      ...profile,
      inviteId: profile?.invite_id,
    };
  },
  signup: async (email, password, metaData) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metaData,
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) throw error;

    // For signup, the profile might still be being created by trigger
    // but we can return the basic metadata we just sent
    return {
      ...data.user,
      name: metaData.name,
      avatar: metaData.avatar,
      inviteId: null, // Will be generated
    };
  },
  logout: async () => {
    await supabase.auth.signOut();
  },
  resetPasswordForEmail: async (email) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth`,
    });
    if (error) throw error;
    return data;
  },
  updatePassword: async (newPassword) => {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
    return data;
  },
  create: async (userData) => {
    // Used by AuthPage for local legacy.
    // In Supabase, 'signup' does this.
    return userData;
  },
};

// User Preferences (Stored in LocalStorage for now, or could be a table)
export const userPreferences = {
  // Keep local for UI prefs like pinned workspaces to avoid DB overkill for now
  // Or move to a 'preferences' column in profiles.
  // Let's keep it simple: LocalStorage for UI prefs
  get: (userId) => {
    try {
      const key = `userPrefs_${userId}`;
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : { pinnedWorkspaces: [] };
    } catch {
      return { pinnedWorkspaces: [] };
    }
  },
  set: (userId, prefs) => {
    const key = `userPrefs_${userId}`;
    localStorage.setItem(key, JSON.stringify(prefs));
  },
  isPinned: (userId, workspaceId) => {
    try {
      const key = `userPrefs_${userId}`;
      const stored = localStorage.getItem(key);
      const prefs = stored ? JSON.parse(stored) : { pinnedWorkspaces: [] };
      return (prefs.pinnedWorkspaces || []).includes(workspaceId);
    } catch {
      return false;
    }
  },
};

// Workspace Storage
export const workspaceStorage = {
  getAll: async () => {
    const { data, error } = await supabase
      .from("workspaces")
      .select("*, workspace_members!inner(user_id, role)"); // Inner join ensures we only get workspaces we are members of

    if (error) {
      console.error("Workspace Fetch Error", error);
      return [];
    }

    // Map to expected format
    return data.map((ws) => ({
      ...ws,
      members: ws.workspace_members, // Supabase returns joined data
    }));
  },
  getById: async (id) => {
    const { data, error } = await supabase
      .from("workspaces")
      .select("*, workspace_members(user_id, role, profiles(*))")
      .eq("id", id)
      .single();

    if (error) return null;

    // Transform members to include profile info directly
    const members = data.workspace_members.map((wm) => ({
      ...wm.profiles,
      role: wm.role,
    }));

    return { ...data, members };
  },
  create: async (workspaceData) => {
    console.log("Creating workspace with data:", workspaceData);

    // 1. Insert Workspace
    const { data: ws, error } = await supabase
      .from("workspaces")
      .insert({
        title: workspaceData.name, // Mapping 'name' to 'title'
        description: workspaceData.description,
        icon: workspaceData.icon || "folder",
        // The trigger will auto-add the current user as owner to workspace_members
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase workspace creation error:", error);
      throw error;
    }

    console.log("Workspace created in DB:", ws);
    return ws;
  },
  update: async (id, updates) => {
    // Map 'name' to 'title'
    const dbUpdates = { ...updates };
    if (dbUpdates.name) {
      dbUpdates.title = dbUpdates.name;
      delete dbUpdates.name;
    }

    return handleResponse(
      supabase
        .from("workspaces")
        .update(dbUpdates)
        .eq("id", id)
        .select()
        .single(),
    );
  },
  delete: async (id) => {
    return handleResponse(supabase.from("workspaces").delete().eq("id", id));
  },
  addMember: async (workspaceId, userId) => {
    console.log("[STORAGE] addMember called with:", { workspaceId, userId });

    // Validate parameters
    if (!workspaceId || !userId) {
      const error = new Error("workspaceId and userId are required");
      error.code = "23502";
      console.error("[STORAGE] addMember validation error:", {
        workspaceId,
        userId,
      });
      throw error;
    }

    return handleResponse(
      supabase
        .from("workspace_members")
        .insert({
          workspace_id: workspaceId,
          user_id: userId,
          role: "member", // Explicitly set role as member, not owner
        })
        .select(),
    );
  },
  removeMember: async (workspaceId, userId) => {
    console.log("[STORAGE] removeMember called with:", { workspaceId, userId });

    try {
      const response = await handleResponse(
        supabase
          .from("workspace_members")
          .delete()
          .eq("workspace_id", workspaceId)
          .eq("user_id", userId),
      );

      console.log("[STORAGE] removeMember response:", response);
      return response;
    } catch (error) {
      console.error("[STORAGE] removeMember error:", error);
      throw error;
    }
  },
  togglePin: (workspaceId, userId) => {
    // Local pref
    const prefs = userPreferences.get(userId);
    const pinnedWorkspaces = prefs.pinnedWorkspaces || [];
    const isPinned = pinnedWorkspaces.includes(workspaceId);

    if (isPinned) {
      prefs.pinnedWorkspaces = pinnedWorkspaces.filter(
        (id) => id !== workspaceId,
      );
    } else {
      prefs.pinnedWorkspaces = [...pinnedWorkspaces, workspaceId];
    }
    userPreferences.set(userId, prefs);
    return { success: true, isPinned: !isPinned };
  },
};

// Task Storage
export const taskStorage = {
  getAll: async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*, task_assignees(user_id), profiles!created_by(name)");

    if (error) {
      console.error("Error fetching all tasks:", error);
      return [];
    }

    // Map snake_case to camelCase for frontend
    return (data || []).map((t) => ({
      id: t.id,
      workspaceId: t.workspace_id,
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      dueDate: t.due_date,
      startDate: t.start_date,
      checklist: t.checklist || [],
      complexity: t.complexity || 0,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
      createdBy: t.created_by,
      creatorName: t.profiles?.name || "Unknown",
      assigneeIds: (t.task_assignees || []).map((ta) => ta.user_id),
    }));
  },
  getByWorkspace: async (workspaceId) => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*, task_assignees(user_id), profiles!created_by(name)")
      .eq("workspace_id", workspaceId);

    if (error) return [];

    return data.map((t) => ({
      id: t.id,
      workspaceId: t.workspace_id,
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      dueDate: t.due_date,
      startDate: t.start_date,
      checklist: t.checklist || [],
      complexity: t.complexity || 0,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
      createdBy: t.created_by,
      creatorName: t.profiles?.name || "Unknown",
      assigneeIds: t.task_assignees.map((ta) => ta.user_id),
    }));
  },
  getById: async (id) => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*, task_assignees(user_id), profiles!created_by(name)")
      .eq("id", id)
      .single();

    if (error) return null;

    return {
      id: data.id,
      workspaceId: data.workspace_id,
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      dueDate: data.due_date,
      startDate: data.start_date,
      checklist: data.checklist || [],
      complexity: data.complexity || 0,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      createdBy: data.created_by,
      creatorName: data.profiles?.name || "Unknown",
      assigneeIds: data.task_assignees.map((ta) => ta.user_id),
    };
  },
  create: async (taskData) => {
    const { assigneeIds, ...rest } = taskData;

    // Map camelCase to snake_case for database
    const tableData = {
      workspace_id: rest.workspaceId,
      title: rest.title,
      description: rest.description || null,
      status: rest.status || "todo",
      priority: rest.priority || "medium",
      due_date: rest.dueDate || null,
      start_date: rest.startDate || null,
      checklist: rest.checklist || [],
      complexity: rest.complexity || 0,
      created_by: rest.createdBy || null,
    };

    console.log("Inserting task to database:", tableData);

    const { data: newTask, error } = await supabase
      .from("tasks")
      .insert(tableData)
      .select()
      .single();

    if (error) {
      console.error("Task creation error:", error);
      throw error;
    }

    if (assigneeIds && assigneeIds.length > 0) {
      const assigneeRows = assigneeIds.map((uid) => ({
        task_id: newTask.id,
        user_id: uid,
      }));
      const { error: assignError } = await supabase
        .from("task_assignees")
        .insert(assigneeRows);
      if (assignError) {
        console.error("Task assignee error:", assignError);
      }
    }
    return newTask;
  },
  update: async (id, updates) => {
    const { assigneeIds, ...tableData } = updates || {};

    // Map camelCase to snake_case for database columns
    const dbData = {};
    let hasTableUpdates = false;
    for (const [key, value] of Object.entries(tableData)) {
      hasTableUpdates = true;
      if (key === "dueDate") {
        dbData.due_date = value;
      } else if (key === "startDate") {
        dbData.start_date = value;
      } else if (key === "workspaceId") {
        dbData.workspace_id = value;
      } else {
        dbData[key] = value;
      }
    }

    // Optimization: If nothing to update, return the current task state
    if (!hasTableUpdates && !assigneeIds) {
      const { data } = await supabase
        .from("tasks")
        .select("*")
        .eq("id", id)
        .single();
      return data;
    }

    let updatedTask = null;
    if (hasTableUpdates) {
      // Update task details
      const { data, error } = await supabase
        .from("tasks")
        .update(dbData)
        .eq("id", id)
        .select()
        .single();

      if (error) {
        // Fallback: If .select().single() fails (common with RLS issues), update and then fetch separately
        const { error: updateError } = await supabase
          .from("tasks")
          .update(dbData)
          .eq("id", id);

        if (updateError) throw updateError;

        const { data: freshData } = await supabase
          .from("tasks")
          .select("*")
          .eq("id", id)
          .single();
        updatedTask = freshData;
      } else {
        updatedTask = data;
      }
    } else {
      // If only assignees changed (or nothing), fetch the current task data
      const { data } = await supabase
        .from("tasks")
        .select("*")
        .eq("id", id)
        .single();
      updatedTask = data;
    }

    // Update assignees if provided
    if (assigneeIds) {
      await supabase.from("task_assignees").delete().eq("task_id", id);
      if (assigneeIds.length > 0) {
        const assigneeRows = assigneeIds.map((uid) => ({
          task_id: id,
          user_id: uid,
        }));
        await supabase.from("task_assignees").insert(assigneeRows);
      }
    }
    return updatedTask;
  },
  delete: async (id) => {
    return handleResponse(supabase.from("tasks").delete().eq("id", id));
  },
  deleteByWorkspace: async (workspaceId) => {
    // Cascade delete handles this usually, but explicit call:
    return handleResponse(
      supabase.from("tasks").delete().eq("workspace_id", workspaceId),
    );
  },

  // Checklist
  addChecklistItem: async (taskId, text) => {
    // Need to fetch current first
    const { data: task } = await supabase
      .from("tasks")
      .select("checklist")
      .eq("id", taskId)
      .single();
    const currentList = task?.checklist || [];
    const newItem = { id: Date.now().toString(), text, completed: false };
    const updatedList = [...currentList, newItem];

    // Update without .select() to avoid RLS issues
    const { error } = await supabase
      .from("tasks")
      .update({ checklist: updatedList })
      .eq("id", taskId);

    if (error) throw error;

    // Fetch updated task
    return handleResponse(
      supabase.from("tasks").select("*").eq("id", taskId).single(),
    );
  },
  updateChecklistItem: async (taskId, itemId, updates) => {
    const { data: task } = await supabase
      .from("tasks")
      .select("checklist")
      .eq("id", taskId)
      .single();
    const currentList = task?.checklist || [];
    const updatedList = currentList.map((item) =>
      item.id === itemId ? { ...item, ...updates } : item,
    );

    // Update without .select() to avoid RLS issues
    const { error } = await supabase
      .from("tasks")
      .update({ checklist: updatedList })
      .eq("id", taskId);

    if (error) throw error;

    // Fetch updated task
    return handleResponse(
      supabase.from("tasks").select("*").eq("id", taskId).single(),
    );
  },
  deleteChecklistItem: async (taskId, itemId) => {
    const { data: task } = await supabase
      .from("tasks")
      .select("checklist")
      .eq("id", taskId)
      .single();
    const currentList = task?.checklist || [];
    const updatedList = currentList.filter((item) => item.id !== itemId);
    return handleResponse(
      supabase
        .from("tasks")
        .update({ checklist: updatedList })
        .eq("id", taskId)
        .select()
        .single(),
    );
  },
};

// Comment Storage
export const commentStorage = {
  getAll: async () => {
    return handleResponse(supabase.from("comments").select("*"));
  },
  getByTask: async (taskId) => {
    // Join profiles for avatar
    const { data, error } = await supabase
      .from("comments")
      .select("*, profiles(*)")
      .eq("task_id", taskId);

    if (error) return [];

    return data.map((c) => ({
      ...c,
      user: c.profiles, // legacy format often expects 'user' object embedded
    }));
  },
  create: async (commentData) => {
    return handleResponse(
      supabase
        .from("comments")
        .insert({
          task_id: commentData.taskId,
          user_id: commentData.userId,
          content: commentData.content,
        })
        .select()
        .single(),
    );
  },
  delete: async (id) => {
    return handleResponse(supabase.from("comments").delete().eq("id", id));
  },
  deleteByTask: async (taskId) => {
    return handleResponse(
      supabase.from("comments").delete().eq("task_id", taskId),
    );
  },
};

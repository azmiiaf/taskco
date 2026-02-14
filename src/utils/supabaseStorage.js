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

// User Storage
export const userStorage = {
  // Supabase Auth handles most of this, but we bridge to 'profiles'
  getAll: async () => {
    // In a real app, you might not want to fetch ALL users, but for now:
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
      .eq("invite_id", inviteId)
      .single();
    return data;
  },
  // 'create' is handled by Supabase Auth (signUp), but we might need to update profile
  updateProfile: async (id, updates) => {
    return handleResponse(
      supabase.from("profiles").update(updates).eq("id", id).select().single(),
    );
  },

  // Auth helpers
  getCurrent: async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    // Fetch profile details
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    return { ...user, ...profile }; // Merge auth user and profile
  },
  // Login/Logout wrappers
  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  },
  signup: async (email, password, metaData) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metaData,
        emailRedirectTo: window.location.origin,
      }, // Name, etc.
    });
    if (error) throw error;
    return data;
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
};

// Workspace Storage
export const workspaceStorage = {
  getAll: async () => {
    // RLS ensures we only see what we are members of
    return handleResponse(
      supabase.from("workspaces").select("*, workspace_members(*)"),
    );
  },
  getById: async (id) => {
    const { data } = await supabase
      .from("workspaces")
      .select("*, workspace_members(user_id, role, profiles(*))")
      .eq("id", id)
      .single();
    // Transform to match expected shape if needed, e.g. mapping members
    if (data && data.workspace_members) {
      data.members = data.workspace_members.map((wm) => ({
        ...wm.profiles,
        role: wm.role,
      }));
    }
    return data;
  },
  create: async (workspaceData) => {
    // owner is added via trigger, or we add explicitly.
    // Trigger `handle_new_workspace` adds current user as owner.
    return handleResponse(
      supabase.from("workspaces").insert(workspaceData).select().single(),
    );
  },
  update: async (id, updates) => {
    return handleResponse(
      supabase
        .from("workspaces")
        .update(updates)
        .eq("id", id)
        .select()
        .single(),
    );
  },
  delete: async (id) => {
    return handleResponse(supabase.from("workspaces").delete().eq("id", id));
  },
  addMember: async (workspaceId, userId) => {
    return handleResponse(
      supabase
        .from("workspace_members")
        .insert({ workspace_id: workspaceId, user_id: userId })
        .select(),
    );
  },
  removeMember: async (workspaceId, userId) => {
    return handleResponse(
      supabase
        .from("workspace_members")
        .delete()
        .eq("workspace_id", workspaceId)
        .eq("user_id", userId),
    );
  },
};

// Task Storage
export const taskStorage = {
  getAll: async () => {
    return handleResponse(supabase.from("tasks").select("*"));
  },
  getByWorkspace: async (workspaceId) => {
    return handleResponse(
      supabase
        .from("tasks")
        .select("*, assignees:task_assignees(user_id)")
        .eq("workspace_id", workspaceId),
    );
  },
  getById: async (id) => {
    return handleResponse(
      supabase.from("tasks").select("*").eq("id", id).single(),
    );
  },
  create: async (taskData) => {
    // Check for array fields that need formatting
    // taskData.checklist is JSONB, pass as object/array
    // assignees need separate table insert? Or can we simple ignore for now and handle separately?
    // Let's assume taskData includes everything for the 'tasks' table.
    const { assigneeIds, ...tableData } = taskData;

    // Create task
    const newTask = await handleResponse(
      supabase.from("tasks").insert(tableData).select().single(),
    );

    // Add assignees if any
    if (assigneeIds && assigneeIds.length > 0) {
      const assigneeRows = assigneeIds.map((uid) => ({
        task_id: newTask.id,
        user_id: uid,
      }));
      await supabase.from("task_assignees").insert(assigneeRows);
    }
    return newTask;
  },
  update: async (id, updates) => {
    const { assigneeIds, ...tableData } = updates;
    const updatedTask = await handleResponse(
      supabase.from("tasks").update(tableData).eq("id", id).select().single(),
    );

    if (assigneeIds) {
      // Replace assignees (delete all and re-insert is simplest strategy for now)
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
  // Checklist operations (Working with JSONB)
  addChecklistItem: async (taskId, text) => {
    // 1. Get current checklist
    const task = await taskStorage.getById(taskId);
    const currentList = task.checklist || [];
    const newItem = { id: Date.now().toString(), text, completed: false };
    const updatedList = [...currentList, newItem];

    return handleResponse(
      supabase
        .from("tasks")
        .update({ checklist: updatedList })
        .eq("id", taskId)
        .select()
        .single(),
    );
  },
  updateChecklistItem: async (taskId, itemId, updates) => {
    const task = await taskStorage.getById(taskId);
    const currentList = task.checklist || [];
    const updatedList = currentList.map((item) =>
      item.id === itemId ? { ...item, ...updates } : item,
    );
    return handleResponse(
      supabase
        .from("tasks")
        .update({ checklist: updatedList })
        .eq("id", taskId)
        .select()
        .single(),
    );
  },
  deleteChecklistItem: async (taskId, itemId) => {
    const task = await taskStorage.getById(taskId);
    const currentList = task.checklist || [];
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
    // Join with profiles to get commenter name/avatar
    return handleResponse(
      supabase
        .from("comments")
        .select("*, profiles(name, avatar)")
        .eq("task_id", taskId),
    );
  },
  create: async (commentData) => {
    return handleResponse(
      supabase.from("comments").insert(commentData).select().single(),
    );
  },
  delete: async (id) => {
    return handleResponse(supabase.from("comments").delete().eq("id", id));
  },
};

/**
 * Centralized Permission Logic for TaskCo
 */

export const permissions = {
  /**
   * Project Owner: Owner of the workspace.
   * Assigned Member: User IDs in the task's assigneeIds list.
   */

  // Can edit title, description, checklist, etc.
  canEditTask: (user, task, workspace) => {
    if (!user || !workspace || !task) return false;
    // Owner bypass
    if (workspace.ownerId === user.id) return true;

    // Check if user is assigned to the task
    const isAssignee = (task.assigneeIds || []).some(
      (id) => String(id) === String(user.id),
    );

    return isAssignee;
  },

  // Can add/remove assignees (Strictly Owner)
  canManageAssignees: (user, workspace) => {
    if (!user || !workspace) return false;
    return workspace.ownerId === user.id;
  },

  // Can move task to "Done" status
  canSetDone: (user, workspace) => {
    if (!user || !workspace) return false;
    // Only Project Owner can set status to Done
    return workspace.ownerId === user.id;
  },

  // Control status transitions logic
  canMoveToStatus: (user, task, workspace, targetStatus) => {
    if (!user || !workspace || !task) return false;

    // Owner can move anywhere
    if (workspace.ownerId === user.id) return true;

    // Check if user is assigned to the task
    const isAssignee = (task.assigneeIds || []).some(
      (id) => String(id) === String(user.id),
    );

    if (!isAssignee) return false;

    // Only owners can set to "done"
    if (targetStatus === "done") return false;

    return true;
  },

  // Owner specific actions
  isOwner: (user, workspace) => {
    return user && workspace && workspace.ownerId === user.id;
  },
};

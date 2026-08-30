import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Modal, Checklist, MemberList } from "../molecules";
import { Button, Input, Select, Badge } from "../atoms";
import { CommentSection } from "../organisms";
import { taskStorage } from "../../utils/storage";
import { permissions } from "../../utils/permissions";
import { useToast } from "../../contexts/ToastContext";
import { useTheme } from "../../hooks/useTheme";

export const TaskDetailModal = ({
  task,
  workspace,
  onClose,
  onUpdate,
  onDelete,
  user,
  users = [],
}) => {
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [editMode, setEditMode] = useState(false);
  const [memberProfiles, setMemberProfiles] = useState([]);
  const [formData, setFormData] = useState({
    title: task.title,
    description: task.description || "",
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate || "",
    startDate: task.startDate || "",
    complexity: task.complexity || 5,
    assigneeIds: task.assigneeIds || [],
  });

  const canEdit = permissions.canEditTask(user, task, workspace);
  const isOwner = permissions.isOwner(user, workspace);
  const canManageAssignees = permissions.canManageAssignees(user, workspace);

  // Users passed from parent
  const allUsers = users;

  // Fetch full member profiles
  useEffect(() => {
    const fetchProfiles = async () => {
      if (!workspace?.members || workspace.members.length === 0) {
        setMemberProfiles([]);
        return;
      }

      try {
        const profiles = workspace.members.map((member) => {
          const user = allUsers.find(
            (u) => String(u.id) === String(member.user_id),
          );
          return user || member;
        });
        setMemberProfiles(profiles);
      } catch (error) {
        console.error("Failed to fetch member profiles:", error);
        setMemberProfiles(workspace.members);
      }
    };

    fetchProfiles();
  }, [workspace?.members, allUsers]);

  // Get full assignee data with names and avatars
  const assigneesWithData = (task.assigneeIds || [])
    .map((id) => allUsers.find((u) => String(u.id) === String(id)))
    .filter(Boolean); // Remove any undefined values

  const handleUpdate = () => {
    // Fix date format - ensure it's YYYY-MM-DD without time
    const dataToUpdate = { ...formData };
    if (dataToUpdate.dueDate && dataToUpdate.dueDate.includes("/")) {
      // If date has slashes or time, convert to proper format
      const date = new Date(dataToUpdate.dueDate);
      if (!isNaN(date.getTime())) {
        // Convert to YYYY-MM-DD format
        dataToUpdate.dueDate = date.toISOString().split("T")[0];
      }
    } else if (dataToUpdate.dueDate) {
      // Ensure YYYY-MM-DD format without time component
      dataToUpdate.dueDate = dataToUpdate.dueDate.split("T")[0];
    }

    console.log("Updating task with data:", dataToUpdate);
    onUpdate(task.id, dataToUpdate);
    setEditMode(false);
  };

  const handleStatusChange = (newStatus) => {
    // Permission check
    const canMove = permissions.canMoveToStatus(
      user,
      task,
      workspace,
      newStatus,
    );
    if (!canMove) {
      showToast(
        "You don't have permission to change the status of this task. Only assigned members or the project owner can do this.",
        "warning",
      );
      return;
    }

    const updated = { ...formData, status: newStatus };
    setFormData(updated);
    onUpdate(task.id, { status: newStatus });
  };

  const handleDelete = () => {
    onDelete(task.id);
  };

  const statusOptions = [
    { value: "todo", label: "To Do" },
    { value: "in-progress", label: "In Progress" },
    { value: "review", label: "Review" },
    ...(isOwner ? [{ value: "done", label: "Done" }] : []),
  ];

  const priorityOptions = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ];

  const handleAssigneeToggle = (userId) => {
    if (!canManageAssignees) {
      showToast(
        "Only the workspace owner can manage task assignees.",
        "warning",
      );
      return;
    }
    const current = formData.assigneeIds;
    const updated = current.includes(userId)
      ? current.filter((id) => id !== userId)
      : [...current, userId];
    setFormData({ ...formData, assigneeIds: updated });
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={task.title}
      size="lg"
      footer={
        <div className="flex items-center justify-between w-full">
          {isOwner ? (
            <Button variant="danger" onClick={handleDelete} size="sm">
              Delete
            </Button>
          ) : (
            <div />
          )}
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose} size="sm">
              Close
            </Button>
            {canEdit && !editMode && (
              <Button
                variant="primary"
                onClick={() => setEditMode(true)}
                size="sm"
              >
                Edit
              </Button>
            )}
            {editMode && (
              <>
                <Button
                  variant="secondary"
                  onClick={() => setEditMode(false)}
                  size="sm"
                >
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleUpdate} size="sm">
                  Save
                </Button>
              </>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Description */}
        <div>
          <label
            className={`block text-sm font-medium mb-2 ${
              isDark ? "text-gray-200" : "text-gray-700"
            }`}
          >
            Description
          </label>
          {!editMode ? (
            <div
              className={`p-3 rounded-lg border min-h-[44px] ${
                isDark
                  ? "bg-[#1a1a1a] border-[#2a2a2a]"
                  : "bg-gray-50 border-gray-200"
              }`}
            >
              {task.description ? (
                <p
                  className={`text-sm leading-relaxed ${
                    isDark ? "text-gray-100" : "text-gray-900"
                  }`}
                >
                  {task.description}
                </p>
              ) : (
                <p className={isDark ? "text-gray-500" : "text-gray-400"}>
                  No description
                </p>
              )}
            </div>
          ) : (
            <Input
              type="text"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Add task description..."
              className="text-base"
              isDark={isDark}
            />
          )}
        </div>

        {/* Quick Info Grid */}
        <div
          className={`grid grid-cols-2 gap-4 p-4 rounded-lg ${
            isDark ? "bg-[#171717] border border-[#2a2a2a]" : "bg-gray-50"
          }`}
        >
          {/* Status */}
          <div>
            <label
              className={`block text-xs font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-500"
              }`}
            >
              Status
            </label>
            {!editMode ? (
              <div className="flex gap-1.5 flex-wrap">
                {statusOptions.map((option) => {
                  const canMove = permissions.canMoveToStatus(
                    user,
                    task,
                    workspace,
                    option.value,
                  );
                  const isActive = formData.status === option.value;

                  return (
                    <button
                      key={option.value}
                      onClick={() => handleStatusChange(option.value)}
                      disabled={!canMove && !isActive}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all
                          ${
                            isActive
                              ? "bg-blue-600 text-white shadow-sm ring-2 ring-blue-600 ring-offset-1"
                              : !canMove
                                ? isDark
                                  ? "bg-[#1a1a1a] text-gray-500 cursor-not-allowed border border-[#2a2a2a]"
                                  : "bg-gray-50 text-gray-300 cursor-not-allowed border-gray-100"
                                : isDark
                                  ? "bg-[#1a1a1a] text-gray-200 hover:bg-[#202020] border border-[#2a2a2a]"
                                  : "bg-white text-gray-500 hover:bg-gray-100 border border-gray-200"
                          }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <Select
                options={statusOptions}
                value={formData.status}
                isDark={isDark}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
              />
            )}
          </div>

          {/* Priority */}
          <div>
            <label
              className={`block text-xs font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-500"
              }`}
            >
              Priority
            </label>
            {!editMode ? (
              <Badge
                variant={
                  formData.priority === "high"
                    ? "danger"
                    : formData.priority === "medium"
                      ? "warning"
                      : "info"
                }
              >
                {formData.priority}
              </Badge>
            ) : (
              <Select
                options={priorityOptions}
                value={formData.priority}
                isDark={isDark}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
                }
              />
            )}
          </div>

          {/* Start Date & Due Date Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                className={`block text-xs font-medium mb-2 ${
                  isDark ? "text-gray-300" : "text-gray-500"
                }`}
              >
                Start Date
              </label>
              {!editMode ? (
                <p
                  className={
                    isDark ? "text-sm text-gray-200" : "text-sm text-gray-700"
                  }
                >
                  {formData.startDate
                    ? new Date(formData.startDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Not set"}
                </p>
              ) : (
                <Input
                  type="date"
                  value={formData.startDate}
                  isDark={isDark}
                  onChange={(e) =>
                    setFormData({ ...formData, startDate: e.target.value })
                  }
                />
              )}
            </div>

            <div>
              <label
                className={`block text-xs font-medium mb-2 ${
                  isDark ? "text-gray-300" : "text-gray-500"
                }`}
              >
                Due Date
              </label>
              {!editMode ? (
                <p
                  className={
                    isDark ? "text-sm text-gray-200" : "text-sm text-gray-700"
                  }
                >
                  {formData.dueDate
                    ? new Date(formData.dueDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Not set"}
                </p>
              ) : (
                <Input
                  type="date"
                  value={formData.dueDate}
                  isDark={isDark}
                  onChange={(e) =>
                    setFormData({ ...formData, dueDate: e.target.value })
                  }
                />
              )}
            </div>
          </div>

          {/* Assignees */}
          <div className="col-span-2">
            <label
              className={`block text-xs font-medium mb-3 ${
                isDark ? "text-gray-300" : "text-gray-500"
              }`}
            >
              Assigned Members
            </label>
            {!editMode ? (
              <div className="flex items-center">
                {task.assignees && task.assignees.length > 0 ? (
                  <MemberList members={task.assignees} max={3} size="sm" />
                ) : (
                  <p
                    className={
                      isDark
                        ? "text-sm text-gray-500 italic"
                        : "text-sm text-gray-400 italic"
                    }
                  >
                    No one assigned yet
                  </p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {memberProfiles.map((member) => (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => handleAssigneeToggle(member.id)}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all
                      ${
                        formData.assigneeIds.includes(member.id)
                          ? isDark
                            ? "bg-blue-500/10 border-blue-500/60 ring-1 ring-blue-500/60"
                            : "bg-blue-50 border-blue-300 ring-1 ring-blue-300"
                          : isDark
                            ? "bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#3a3a3a]"
                            : "bg-white border-gray-100 hover:border-gray-300"
                      }`}
                  >
                    <div
                      className="w-6 h-6 text-[10px] rounded-full flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: member.avatar || "#5865F2" }}
                    >
                      {member.name ? member.name.charAt(0).toUpperCase() : "?"}
                    </div>
                    <span
                      className={`text-[10px] font-bold truncate ${isDark ? "text-gray-100" : "text-gray-900"}`}
                    >
                      {member.name || "Unknown"}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Complexity Slider (VIKOR Criteria) */}
        <div
          className={`p-4 rounded-lg ${isDark ? "bg-[#171717] border border-[#2a2a2a]" : "bg-gray-50"}`}
        >
          <div className="flex items-center justify-between mb-2">
            <label
              className={`block text-xs font-medium ${
                isDark ? "text-gray-300" : "text-gray-500"
              }`}
            >
              Complexity (for smart prioritization)
            </label>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full border ${isDark ? "text-blue-200 bg-blue-500/10 border-blue-500/30" : "text-blue-600 bg-blue-50 border-blue-100"}`}
            >
              {formData.complexity}/10
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!editMode ? (
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all"
                  style={{ width: `${(formData.complexity / 10) * 100}%` }}
                />
              </div>
            ) : (
              <input
                type="range"
                min="1"
                max="10"
                value={formData.complexity}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    complexity: parseInt(e.target.value),
                  })
                }
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            )}
          </div>
          <div className="flex items-center gap-2 mt-2">
            {formData.complexity <= 3 ? (
              <>
                <svg
                  className="w-4 h-4 text-green-500"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-xs text-gray-500 italic">
                  Simple task
                </span>
              </>
            ) : formData.complexity <= 7 ? (
              <>
                <svg
                  className="w-4 h-4 text-yellow-500"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-xs text-gray-500 italic">
                  Average challenge
                </span>
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4 text-red-500"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-xs text-gray-500 italic">
                  Complex endeavor
                </span>
              </>
            )}
          </div>
        </div>

        {/* Checklist Section */}
        {!editMode && (
          <div
            className={`border-t pt-6 ${isDark ? "border-[#2a2a2a]" : "border-gray-200"}`}
          >
            <Checklist
              items={task.checklist || []}
              canEdit={canEdit}
              onAddItem={async (text) => {
                if (!canEdit)
                  return showToast(
                    "Only assigned members or the owner can edit the checklist.",
                    "warning",
                  );
                try {
                  await taskStorage.addChecklistItem(task.id, text);
                  onUpdate(task.id, null);
                  showToast("Item added", "success");
                } catch (e) {
                  console.error("Failed to add item", e);
                  showToast("Failed to add item", "error");
                }
              }}
              onToggleItem={async (itemId, completed) => {
                if (!canEdit)
                  return showToast(
                    "Only assigned members or the owner can edit the checklist.",
                    "warning",
                  );
                try {
                  await taskStorage.updateChecklistItem(task.id, itemId, {
                    completed,
                  });
                  onUpdate(task.id, null);
                } catch (e) {
                  console.error("Failed to toggle item", e);
                }
              }}
              onUpdateItem={async (itemId, updates) => {
                if (!canEdit)
                  return showToast(
                    "Only assigned members or the owner can edit the checklist.",
                    "warning",
                  );
                try {
                  await taskStorage.updateChecklistItem(
                    task.id,
                    itemId,
                    updates,
                  );
                  onUpdate(task.id, null);
                } catch (e) {
                  console.error("Failed to update item", e);
                }
              }}
              onDeleteItem={async (itemId) => {
                if (!canEdit)
                  return showToast(
                    "Only assigned members or the owner can edit the checklist.",
                    "warning",
                  );
                try {
                  await taskStorage.deleteChecklistItem(task.id, itemId);
                  onUpdate(task.id, null);
                  showToast("Item deleted", "info");
                } catch (e) {
                  console.error("Failed to delete item", e);
                }
              }}
            />
          </div>
        )}

        {/* Timestamps */}
        <div
          className={`flex items-center justify-between text-xs pt-4 border-t ${
            isDark
              ? "text-gray-400 border-[#2a2a2a]"
              : "text-gray-500 border-gray-200"
          }`}
        >
          <span>Created {new Date(task.createdAt).toLocaleString()}</span>
          <span>Updated {new Date(task.updatedAt).toLocaleString()}</span>
        </div>

        {/* Comments Section */}
        {!editMode && (
          <div
            className={`pt-6 border-t ${isDark ? "border-[#2a2a2a]" : "border-gray-200"}`}
          >
            <h3
              className={`text-sm font-semibold mb-4 ${isDark ? "text-gray-100" : "text-gray-900"}`}
            >
              Comments
            </h3>
            <CommentSection taskId={task.id} currentUser={user} />
          </div>
        )}
      </div>
      <div
        className={`px-6 py-4 border-t mt-auto ${isDark ? "bg-[#171717] border-[#2a2a2a]" : "bg-gray-50 border-gray-100"}`}
      >
        <div className="flex flex-col gap-1">
          <div
            className={`flex items-center gap-2 text-xs ${isDark ? "text-gray-300" : "text-gray-500"}`}
          >
            <span>Created by:</span>
            <span
              className={`font-semibold ${isDark ? "text-gray-100" : "text-gray-700"}`}
            >
              {task.creatorName || "System"}
            </span>
          </div>
          <div
            className={
              isDark ? "text-[10px] text-gray-500" : "text-[10px] text-gray-400"
            }
          >
            {new Date(task.createdAt).toLocaleString()}
          </div>
        </div>
      </div>
    </Modal>
  );
};

TaskDetailModal.propTypes = {
  task: PropTypes.object.isRequired,
  workspace: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  user: PropTypes.object.isRequired,
  users: PropTypes.array,
};

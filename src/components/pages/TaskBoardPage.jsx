import { useState, useEffect, useRef } from "react";
import logoImg from "../../assets/logo.png";
import { useTheme } from "../../hooks/useTheme";
import { Button, Input, TextArea, Select, Badge } from "../atoms";
import { Modal, InviteMemberModal, ConfirmModal } from "../molecules";
import { Header, TaskCard, GanttChart } from "../organisms";
import { TaskDetailModal } from "../templates";
import {
  taskStorage,
  userStorage,
  workspaceStorage,
} from "../../utils/storage";
import { permissions } from "../../utils/permissions";
import { calculateVikorScores } from "../../utils/vikorAlgorithm";
import { useRealtime } from "../../hooks/useRealtime";
import { useToast } from "../../contexts/ToastContext";

export const TaskBoardPage = ({
  workspace: initialWorkspace,
  user,
  initialTaskId,
  onClearInitialTask,
  onBack,
  onLogout,
}) => {
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [workspace, setWorkspace] = useState(initialWorkspace);
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [draggedTask, setDraggedTask] = useState(null);
  const [viewMode, setViewMode] = useState("kanban"); // "kanban" or "gantt"
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    startDate: "",
    dueDate: "",
  });

  // Real-time Subscriptions
  const rawTasks = useRealtime("tasks", []);
  const rawWorkspaces = useRealtime("workspaces", []);

  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const allUsers = await userStorage.getAll();
        setUsers(allUsers || []);
      } catch (error) {
        console.error("Failed to fetch users:", error);
      }
    };
    fetchUsers();
  }, []);

  // Lock to prevent workspace updates during removal
  const isRemovingMember = useRef(false);

  useEffect(() => {
    // Skip workspace sync if currently removing a member
    if (isRemovingMember.current) {
      console.log(
        "[DEBUG_REMOVE] Skipping workspace sync - removal in progress",
      );
      return;
    }

    const incomingWs = rawWorkspaces.find(
      (ws) => String(ws.id) === String(workspace.id),
    );

    if (incomingWs) {
      // Only update if incoming version is newer or same (to sync)
      // This prevents stale real-time data from overwriting our optimistic/immediate updates
      const incomingDate = new Date(incomingWs.updatedAt).getTime();
      const currentDate = new Date(workspace.updatedAt).getTime();

      if (incomingDate >= currentDate) {
        setWorkspace(incomingWs);
      }
    }
  }, [rawWorkspaces, workspace.id, workspace.updatedAt]);

  useEffect(() => {
    if (!rawTasks) return;

    const workspaceTasks = rawTasks.filter(
      (task) => task.workspaceId === workspace.id,
    );
    const enhancedTasks = workspaceTasks.map((task) => ({
      ...task,
      assignees:
        task.assigneeIds
          ?.map((id) => users.find((u) => u.id === id))
          .filter(Boolean) || [],
    }));

    const tasksWithVikor = calculateVikorScores(enhancedTasks);
    const boardTasks = enhancedTasks.map((task) => {
      const vikorTask = tasksWithVikor.find((v) => v.id === task.id);
      return {
        ...task,
        vikorScore: vikorTask ? vikorTask.vikorScore : 1,
      };
    });

    setTasks(boardTasks);
  }, [rawTasks, workspace.id, users]);

  const columns = [
    { id: "todo", title: "To Do", icon: "📋", color: "gray" },
    { id: "in-progress", title: "In Progress", icon: "🚀", color: "gray" },
    { id: "review", title: "Review", icon: "👀", color: "gray" },
    { id: "done", title: "Done", icon: "✅", color: "gray" },
  ];

  // Track handled initial task to prevent re-opening loops
  const handledInitialTaskRef = useRef(null);

  useEffect(() => {
    if (
      initialTaskId &&
      tasks.length > 0 &&
      !selectedTask &&
      handledInitialTaskRef.current !== initialTaskId
    ) {
      const task = tasks.find((t) => t.id === initialTaskId);
      if (task) {
        setSelectedTask(task);
        handledInitialTaskRef.current = initialTaskId;
        // Clear the initial instruction after it's been handled
        if (onClearInitialTask) onClearInitialTask();
      }
    }
  }, [initialTaskId, tasks, onClearInitialTask, selectedTask]);

  const isOwner = permissions.isOwner(user, workspace);

  const handleCreateTask = async () => {
    if (!formData.title.trim()) return;

    try {
      console.log("Creating task with data:", {
        ...formData,
        workspaceId: workspace.id,
        createdBy: user.id,
        assigneeIds: [user.id],
      });

      await taskStorage.create({
        ...formData,
        workspaceId: workspace.id,
        createdBy: user.id,
        assigneeIds: [user.id],
      });

      setFormData({
        title: "",
        description: "",
        priority: "medium",
        startDate: "",
        dueDate: "",
      });
      setIsCreateModalOpen(false);
      showToast("Task created successfully!", "success");
    } catch (e) {
      console.error("Failed to create task:", e);
      showToast(
        `Failed to create task: ${e.message || "Unknown error"}`,
        "error",
      );
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      await taskStorage.update(taskId, updates);
    } catch (e) {
      console.error("Failed to update task", e);
    }
  };

  const handleDeleteTask = (taskId) => {
    setTaskToDelete(taskId);
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await taskStorage.delete(taskToDelete);
      if (selectedTask?.id === taskToDelete) setSelectedTask(null);
      showToast("Task deleted successfully!", "success");
    } catch (e) {
      console.error("Failed to delete task", e);
      showToast("Failed to delete task", "error");
    } finally {
      setTaskToDelete(null); // Close the modal
    }
  };

  // Drag and Drop Handlers
  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e, newStatus) => {
    e.preventDefault();
    if (draggedTask && draggedTask.status !== newStatus) {
      // PERMISSION CHECK
      const canMove = permissions.canMoveToStatus(
        user,
        draggedTask,
        workspace,
        newStatus,
      );
      if (!canMove) {
        showToast(
          "You don't have permission to move tasks to this status.",
          "warning",
        );
        setDraggedTask(null);
        return;
      }
      handleUpdateTask(draggedTask.id, { status: newStatus });
    }
    setDraggedTask(null);
  };

  const getTasksByStatus = (status) => {
    return tasks.filter((task) => task.status === status);
  };

  const getStats = () => {
    return {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === "todo").length,
      inProgress: tasks.filter((t) => t.status === "in-progress").length,
      review: tasks.filter((t) => t.status === "review").length,
      done: tasks.filter((t) => t.status === "done").length,
    };
  };

  const stats = getStats();

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${isDark ? "bg-[#0b0b0b]" : "bg-[#f5f5f4]"}`}
    >
      <Header
        logo={<img src={logoImg} alt="TaskCo" className="h-12 w-auto" />}
        title={workspace.name}
        subtitle={workspace.description}
        user={user}
        onLogout={onLogout}
        backButton={
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            icon={
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            }
          >
            <span className="hidden lg:inline">Back</span>
          </Button>
        }
        actions={
          <div className="flex items-center gap-4">
            {/* View Switcher */}
            <div
              className={`p-1 rounded-lg border flex items-center mr-2 ${isDark ? "bg-[#171717] border-[#2a2a2a]" : "bg-neutral-100 border-neutral-200"}`}
            >
              <button
                onClick={() => setViewMode("kanban")}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                  viewMode === "kanban"
                    ? isDark
                      ? "bg-white text-white border border-neutral-200"
                      : "bg-neutral-900 text-white border border-neutral-900"
                    : isDark
                      ? "text-white hover:text-neutral-700"
                      : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                Board
              </button>
              <button
                onClick={() => setViewMode("gantt")}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                  viewMode === "gantt"
                    ? isDark
                      ? "bg-white text-white border border-neutral-200"
                      : "bg-neutral-900 text-white border border-neutral-900"
                    : isDark
                      ? "text-neutral-500 hover:text-neutral-700"
                      : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                Timeline
              </button>
            </div>

            {isOwner && (
              <Button
                variant="secondary"
                className="dark:bg-neutral-500 dark:text-white"
                onClick={() => setIsInviteModalOpen(true)}
                icon={
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                }
              >
                <span className="hidden lg:inline">Members</span>
              </Button>
            )}

            <Button
              variant="primary"
              onClick={() => setIsCreateModalOpen(true)}
              icon={
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
              }
            >
              <span className="hidden lg:inline">New Task</span>
            </Button>
          </div>
        }
      />

      <main
        className={`mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-[1800px] transition-colors duration-200 ${isDark ? "bg-[#0b0b0b]" : "bg-[#f5f5f4]"}`}
      >
        <div className="mb-8 grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div
            className={`rounded-xl p-5 border transition-colors duration-200 ${isDark ? "bg-[#111111] border-[#2a2a2a]" : "bg-white border-neutral-200"}`}
          >
            <div
              className={`text-3xl font-bold ${isDark ? "text-white" : "text-neutral-900"}`}
            >
              {stats.total}
            </div>
            <div
              className={`text-[10px] uppercase tracking-[0.2em] font-semibold mt-2 ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
            >
              Total Tasks
            </div>
          </div>
          <div
            className={`rounded-xl p-5 border transition-colors duration-200 ${isDark ? "bg-[#111111] border-[#2a2a2a]" : "bg-white border-neutral-200"}`}
          >
            <div
              className={`text-3xl font-bold ${isDark ? "text-white" : "text-neutral-700"}`}
            >
              {stats.todo}
            </div>
            <div
              className={`text-[10px] uppercase tracking-[0.2em] font-semibold mt-2 ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
            >
              To Do
            </div>
          </div>
          <div
            className={`rounded-xl p-5 border transition-colors duration-200 ${isDark ? "bg-[#111111] border-[#2a2a2a]" : "bg-white border-neutral-200"}`}
          >
            <div
              className={`text-3xl font-bold ${isDark ? "text-white" : "text-neutral-700"}`}
            >
              {stats.inProgress}
            </div>
            <div
              className={`text-[10px] uppercase tracking-[0.2em] font-semibold mt-2 ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
            >
              In Progress
            </div>
          </div>
          <div
            className={`rounded-xl p-5 border transition-colors duration-200 ${isDark ? "bg-[#111111] border-[#2a2a2a]" : "bg-white border-neutral-200"}`}
          >
            <div
              className={`text-3xl font-bold ${isDark ? "text-white" : "text-neutral-700"}`}
            >
              {stats.review}
            </div>
            <div
              className={`text-[10px] uppercase tracking-[0.2em] font-semibold mt-2 ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
            >
              Review
            </div>
          </div>
          <div
            className={`rounded-xl p-5 border transition-colors duration-200 ${isDark ? "bg-[#111111] border-[#2a2a2a]" : "bg-white border-neutral-200"}`}
          >
            <div
              className={`text-3xl font-bold ${isDark ? "text-white" : "text-neutral-700"}`}
            >
              {stats.done}
            </div>
            <div
              className={`text-[10px] uppercase tracking-[0.2em] font-semibold mt-2 ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
            >
              Done
            </div>
          </div>
        </div>

        {viewMode === "kanban" ? (
          /* Kanban Board */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {columns.map((column) => {
              const columnTasks = getTasksByStatus(column.id);
              return (
                <div
                  key={column.id}
                  className={`rounded-2xl p-5 border min-h-[600px] flex flex-col transition-all ${isDark ? "bg-[#111111] border-[#2a2a2a]" : "bg-white border-neutral-200"}`}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, column.id)}
                >
                  <div
                    className={`flex items-center justify-between mb-5 pb-4 border-b-2 ${isDark ? "border-[#2a2a2a]" : "border-gray-200"}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">{column.icon}</span>
                      <h3
                        className={`font-bold text-lg ${isDark ? "text-white" : "text-gray-900"}`}
                      >
                        {column.title}
                      </h3>
                    </div>
                    <Badge variant="default">{columnTasks.length}</Badge>
                  </div>

                  <div className="flex-1 space-y-4 overflow-y-auto pr-2">
                    {columnTasks.length > 0 ? (
                      columnTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onClick={setSelectedTask}
                          onDragStart={handleDragStart}
                          onDragEnd={handleDragEnd}
                          isDragging={draggedTask?.id === task.id}
                        />
                      ))
                    ) : (
                      <div
                        className={`flex flex-col items-center justify-center py-12 ${isDark ? "text-neutral-500" : "text-gray-400"}`}
                      >
                        <div className="text-4xl mb-2 opacity-30">
                          {column.icon}
                        </div>
                        <p className="text-sm">No tasks</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Gantt Chart */
          <GanttChart tasks={tasks} onTaskClick={setSelectedTask} />
        )}

        {/* Mobile: Add Task Button */}
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-black rounded-full flex items-center justify-center text-white hover:bg-neutral-800 transition-all z-30"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
        </button>
      </main>

      {/* Create Task Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Task"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreateTask}>
              Create Task
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Task Title"
            placeholder="e.g., Design landing page..."
            value={formData.title}
            isDark={true}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            required
          />
          <TextArea
            label="Description (Optional)"
            placeholder="What needs to be done?"
            value={formData.description}
            isDark={true}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            rows={4}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Priority"
              options={[
                { value: "low", label: "Low" },
                { value: "medium", label: "Medium" },
                { value: "high", label: "High" },
              ]}
              value={formData.priority}
              isDark={true}
              onChange={(e) =>
                setFormData({ ...formData, priority: e.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              type="date"
              label="Start Date (Optional)"
              value={formData.startDate}
              isDark={true}
              onChange={(e) =>
                setFormData({ ...formData, startDate: e.target.value })
              }
            />
            <Input
              type="date"
              label="Due Date (Optional)"
              value={formData.dueDate}
              isDark={true}
              onChange={(e) =>
                setFormData({ ...formData, dueDate: e.target.value })
              }
            />
          </div>
        </div>
      </Modal>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal
          task={tasks.find((t) => t.id === selectedTask.id) || selectedTask}
          workspace={workspace}
          onClose={() => {
            setSelectedTask(null);
            if (onClearInitialTask) onClearInitialTask();
          }}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
          user={user}
          users={users}
        />
      )}
      {/* Invite Member Modal */}
      <InviteMemberModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        workspace={workspace}
        onUpdate={() => {
          const freshWs = workspaceStorage.getById(workspace.id);
          if (freshWs) setWorkspace(freshWs);
        }}
        onRemoveMember={(userId) => {
          console.log(
            "[DEBUG_REMOVE] Page: onRemoveMember called for:",
            userId,
          );

          // Set lock to prevent workspace sync during removal
          isRemovingMember.current = true;

          const updatedWs = workspaceStorage.removeMember(workspace.id, userId);

          if (updatedWs) {
            // Update workspace state immediately
            setWorkspace(updatedWs);

            // Release lock after a delay to allow storage sync
            setTimeout(() => {
              isRemovingMember.current = false;
            }, 1000);

            return { success: true };
          }

          // Release lock on failure
          isRemovingMember.current = false;
          return { success: false };
        }}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onConfirm={confirmDeleteTask}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmText="Delete"
        isDanger={true}
      />
    </div>
  );
};

import PropTypes from "prop-types";

TaskBoardPage.propTypes = {
  workspace: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string,
    description: PropTypes.string,
    updatedAt: PropTypes.string,
  }).isRequired,
  user: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string,
  }).isRequired,
  initialTaskId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onClearInitialTask: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onLogout: PropTypes.func.isRequired,
};

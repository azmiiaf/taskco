import { useState, useEffect } from "react";
import logoImg from "../../assets/logo.png";
import PropTypes from "prop-types";
import { useTheme } from "../../hooks/useTheme";
import {
  Button,
  Input,
  TextArea,
  iconComponents,
  FolderIcon,
  SplitText,
} from "../atoms";
import {
  Modal,
  EmptyState,
  InviteMemberModal,
  ConfirmModal,
} from "../molecules";
import { Header, WorkspaceCard, PriorityPanel } from "../organisms";
import {
  workspaceStorage,
  userStorage,
  userPreferences,
} from "../../utils/storage";
import { calculateVikorScores } from "../../utils/vikorAlgorithm";
import { useRealtime } from "../../hooks/useRealtime";
import { useToast } from "../../contexts/ToastContext";

export const DashboardPage = ({
  user,
  onSelectWorkspace,
  onSelectTask,
  onLogout,
}) => {
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [workspaces, setWorkspaces] = useState([]);
  const [allTasksWithVikor, setAllTasksWithVikor] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    icon: "folder",
  });
  const [editingWorkspace, setEditingWorkspace] = useState(null);
  const [selectedWorkspaceForInvite, setSelectedWorkspaceForInvite] =
    useState(null);
  const [pinRefresh, setPinRefresh] = useState(0); // Force refresh for pin changes
  const [leaveConfirm, setLeaveConfirm] = useState(null); // Workspace ID to leave
  const [deleteConfirm, setDeleteConfirm] = useState(null); // Workspace ID to delete

  const rawWorkspaces = useRealtime("workspaces", []);
  const rawTasks = useRealtime("tasks", []);

  const [users, setUsers] = useState([]);

  useEffect(() => {
    // Fetch users for assignee mapping
    const fetchUsers = async () => {
      try {
        const allUsers = await userStorage.getAll();
        setUsers(allUsers || []);
      } catch (e) {
        console.error("Failed to fetch users", e);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!rawWorkspaces || !rawTasks) return;

    // Process Workspaces
    const myWorkspaces = rawWorkspaces
      .filter((ws) => {
        // Check user_id to filter workspaces user is member of
        return ws.members && ws.members.some((m) => m.user_id === user.id);
      })
      .map((ws) => {
        // const currentMember = ws.members.find((m) => m.user_id === user.id);

        // Find the owner's user_id
        const ownerMember = ws.members.find((m) => m.role === "owner");

        // Enrich members with user profile data (names/avatars)
        const enrichedMembers =
          ws.members?.map((m) => {
            const profile = users.find((u) => u.id === m.user_id);
            return {
              ...m,
              name: profile?.name || "User",
              avatar: profile?.avatar,
            };
          }) || [];

        return {
          ...ws,
          name: ws.title, // Map title to name for WorkspaceCard
          members: enrichedMembers,
          ownerId: ownerMember?.user_id || null, // Set owner ID based on role
          taskCount: rawTasks.filter((t) => t.workspaceId === ws.id).length,
          isPinned: userPreferences.isPinned(user.id, ws.id),
        };
      })
      .sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

    setWorkspaces(myWorkspaces);

    // Process Recommendations
    let aggregatedTasks = [];
    rawWorkspaces.forEach((ws) => {
      const wsTasks = rawTasks.filter((t) => t.workspaceId === ws.id);
      const enhanced = wsTasks.map((t) => ({
        ...t,
        workspaceName: ws.name || ws.title, // Handle title/name difference
        assignees:
          t.assigneeIds
            ?.map((id) => users.find((u) => u.id === id))
            .filter(Boolean) || [],
      }));
      aggregatedTasks = [...aggregatedTasks, ...enhanced];
    });

    const rankedTasks = calculateVikorScores(aggregatedTasks);
    setAllTasksWithVikor(rankedTasks);
  }, [rawWorkspaces, rawTasks, user.id, pinRefresh, users]);

  const handleTaskRecommendationClick = (task) => {
    const workspace = workspaces.find((ws) => ws.id === task.workspaceId);
    if (workspace && onSelectTask) {
      onSelectTask(workspace, task.id);
    }
  };

  const handleCreateWorkspace = async () => {
    if (!formData.name.trim()) return;

    try {
      const newWorkspace = await workspaceStorage.create({
        name: formData.name, // Maps to title in storage
        description: formData.description,
        icon: formData.icon,
        // ownerId and members are handled by Supabase/Trigger
      });

      console.log("Workspace created successfully:", newWorkspace);
      setFormData({ name: "", description: "", icon: "folder" });
      setIsCreateModalOpen(false);
      showToast("Workspace created successfully!", "success");
    } catch (error) {
      console.error("Failed to create workspace:", error);
      showToast(
        `Failed to create workspace: ${error.message || "Unknown error"}`,
        "error",
      );
    }
  };

  const handleDeleteWorkspace = (workspaceId) => {
    setDeleteConfirm(workspaceId);
  };

  const confirmDeleteWorkspace = async () => {
    if (deleteConfirm) {
      await workspaceStorage.delete(deleteConfirm);
      setDeleteConfirm(null);
    }
  };

  const handlePinWorkspace = (id) => {
    workspaceStorage.togglePin(id, user.id);
    setPinRefresh((prev) => prev + 1); // Force re-render
  };

  const handleLeaveWorkspace = (id) => {
    setLeaveConfirm(id);
  };

  const confirmLeaveWorkspace = async () => {
    if (leaveConfirm) {
      await workspaceStorage.removeMember(leaveConfirm, user.id);
      setLeaveConfirm(null);
      // Workspace will disappear via useRealtime
    }
  };

  const handleEditWorkspaceSubmit = async () => {
    if (!editingWorkspace.name.trim()) return;
    try {
      await workspaceStorage.update(editingWorkspace.id, {
        name: editingWorkspace.name,
        description: editingWorkspace.description,
        icon: editingWorkspace.icon,
      });
      setEditingWorkspace(null);
      showToast("Workspace updated successfully!", "success");
    } catch (error) {
      console.error("Failed to update workspace:", error);
      showToast("Failed to update workspace", "error");
    }
  };

  const workspaceIcons = [
    "folder",
    "briefcase",
    "target",
    "rocket",
    "star",
    "lightbulb",
    "palette",
    "chart",
    "beaker",
    "book",
    "academic",
    "trophy",
  ];

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${isDark ? "bg-[#0b0b0b]" : "bg-[#f5f5f4]"}`}
    >
      <Header
        logo={<img src={logoImg} alt="TaskCo" className="h-12 w-auto" />}
        title="TaskCo"
        subtitle="Your Workspaces"
        user={user}
        onLogout={onLogout}
        actions={
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsCreateModalOpen(true)}
            icon={
              <svg
                className="w-5 h-5 text-white"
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
            <span className="hidden sm:inline text-white">New Workspace</span>
          </Button>
        }
      />

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 max-w-[1600px]">
        <div className="flex flex-col xl:flex-row gap-10">
          <div className="flex-1 min-w-0">
            <div
              className={`mb-10 p-8 sm:p-12 rounded-2xl border relative overflow-hidden transition-colors duration-200 ${isDark ? "border-[#2a2a2a] bg-[#111111]" : "border-neutral-200 bg-white"}`}
            >
              <div
                className={`absolute inset-0 ${isDark ? "bg-[linear-gradient(to_right,rgba(17,17,17,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(17,17,17,0.03)_1px,transparent_1px)]" : "bg-[linear-gradient(to_right,rgba(17,17,17,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(17,17,17,0.02)_1px,transparent_1px)]"} bg-[size:28px_28px]`}
              ></div>
              <div className="relative z-10">
                <div className="flex items-center gap-3">
                  <SplitText
                    text={`Welcome back, ${user.name}!`}
                    className={`text-4xl font-bold ${isDark ? "text-white" : "text-neutral-900"}`}
                    delay={40}
                    duration={1}
                    ease="power4.out"
                    textAlign="left"
                  />
                  <svg
                    className={`w-10 h-10 ${isDark ? "text-white" : "text-neutral-900"}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11"
                    />
                  </svg>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-3">
                  <p
                    className={`text-lg max-w-md ${isDark ? "text-neutral-300" : "text-neutral-600"}`}
                  >
                    You have{" "}
                    <span
                      className={`font-bold ${isDark ? "text-white" : "text-neutral-900"}`}
                    >
                      {workspaces.length}
                    </span>{" "}
                    workspace{workspaces.length !== 1 ? "s" : ""} active.
                  </p>
                </div>
              </div>
            </div>

            {/* Workspaces Grid */}
            {workspaces.length > 0 ? (
              <div>
                <div className="flex items-center justify-between mb-8">
                  <h3
                    className={`text-2xl font-bold ${isDark ? "text-white" : "text-neutral-900"}`}
                  >
                    Your Workspaces
                  </h3>
                  <div
                    className={`text-sm font-medium uppercase tracking-widest ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
                  >
                    {workspaces.length} Total
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
                  {workspaces.map((workspace) => (
                    <WorkspaceCard
                      key={workspace.id}
                      workspace={workspace}
                      currentUserId={user.id}
                      onOpen={onSelectWorkspace}
                      onDelete={handleDeleteWorkspace}
                      onInvite={(ws) => setSelectedWorkspaceForInvite(ws)}
                      onPin={handlePinWorkspace}
                      onEdit={(ws) => setEditingWorkspace(ws)}
                      onLeave={handleLeaveWorkspace}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState
                icon="📂"
                title="No workspaces yet"
                description="Create your first workspace to start organizing your tasks and collaborate with your team."
                action={
                  <Button
                    variant="primary"
                    size="lg"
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
                    Create Your First Workspace
                  </Button>
                }
              />
            )}
          </div>

          {/* Right Sidebar: Recommendations */}
          <aside className="w-full xl:w-[400px] shrink-0">
            <div className="sticky top-10">
              <PriorityPanel
                tasks={allTasksWithVikor}
                onTaskClick={handleTaskRecommendationClick}
              />
            </div>
          </aside>
        </div>
      </main>

      {/* Delete Workspace Confirmation */}
      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={confirmDeleteWorkspace}
        title="Delete Workspace"
        message="Are you sure you want to delete this workspace? This action cannot be undone. All tasks in this workspace will be permanently deleted."
        confirmText="Delete Workspace"
        isDanger={true}
      />

      {/* Leave Workspace Confirmation */}
      <ConfirmModal
        isOpen={!!leaveConfirm}
        onClose={() => setLeaveConfirm(null)}
        onConfirm={confirmLeaveWorkspace}
        title="Leave Workspace"
        message="Are you sure you want to leave this workspace? You will need to be re-invited to join again."
        confirmText="Leave Workspace"
        isDanger={true}
      />

      {/* Create Workspace Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Workspace"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateWorkspace}
              disabled={!formData.name.trim()}
            >
              Create Workspace
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          <Input
            label="Workspace Name"
            placeholder="e.g., GDSC Projects, Study Group..."
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <TextArea
            label="Description (Optional)"
            placeholder="What is this workspace for?"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            rows={3}
          />

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3 capitalize">
              Choose Icon
            </label>
            <div className="grid grid-cols-6 gap-3">
              {workspaceIcons.map((iconName) => {
                const IconComponent = iconComponents[iconName] || FolderIcon;
                return (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon: iconName })}
                    className={`
                      w-12 h-12 rounded-xl flex items-center justify-center
                      transition-all transform hover:scale-110 cursor-pointer
                      ${
                        formData.icon === iconName
                          ? "bg-blue-600 text-white ring-2 ring-blue-600 ring-offset-2 shadow-lg"
                          : "bg-gray-100 dark:bg-[#303030] text-blue-600 dark:text-blue-400 hover:bg-gray-200 dark:hover:bg-[#404040] shadow-sm"
                      }
                    `
                      .trim()
                      .replace(/\s+/g, " ")}
                  >
                    <IconComponent className="w-6 h-6" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Modal>
      {/* Edit Workspace Modal */}
      {editingWorkspace && (
        <Modal
          isOpen={true}
          onClose={() => setEditingWorkspace(null)}
          title="Edit Workspace"
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => setEditingWorkspace(null)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleEditWorkspaceSubmit}
                disabled={!editingWorkspace.name.trim()}
              >
                Save Changes
              </Button>
            </>
          }
        >
          <div className="space-y-6">
            <Input
              label="Workspace Name"
              value={editingWorkspace.name}
              onChange={(e) =>
                setEditingWorkspace({
                  ...editingWorkspace,
                  name: e.target.value,
                })
              }
              required
            />
            <TextArea
              label="Description"
              value={editingWorkspace.description}
              onChange={(e) =>
                setEditingWorkspace({
                  ...editingWorkspace,
                  description: e.target.value,
                })
              }
              rows={3}
            />
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3 capitalize">
                Choose Icon
              </label>
              <div className="grid grid-cols-6 gap-3">
                {workspaceIcons.map((iconName) => {
                  const IconComponent = iconComponents[iconName] || FolderIcon;
                  return (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() =>
                        setEditingWorkspace({
                          ...editingWorkspace,
                          icon: iconName,
                        })
                      }
                      className={`
                        w-12 h-12 rounded-xl flex items-center justify-center
                        transition-all transform hover:scale-110 cursor-pointer
                        ${
                          editingWorkspace.icon === iconName
                            ? "bg-blue-600 text-white ring-2 ring-blue-600 ring-offset-2 shadow-lg"
                            : "bg-gray-100 dark:bg-[#303030] text-blue-600 dark:text-blue-400 hover:bg-gray-200 dark:hover:bg-[#404040] shadow-sm"
                        }
                      `
                        .trim()
                        .replace(/\s+/g, " ")}
                    >
                      <IconComponent className="w-6 h-6" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Invite Member Modal */}
      {selectedWorkspaceForInvite && (
        <InviteMemberModal
          isOpen={true}
          onClose={() => setSelectedWorkspaceForInvite(null)}
          workspace={selectedWorkspaceForInvite}
          onUpdate={() => {
            // Updated directly in storage, listener will catch it
            setSelectedWorkspaceForInvite(null);
          }}
        />
      )}
    </div>
  );
};

DashboardPage.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string,
  }).isRequired,
  onSelectWorkspace: PropTypes.func.isRequired,
  onSelectTask: PropTypes.func.isRequired,
  onLogout: PropTypes.func.isRequired,
};

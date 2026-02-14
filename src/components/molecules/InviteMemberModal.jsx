import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Modal } from "./Modal";
import { ConfirmModal } from "./ConfirmModal";
import { Button, Input } from "../atoms";
import { UserInfo } from "./UserInfo";
import { userStorage, workspaceStorage } from "../../utils/storage";

export const InviteMemberModal = ({
  isOpen,
  onClose,
  workspace,
  onUpdate,
  onRemoveMember,
}) => {
  const [inviteId, setInviteId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [inviteHistory, setInviteHistory] = useState([]);
  const [memberProfiles, setMemberProfiles] = useState([]);

  // Custom confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    memberToRemove: null,
  });

  // Load invite history from localStorage
  useEffect(() => {
    const history = localStorage.getItem("inviteIdHistory");
    if (history) {
      try {
        setInviteHistory(JSON.parse(history));
      } catch (e) {
        console.error("Failed to parse invite history:", e);
      }
    }
  }, []);

  // Save invite ID to history
  const saveToHistory = (id) => {
    const newHistory = [id, ...inviteHistory.filter((h) => h !== id)].slice(
      0,
      10,
    ); // Keep last 10
    setInviteHistory(newHistory);
    localStorage.setItem("inviteIdHistory", JSON.stringify(newHistory));
  };

  // Fetch full user profiles for workspace members
  useEffect(() => {
    const fetchMemberProfiles = async () => {
      if (!workspace?.members || workspace.members.length === 0) {
        setMemberProfiles([]);
        return;
      }

      try {
        const allUsers = await userStorage.getAll();
        const profiles = workspace.members.map((member) => {
          const profile = allUsers.find(
            (u) => String(u.id) === String(member.user_id),
          );
          return {
            ...member,
            ...profile, // Merge member data with full profile
            user_id: member.user_id, // Keep user_id from member
            role: member.role, // Keep role from member
          };
        });
        setMemberProfiles(profiles);
      } catch (error) {
        console.error("Failed to fetch member profiles:", error);
        setMemberProfiles(workspace.members); // Fallback to basic member data
      }
    };

    fetchMemberProfiles();
  }, [workspace?.members]);

  const handleInvite = async () => {
    setError("");
    setSuccess("");

    if (!inviteId.trim()) {
      setError("Please enter an Invite ID");
      return;
    }

    try {
      const userToInvite = await userStorage.getByInviteId(inviteId.trim());
      if (!userToInvite) {
        setError("User with this Invite ID not found.");
        return;
      }

      // Check if user is already a member (use user_id, not id)
      const isAlreadyMember = workspace?.members?.some(
        (m) => String(m.user_id) === String(userToInvite.id),
      );

      if (isAlreadyMember) {
        setError("User is already a member of this workspace.");
        return;
      }

      // Validate workspace ID before adding member
      if (!workspace || !workspace.id) {
        console.error("Workspace or workspace.id is missing:", workspace);
        setError("Invalid workspace. Please refresh and try again.");
        return;
      }

      console.log("Adding member:", {
        workspaceId: workspace.id,
        userId: userToInvite.id,
        userToInvite,
      });

      const updatedWs = await workspaceStorage.addMember(
        workspace.id,
        userToInvite.id,
      );
      if (updatedWs) {
        setSuccess(`${userToInvite.name} has been added!`);
        saveToHistory(inviteId); // Save to history
        setInviteId("");
        // if onUpdate expects an argument, pass it, otherwise just call it.
        // But workspaceStorage operations usually update realtime, so onUpdate might be redundant if it just sets state.
        if (onUpdate) onUpdate(updatedWs);
      } else {
        setError("Failed to add member.");
      }
    } catch (e) {
      console.error("Invite error:", e);

      // Better error messages
      if (e.code === "23505") {
        setError("User is already a member of this workspace.");
      } else if (e.code === "23502") {
        setError("Invalid workspace or user ID. Please refresh and try again.");
      } else if (e.message) {
        setError(`Error: ${e.message}`);
      } else {
        setError("Failed to invite user.");
      }
    }
  };

  const handleRemove = async (userId) => {
    console.log(
      "[DEBUG_REMOVE] handleRemove called with userId:",
      userId,
      typeof userId,
    );
    setError("");
    setSuccess("");

    console.log("[DEBUG_REMOVE] Executing removal for:", userId);

    if (onRemoveMember) {
      // Delegate to parent for atomic update
      console.log("[DEBUG_REMOVE] Modal: Delegating to onRemoveMember");
      try {
        const result = await onRemoveMember(userId);
        console.log("[DEBUG_REMOVE] onRemoveMember result:", result);
        if (result && result.success) {
          setSuccess("Member removed successfully.");
        } else {
          setError("Failed to remove member.");
        }
      } catch (e) {
        console.error("Remove member delegated error:", e);
        setError("Failed to remove member.");
      }
    } else {
      console.log("[DEBUG_REMOVE] onRemoveMember not provided, using fallback");
      // Fallback
      try {
        const updatedWs = await workspaceStorage.removeMember(
          workspace.id,
          userId,
        );
        if (updatedWs) {
          setSuccess("Member removed successfully.");
          onUpdate(updatedWs);
        } else {
          setError("Failed to remove member.");
        }
      } catch (e) {
        console.error("Remove member fallback error:", e);
        setError("Failed to remove member.");
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manage Workspace Members"
      size="md"
    >
      <div className="space-y-6">
        {/* Invite Section */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Invite New Member (via Invite ID)
          </label>
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                placeholder="Enter member's Invite ID (e.g. TCX7A2)"
                value={inviteId}
                onChange={(e) => setInviteId(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleInvite()}
                list="invite-history"
              />
            </div>
            <Button variant="primary" onClick={handleInvite}>
              Add
            </Button>
          </div>
          {/* Autocomplete datalist */}
          <datalist id="invite-history">
            {inviteHistory.map((id, index) => (
              <option key={index} value={id} />
            ))}
          </datalist>
          <p className="text-[10px] text-gray-400 mt-2 italic">
            * Ask your team members for their unique Invite ID found on their
            Dashboard.
          </p>
          {error && (
            <p className="text-xs text-red-500 mt-2 font-medium">{error}</p>
          )}
          {success && (
            <p className="text-xs text-green-500 mt-2 font-medium">{success}</p>
          )}
        </div>

        {/* Members List */}
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">
            Current Members ({memberProfiles.length})
          </h3>
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
            {memberProfiles.map((member) => (
              <div
                key={member.id || member.user_id}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 group hover:border-blue-200 transition-colors"
              >
                <UserInfo user={member} />
                <div className="flex items-center gap-3">
                  {(() => {
                    const isOwner =
                      String(member.user_id) === String(workspace.ownerId);
                    console.log(
                      `[DEBUG_REMOVE] Member ${member.name}: user_id=${member.user_id} (${typeof member.user_id}), ownerId=${workspace.ownerId} (${typeof workspace.ownerId}), isOwner=${isOwner}`,
                    );
                    return isOwner;
                  })() ? (
                    <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded-md uppercase">
                      Owner
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        console.log(
                          "[DEBUG_REMOVE] Button clicked for member:",
                          member.user_id,
                          typeof member.user_id,
                        );

                        // Check if owner
                        if (
                          String(member.user_id) === String(workspace.ownerId)
                        ) {
                          setError("Cannot remove the workspace owner.");
                          return;
                        }

                        // Open custom confirmation dialog
                        console.log(
                          "[DEBUG_REMOVE] Opening confirmation dialog",
                        );
                        setConfirmDialog({
                          isOpen: true,
                          memberToRemove: member,
                        });
                      }}
                      className="text-xs text-gray-400 hover:text-red-500 font-bold tracking-tight opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      REMOVE
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmDialog.isOpen}
        onClose={() =>
          setConfirmDialog({ isOpen: false, memberToRemove: null })
        }
        onConfirm={() => handleRemove(confirmDialog.memberToRemove.user_id)}
        title="Remove Member"
        message={`Are you sure you want to remove ${confirmDialog.memberToRemove?.name} from this workspace?`}
        confirmText="Remove Member"
        isDanger={true}
      />
    </Modal>
  );
};

InviteMemberModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  workspace: PropTypes.shape({
    id: PropTypes.string,
    ownerId: PropTypes.string,
    members: PropTypes.arrayOf(
      PropTypes.shape({
        user_id: PropTypes.string,
        role: PropTypes.string,
      }),
    ),
  }).isRequired,
  onUpdate: PropTypes.func,
  onRemoveMember: PropTypes.func,
};

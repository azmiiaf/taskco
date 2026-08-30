import PropTypes from "prop-types";
import { useTheme } from "../../hooks/useTheme";
import { iconComponents, FolderIcon, PinIcon } from "../atoms/Icons";
import {
  MemberList,
  Dropdown,
  DropdownItem,
  DropdownDivider,
} from "../molecules";

export const WorkspaceCard = ({
  workspace,
  currentUserId,
  onOpen,
  onDelete,
  onInvite,
  onPin,
  onEdit,
  onLeave,
  className = "",
}) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const isOwner = workspace.ownerId === currentUserId;

  return (
    <div
      className={`group relative rounded-xl border transition-all duration-200 cursor-pointer ${isDark ? "bg-[#111111] border-[#2a2a2a] hover:border-[#3a3a3a]" : "bg-white border-neutral-200 hover:border-neutral-300"} ${className}`}
      onClick={() => onOpen(workspace)}
    >
      <div className="h-px bg-[#2a2a2a]"></div>

      <div className="p-6">
        {/* Icon & Title with Actions */}
        <div className="flex items-start gap-4 mb-5">
          <div className="relative shrink-0">
            <div
              className={`w-16 h-16 rounded-xl flex items-center justify-center transition-all ${isDark ? "bg-neutral-900 text-white border border-neutral-800" : "bg-neutral-100 text-neutral-900 border border-neutral-200"}`}
            >
              {(() => {
                const IconComponent =
                  iconComponents[workspace.icon] || FolderIcon;
                return <IconComponent className="w-8 h-8" />;
              })()}
            </div>
            {workspace.isPinned && (
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-black text-white rounded-full flex items-center justify-center ring-2 ring-white dark:ring-[#111111]">
                <PinIcon className="w-3 h-3" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3
                className={`text-lg font-semibold truncate transition-colors ${isDark ? "text-white" : "text-neutral-900"}`}
              >
                {workspace.name}
              </h3>
              <div
                className="relative z-10"
                onClick={(e) => e.stopPropagation()}
              >
                <Dropdown
                  align="right"
                  trigger={
                    <button
                      className={`p-2 rounded-lg transition-colors cursor-pointer ${isDark ? "hover:bg-[#404040] text-gray-400" : "hover:bg-neutral-100 text-neutral-500"}`}
                    >
                      <svg
                        className={`w-5 h-5 ${isDark ? "text-gray-400" : "text-neutral-500"}`}
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 8c1.1 0 2-1.1 2-2s-1-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 1.1-2 2s1 2 2 2 2-1.1 2-2-1-2-2-2zm0 6c-1.1 0-2 1.1-2 2s1 2 2 2 2-1.1 2-2-1-2-2-2z" />
                      </svg>
                    </button>
                  }
                >
                  <DropdownItem
                    icon={workspace.isPinned ? "📌" : "📍"}
                    onClick={(e) => {
                      e.stopPropagation();
                      onPin(workspace.id);
                    }}
                  >
                    {workspace.isPinned ? "Unpin from Top" : "Pin to Top"}
                  </DropdownItem>
                  {isOwner ? (
                    <>
                      <DropdownItem
                        icon="➕"
                        onClick={(e) => {
                          e.stopPropagation();
                          onInvite(workspace);
                        }}
                      >
                        Add Member
                      </DropdownItem>
                      <DropdownDivider />
                      <DropdownItem
                        icon="✏️"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(workspace);
                        }}
                      >
                        Edit Workspace
                      </DropdownItem>
                      <DropdownDivider />
                      <DropdownItem
                        icon="🗑️"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(workspace.id);
                        }}
                        danger
                      >
                        Delete Workspace
                      </DropdownItem>
                    </>
                  ) : (
                    <>
                      <DropdownDivider />
                      <DropdownItem
                        icon="🚪"
                        onClick={(e) => {
                          e.stopPropagation();
                          onLeave(workspace.id);
                        }}
                        danger
                      >
                        Leave Workspace
                      </DropdownItem>
                    </>
                  )}
                </Dropdown>
              </div>
            </div>
            {workspace.description && (
              <p
                className={`text-sm line-clamp-2 mt-1.5 ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
              >
                {workspace.description}
              </p>
            )}
          </div>
        </div>

        {/* Members Section */}
        {workspace.members && workspace.members.length > 0 && (
          <div
            className={`flex items-center justify-between py-4 border-t ${isDark ? "border-[#2a2a2a]" : "border-neutral-200"}`}
          >
            <span
              className={`text-xs font-semibold uppercase tracking-widest ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
            >
              {workspace.members.length}{" "}
              {workspace.members.length === 1 ? "Member" : "Members"}
            </span>
            <MemberList members={workspace.members} max={3} size="sm" />
          </div>
        )}

        {/* Footer Info */}
        <div
          className={`flex items-center justify-between pt-4 border-t mt-4 ${isDark ? "border-[#2a2a2a]" : "border-neutral-200"}`}
        >
          <div className="flex items-center gap-2">
            {isOwner && (
              <span
                className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-tighter border ${isDark ? "bg-[#1a1a1a] text-neutral-200 border-[#2a2a2a]" : "bg-neutral-100 text-neutral-700 border-neutral-200"}`}
              >
                Owner
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 text-xs text-gray-600 font-medium">
            <div className="flex items-center gap-1.5">
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              <span>{workspace.taskCount || 0} Tasks</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

WorkspaceCard.propTypes = {
  workspace: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string,
    description: PropTypes.string,
    icon: PropTypes.string,
    isPinned: PropTypes.bool,
    ownerId: PropTypes.string,
    taskCount: PropTypes.number,
    members: PropTypes.arrayOf(PropTypes.object),
  }).isRequired,
  currentUserId: PropTypes.string.isRequired,
  onOpen: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onInvite: PropTypes.func.isRequired,
  onPin: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onLeave: PropTypes.func.isRequired,
  className: PropTypes.string,
};

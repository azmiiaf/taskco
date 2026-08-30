import PropTypes from "prop-types";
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
  const isOwner = workspace.ownerId === currentUserId;

  return (
    <div
      className={`group relative bg-white dark:bg-[#111111] rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200 cursor-pointer ${className}`}
      onClick={() => onOpen(workspace)}
    >
      <div className="h-px bg-neutral-200 dark:bg-neutral-800"></div>

      <div className="p-6">
        {/* Icon & Title with Actions */}
        <div className="flex items-start gap-4 mb-5">
          <div className="relative shrink-0">
            <div className="w-16 h-16 bg-neutral-100 dark:bg-neutral-900 rounded-xl flex items-center justify-center text-neutral-900 dark:text-neutral-100 border border-neutral-200 dark:border-neutral-800 transition-all">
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
              <h3 className="text-lg font-semibold text-gray-900 dark:text-[#ececec] truncate group-hover:text-gray-700 dark:group-hover:text-[#ffffff] transition-colors">
                {workspace.name}
              </h3>
              <div
                className="relative z-10"
                onClick={(e) => e.stopPropagation()}
              >
                <Dropdown
                  align="right"
                  trigger={
                    <button className="p-2 hover:bg-gray-100 dark:hover:bg-[#404040] rounded-lg transition-colors text-gray-500 dark:text-gray-400 cursor-pointer">
                      <svg
                        className="w-5 h-5 text-gray-600 dark:text-gray-400"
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
              <p className="text-sm text-gray-600 dark:text-[#b4b4b4] line-clamp-2 mt-1.5">
                {workspace.description}
              </p>
            )}
          </div>
        </div>

        {/* Members Section */}
        {workspace.members && workspace.members.length > 0 && (
          <div className="flex items-center justify-between py-4 border-t border-gray-100 dark:border-[#404040]">
            <span className="text-xs font-semibold text-gray-600 dark:text-[#b4b4b4] uppercase tracking-widest">
              {workspace.members.length}{" "}
              {workspace.members.length === 1 ? "Member" : "Members"}
            </span>
            <MemberList members={workspace.members} max={3} size="sm" />
          </div>
        )}

        {/* Footer Info */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-[#404040] mt-4">
          <div className="flex items-center gap-2">
            {isOwner && (
              <span className="px-3 py-1 bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 text-xs font-bold rounded-full border border-neutral-200 dark:border-neutral-800 uppercase tracking-tighter">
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

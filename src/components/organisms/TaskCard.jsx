import React from "react";
import { Card, Badge } from "../atoms";
import { MemberList } from "../molecules";

export const TaskCard = ({
  task,
  onClick,
  onDragStart,
  onDragEnd,
  isDragging = false,
  className = "",
}) => {
  const priorityConfig = {
    low: { color: "text-blue-600", bg: "bg-blue-50", icon: "●", label: "Low" },
    medium: {
      color: "text-amber-600",
      bg: "bg-amber-50",
      icon: "●",
      label: "Medium",
    },
    high: {
      color: "text-red-600",
      bg: "bg-red-50",
      icon: "●",
      label: "High",
    },
  };

  const priority = priorityConfig[task.priority];

  return (
    <div
      className={`
        group bg-white rounded-xl border border-gray-200 p-5 cursor-pointer
        transition-all duration-300 hover:shadow-md hover:border-gray-300 hover:-translate-y-0.5
        ${isDragging ? "opacity-50 rotate-1 shadow-lg" : ""}
        ${className}
      `
        .trim()
        .replace(/\s+/g, " ")}
      draggable
      onDragStart={(e) => onDragStart && onDragStart(e, task)}
      onDragEnd={onDragEnd}
      onClick={() => onClick && onClick(task)}
    >
      {/* Priority & Status */}
      <div className="flex items-start justify-between mb-3 gap-2">
        <div
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium text-sm ${priority.bg} ${priority.color}`}
        >
          <span className="text-xs">{priority.icon}</span>
          <span className="capitalize">{priority.label}</span>
        </div>
        <Badge variant={task.status}>{task.status.replace("-", " ")}</Badge>
      </div>

      {/* Task Title */}
      <h4 className="text-base font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-gray-700 transition-colors">
        {task.title}
      </h4>

      {/* Task Attribution */}
      <div className="flex items-center gap-1.5 mb-2 -mt-1 text-[10px] text-gray-400 font-medium">
        <span>Added by</span>
        <span className="text-gray-500">{task.creatorName || "System"}</span>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-sm text-gray-600 line-clamp-2 mb-4">
          {task.description}
        </p>
      )}

      {/* Checklist Progress & VIKOR Badge */}
      <div className="flex items-center gap-2 mb-3">
        {task.checklist && task.checklist.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <svg
              className="w-4 h-4 text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
            <span className="font-medium">
              {task.checklist.filter((item) => item.completed).length}/
              {task.checklist.length}
            </span>
          </div>
        )}

        {task.vikorScore && task.vikorScore.recommendationLevel === "top" && (
          <div className="flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-md">
            <span className="text-xs">🔥</span>
            <span className="text-xs font-semibold text-amber-700">
              Top Priority
            </span>
          </div>
        )}

        {task.vikorScore && task.vikorScore.recommendationLevel === "high" && (
          <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 border border-blue-200 rounded-md">
            <span className="text-xs">⭐</span>
            <span className="text-xs font-semibold text-blue-700">
              Recommended
            </span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        {/* Dates */}
        {(task.startDate || task.dueDate) && (
          <div className="flex flex-col gap-1 text-gray-600">
            {task.startDate && (
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-gray-400 uppercase">
                  Start:
                </span>
                <span className="text-xs font-medium">
                  {new Date(task.startDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            )}
            {task.dueDate && (
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-gray-400 uppercase">
                  Due:
                </span>
                <span className="text-xs font-medium">
                  {new Date(task.dueDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Assignees */}
        {task.assignees && task.assignees.length > 0 && (
          <MemberList members={task.assignees} max={3} size="sm" />
        )}
      </div>
    </div>
  );
};

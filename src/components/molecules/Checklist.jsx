import React, { useState } from "react";
import { ChecklistItem } from "../atoms/ChecklistItem";
import { Button } from "../atoms";

export const Checklist = ({
  items = [],
  onAddItem,
  onToggleItem,
  onUpdateItem,
  onDeleteItem,
  canEdit = true,
}) => {
  const [newItemText, setNewItemText] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = () => {
    if (newItemText.trim()) {
      onAddItem(newItemText.trim());
      setNewItemText("");
      setIsAdding(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleAdd();
    } else if (e.key === "Escape") {
      setNewItemText("");
      setIsAdding(false);
    }
  };

  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="space-y-3">
      {/* Header with progress */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-semibold text-gray-700">Checklist</h4>
          {totalCount > 0 && (
            <span className="text-xs text-gray-500">
              {completedCount}/{totalCount}
            </span>
          )}
        </div>

        {totalCount > 0 && (
          <div className="flex-1 max-w-[120px] ml-4">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Checklist items */}
      {items.length > 0 && (
        <div className="space-y-1">
          {items.map((item) => (
            <ChecklistItem
              key={item.id}
              item={item}
              onToggle={onToggleItem}
              onUpdate={onUpdateItem}
              onDelete={onDeleteItem}
              canEdit={canEdit}
            />
          ))}
        </div>
      )}

      {/* Add new item */}
      {canEdit && (
        <>
          {isAdding ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={() => {
                  if (!newItemText.trim()) {
                    setIsAdding(false);
                  }
                }}
                placeholder="Add checklist item..."
                autoFocus
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
              <Button
                variant="primary"
                size="sm"
                onClick={handleAdd}
                disabled={!newItemText.trim()}
              >
                Add
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setNewItemText("");
                  setIsAdding(false);
                }}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              <svg
                className="w-4 h-4"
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
              <span>Add item</span>
            </button>
          )}
        </>
      )}

      {/* Empty state */}
      {items.length === 0 && !isAdding && (
        <p className="text-sm text-gray-400 italic py-2">
          No checklist items yet. Click "Add item" to get started.
        </p>
      )}
    </div>
  );
};

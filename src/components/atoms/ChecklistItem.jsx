import React, { useState, useRef, useEffect } from "react";

export const ChecklistItem = ({
  item,
  onToggle,
  onUpdate,
  onDelete,
  canEdit = true,
  autoFocus = false,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(item.text);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleSave = () => {
    if (text.trim() && text !== item.text) {
      onUpdate(item.id, { text: text.trim() });
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      setText(item.text);
      setIsEditing(false);
    }
  };

  return (
    <div
      className={`group flex items-start gap-3 p-2 rounded-lg transition-all hover:bg-gray-50 ${
        item.completed ? "opacity-60" : ""
      }`}
    >
      {/* Checkbox */}
      <button
        onClick={() => canEdit && onToggle(item.id, !item.completed)}
        disabled={!canEdit}
        className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded border-2 transition-all flex items-center justify-center
          ${
            item.completed
              ? "bg-blue-600 border-blue-600"
              : "border-gray-300 hover:border-blue-600"
          } ${!canEdit ? "cursor-not-allowed" : ""}`}
      >
        {item.completed && (
          <svg
            className="w-3 h-3 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </button>

      {/* Text */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            className="w-full px-2 py-1 text-sm border border-blue-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        ) : (
          <span
            onClick={() => canEdit && setIsEditing(true)}
            className={`text-sm block ${
              item.completed ? "line-through text-gray-500" : "text-gray-700"
            } ${canEdit ? "cursor-pointer" : ""}`}
          >
            {item.text}
          </span>
        )}
      </div>

      {canEdit && (
        <button
          onClick={() => onDelete(item.id)}
          className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-600"
          title="Delete item"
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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </div>
  );
};

import React from "react";

export const TextArea = ({
  label,
  error,
  rows = 5,
  className = "",
  isDark = false,
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label
          className={`block text-sm font-semibold mb-2.5 capitalize ${
            isDark ? "text-gray-200" : "text-gray-700"
          }`}
        >
          {label}
        </label>
      )}
      <textarea
        rows={rows}
        className={`
          input
          resize-vertical
          ${
            isDark
              ? "bg-[#1a1a1a] text-white border-[#2a2a2a] placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              : "bg-white text-gray-900 border-gray-200"
          }
          ${
            error
              ? "border-red-500 focus:border-red-500 focus:ring-red-200"
              : ""
          }
          ${className}
        `
          .trim()
          .replace(/\s+/g, " ")}
        {...props}
      />
      {error && (
        <p className="mt-1.5 text-sm font-medium text-red-600">{error}</p>
      )}
    </div>
  );
};

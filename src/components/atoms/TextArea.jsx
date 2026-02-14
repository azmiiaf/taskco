import React from "react";

export const TextArea = ({
  label,
  error,
  rows = 5,
  className = "",
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold text-gray-700 mb-2.5 capitalize">
          {label}
        </label>
      )}
      <textarea
        rows={rows}
        className={`
          input
          resize-vertical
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

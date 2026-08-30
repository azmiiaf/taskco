import React from "react";

export const Select = ({
  label,
  options = [],
  error,
  className = "",
  isDark = false,
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label
          className={`block text-sm font-semibold mb-2 capitalize ${
            isDark ? "text-gray-200" : "text-gray-700"
          }`}
        >
          {label}
        </label>
      )}
      <select
        className={`
          w-full px-4 py-2.5 rounded-lg font-medium transition-all border
          cursor-pointer
          appearance-none
          ${
            isDark
              ? "bg-[#1a1a1a] text-white border-[#2a2a2a] focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder:text-gray-400"
              : "bg-white text-gray-900 border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          }
          focus:outline-none
          ${
            error
              ? "border-red-600 focus:border-red-500 focus:ring-red-500"
              : ""
          }
          ${className}
        `
          .trim()
          .replace(/\s+/g, " ")}
        {...props}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className={
              isDark ? "bg-[#111111] text-white" : "bg-white text-gray-900"
            }
          >
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-2 text-sm font-medium text-red-600">{error}</p>
      )}
    </div>
  );
};

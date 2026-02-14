import React from "react";

export const Input = ({
  label,
  icon,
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
            isDark ? "text-gray-300" : "text-gray-700"
          }`}
        >
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg">
            {icon}
          </div>
        )}
        <input
          className={`
            w-full px-4 py-2.5 rounded-lg font-medium transition-all border
            ${icon ? "pl-11" : "pl-4"}
            ${
              isDark
                ? error
                  ? "bg-gray-800/50 border-red-600 text-white placeholder-gray-500 focus:border-red-500 focus:ring-1 focus:ring-red-500 focus:outline-none"
                  : "bg-gray-800/50 border-gray-700 text-white placeholder-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                : error
                ? "bg-white border-red-600 text-gray-900 placeholder-gray-400 focus:border-red-500 focus:ring-1 focus:ring-red-500 focus:outline-none"
                : "bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
            }
            ${className}
          `
            .trim()
            .replace(/\s+/g, " ")}
          {...props}
        />
      </div>
      {error && (
        <p
          className={`mt-2 text-sm font-medium ${
            isDark ? "text-red-400" : "text-red-600"
          }`}
        >
          {error}
        </p>
      )}
    </div>
  );
};

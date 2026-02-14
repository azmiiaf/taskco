import React from "react";

export const EmptyState = ({
  icon = "📭",
  title = "No data",
  description,
  action,
  className = "",
}) => {
  return (
    <div
      className={`
        flex flex-col items-center justify-center
        py-20 px-6 text-center animate-fade-in
        ${className}
      `
        .trim()
        .replace(/\s+/g, " ")}
    >
      <div className="w-28 h-28 bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl flex items-center justify-center mb-8 shadow-sm">
        <span className="text-6xl opacity-80">{icon}</span>
      </div>
      <h3 className="text-2xl font-semibold text-gray-900 mb-3">{title}</h3>
      {description && (
        <p className="text-gray-600 mb-10 max-w-sm leading-relaxed text-lg">
          {description}
        </p>
      )}
      {action && <div className="animate-scale-in">{action}</div>}
    </div>
  );
};

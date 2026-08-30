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
        py-20 px-6 text-center animate-fade-in min-h-[560px]
        ${className}
      `
        .trim()
        .replace(/\s+/g, " ")}
    >
      <div className="w-32 h-32 rounded-[28px] bg-[#f3f3f1] flex items-center justify-center mb-8 shadow-[0_18px_40px_rgba(255,255,255,0.08)]">
        <span className="text-6xl opacity-90">{icon}</span>
      </div>
      <h3 className="text-4xl sm:text-5xl font-medium text-[#dfe9ff] mb-5 tracking-[-0.04em]">
        {title}
      </h3>
      {description && (
        <p className="text-xl sm:text-2xl text-[#b9c3d4] max-w-3xl leading-normal mb-10">
          {description}
        </p>
      )}
      {action && <div className="animate-scale-in">{action}</div>}
    </div>
  );
};

import React from "react";

export const Card = ({ children, hover = false, className = "", ...props }) => {
  return (
    <div
      className={`
        bg-white border border-gray-200 rounded-xl p-6 shadow-sm
        ${
          hover
            ? "cursor-pointer hover:shadow-md hover:border-gray-300 transition-all duration-300"
            : ""
        }
        ${className}
      `
        .trim()
        .replace(/\s+/g, " ")}
      {...props}
    >
      {children}
    </div>
  );
};

import React from "react";

export const Avatar = ({
  src,
  alt = "Avatar",
  size = "md",
  className = "",
}) => {
  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
    xl: "w-16 h-16 text-xl",
  };

  // Discord-style color palette for avatars
  const colorPalette = [
    "bg-[#5865F2]", // Blurple
    "bg-[#57F287]", // Green
    "bg-[#FEE75C]", // Yellow
    "bg-[#EB459E]", // Fuchsia
    "bg-[#ED4245]", // Red
    "bg-[#F26522]", // Orange
    "bg-[#00D9FF]", // Cyan
    "bg-[#9B59B6]", // Purple
  ];

  // Get color based on first character of alt text
  const getColorClass = (text) => {
    // Handle null, undefined, or empty string
    if (!text || typeof text !== "string" || text.length === 0) {
      return colorPalette[0]; // Default to first color
    }
    const charCode = text.charCodeAt(0);
    return colorPalette[charCode % colorPalette.length];
  };

  // Get initials from name (max 2 characters)
  const getInitials = (name) => {
    // Handle null, undefined, or empty string
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return "??"; // Default placeholder
    }
    const words = name.trim().split(" ");
    if (words.length >= 2) {
      return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const colorClass = getColorClass(alt);
  const initials = getInitials(alt);

  return (
    <div
      className={`
        ${sizeClasses[size]}
        rounded-full
        flex items-center justify-center
        ${src ? "bg-gray-200 dark:bg-gray-700" : colorClass}
        text-white font-bold
        overflow-hidden
        flex-shrink-0
        transition-transform hover:scale-105
        ${className}
      `
        .trim()
        .replace(/\s+/g, " ")}
    >
      {src ? (
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      ) : (
        <span className="select-none">{initials}</span>
      )}
    </div>
  );
};

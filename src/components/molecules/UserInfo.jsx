import React from "react";
import { Avatar } from "../atoms";
import { useTheme } from "../../hooks/useTheme";

export const UserInfo = ({
  user,
  showEmail = false,
  size = "md",
  className = "",
}) => {
  const { theme } = useTheme();
  if (!user) return null;

  const textSizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <Avatar src={user.avatar} alt={user.name} size={size} />
      <div className="flex flex-col min-w-0">
        <p
          className={`font-bold truncate ${textSizes[size]} ${theme === "dark" ? "text-white" : "text-gray-900"}`}
        >
          {user.name}
        </p>
        {showEmail && (
          <p
            className={`text-xs truncate ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}
          >
            {user.email}
          </p>
        )}
      </div>
    </div>
  );
};

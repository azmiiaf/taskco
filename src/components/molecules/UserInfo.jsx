import React from "react";
import { Avatar } from "../atoms";

export const UserInfo = ({
  user,
  showEmail = false,
  size = "md",
  className = "",
}) => {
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
        <p className={`font-bold text-gray-900 truncate ${textSizes[size]}`}>
          {user.name}
        </p>
        {showEmail && (
          <p className="text-xs text-gray-500 truncate">{user.email}</p>
        )}
      </div>
    </div>
  );
};

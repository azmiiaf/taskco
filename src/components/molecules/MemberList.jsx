import React from "react";
import { Avatar } from "../atoms";

export const MemberList = ({
  members = [],
  max = 5,
  size = "sm",
  className = "",
}) => {
  const displayMembers = members.slice(0, max);
  const remainingCount = members.length - max;

  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
  };

  return (
    <div className={`flex items-center -space-x-2 ${className}`}>
      {displayMembers.map((member, index) => (
        <div
          key={member.id || index}
          className="relative ring-2 ring-white rounded-full shadow-sm hover:z-10 transition-transform hover:scale-110"
          title={member.name}
        >
          <Avatar src={member.avatar} alt={member.name} size={size} />
        </div>
      ))}

      {remainingCount > 0 && (
        <div
          className={`
            ${sizeClasses[size]}
            rounded-full bg-gradient-to-br from-gray-300 to-gray-400 ring-2 ring-white
            flex items-center justify-center
            text-white font-bold
            shadow-sm
          `
            .trim()
            .replace(/\s+/g, " ")}
          title={`+${remainingCount} more`}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  );
};

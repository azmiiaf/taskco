import React, { useState, useRef, useEffect } from "react";

export const Dropdown = ({
  trigger,
  children,
  align = "left",
  className = "",
  closeOnInsideClick = true,
  onOpenChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const toggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (onOpenChange) onOpenChange(next);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        if (onOpenChange) onOpenChange(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const alignClasses = {
    left: "left-0",
    right: "right-0",
    center: "left-1/2 -translate-x-1/2",
  };

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <div onClick={toggle}>{trigger}</div>

      {isOpen && (
        <div
          className={`
            absolute ${alignClasses[align]} top-full mt-2 z-50
            min-w-[220px] bg-white border border-gray-200
            rounded-lg shadow-md overflow-hidden
            animate-fade-in backdrop-blur-sm
            ${className}
          `
            .trim()
            .replace(/\s+/g, " ")}
        >
          <div
            onClick={() => {
              if (closeOnInsideClick) {
                setIsOpen(false);
                if (onOpenChange) onOpenChange(false);
              }
            }}
          >
            {children}
          </div>
        </div>
      )}
    </div>
  );
};

export const DropdownItem = ({ icon, children, onClick, danger = false }) => {
  return (
    <button
      onClick={onClick}
      className={`
        w-full px-4 py-3 flex items-center gap-3
        hover:bg-gray-50 transition-colors text-left font-medium cursor-pointer
        ${danger ? "text-red-600 hover:bg-red-50" : "text-gray-900"}
      `
        .trim()
        .replace(/\s+/g, " ")}
    >
      {icon && <span className="text-lg">{icon}</span>}
      <span className="flex-1 text-sm">{children}</span>
    </button>
  );
};

export const DropdownDivider = () => {
  return <div className="h-px bg-gray-100 my-1" />;
};

import { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";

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
  }, [isOpen, onOpenChange]);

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
            min-w-[220px] max-w-[calc(100vw-2rem)] sm:max-w-none
            bg-white dark:bg-[#111111] border border-neutral-200 dark:border-neutral-800
            rounded-lg overflow-hidden
            animate-fade-in
            sm:absolute
            max-sm:fixed max-sm:inset-x-4 max-sm:top-20 max-sm:mx-auto max-sm:w-fit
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
        hover:bg-neutral-50 dark:hover:bg-[#1f1f1f] transition-colors text-left font-medium cursor-pointer
        ${danger ? "text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30" : "text-neutral-900 dark:text-neutral-100"}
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
  return <div className="h-px bg-gray-100 dark:bg-gray-700 my-1" />;
};

Dropdown.propTypes = {
  trigger: PropTypes.node.isRequired,
  children: PropTypes.node.isRequired,
  align: PropTypes.oneOf(["left", "right", "center"]),
  className: PropTypes.string,
  closeOnInsideClick: PropTypes.bool,
  onOpenChange: PropTypes.func,
};

DropdownItem.propTypes = {
  icon: PropTypes.node,
  children: PropTypes.node.isRequired,
  onClick: PropTypes.func,
  danger: PropTypes.bool,
};

import React from "react";

export const Button = ({
  children,
  variant = "primary",
  size = "md",
  icon,
  fullWidth = false,
  className = "",
  disabled = false,
  ...props
}) => {
  const baseClasses =
    "font-medium transition-all duration-200 inline-flex items-center justify-center gap-2 rounded-lg relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer border";

  const variantClasses = {
    primary:
      "text-white bg-black border-black hover:bg-neutral-800 active:bg-neutral-900",
    secondary:
      "text-neutral-900 bg-[#f2f2f2] border-[#d9d9d9] hover:bg-white hover:border-neutral-300",
    ghost:
      "text-neutral-700 dark:text-neutral-100 bg-transparent border-transparent hover:bg-neutral-100 dark:hover:bg-[#2a2a2a] hover:text-neutral-900 dark:hover:text-white",
    danger:
      "text-white bg-red-600 border-red-600 hover:bg-red-700 hover:border-red-700",
  };

  const sizeClasses = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  const classes = `
    ${baseClasses}
    ${variantClasses[variant] || variantClasses.primary}
    ${sizeClasses[size] || sizeClasses.md}
    ${fullWidth ? "w-full" : ""}
    ${className}
  `
    .trim()
    .replace(/\s+/g, " ");

  return (
    <button className={classes} disabled={disabled} {...props}>
      {icon && <span className="inline-flex items-center">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};

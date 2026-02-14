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
    "font-semibold transition-all duration-200 inline-flex items-center justify-center gap-2 rounded-lg relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

  const variantClasses = {
    primary:
      "text-white bg-blue-600 hover:bg-blue-700 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0",
    secondary:
      "text-gray-900 bg-gray-100 border border-gray-200 hover:bg-gray-200 hover:border-gray-300",
    ghost: "text-gray-900 hover:text-gray-700 bg-transparent hover:bg-gray-100",
    danger:
      "text-white bg-red-600 hover:bg-red-700 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0",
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

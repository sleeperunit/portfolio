import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "accent";
  size?: "md" | "sm";
}

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...rest
}) => {
  const variantClass =
    variant === "accent"
      ? "ed-btn-accent"
      : variant === "secondary"
        ? "ed-btn-secondary"
        : "ed-btn-primary";
  const sizeClass = size === "sm" ? "ed-btn-sm" : "";

  return (
    <button
      type={type}
      className={`ed-btn ${variantClass} ${sizeClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
};

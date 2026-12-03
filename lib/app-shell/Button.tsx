import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "quiet"; children: ReactNode }>(function Button({ children, variant = "primary", className = "", ...props }, ref) {
  const styles = {
    primary: "bg-ink-900 text-white shadow-lift-accent hover:bg-ink-800",
    secondary: "border border-ink-400 bg-surface-card text-text-primary hover:bg-surface-page",
    quiet: "text-text-secondary hover:text-text-primary",
  }[variant];
  return <button ref={ref} type="button" className={`min-h-control-lg rounded-md px-5 text-label font-semibold text-label-wrap focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal-500 disabled:cursor-not-allowed disabled:opacity-60 ${styles} ${className}`} {...props}>{children}</button>;
});

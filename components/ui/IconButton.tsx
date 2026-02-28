import type { ButtonHTMLAttributes, ReactNode } from "react";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  children: ReactNode;
};

export function IconButton({
  label,
  children,
  className = "",
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/[0.09] text-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl transition hover:bg-white/[0.14] hover:text-white ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

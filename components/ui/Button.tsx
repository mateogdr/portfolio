import Link from "next/link";
import { cn } from "@/lib/utils";

interface ButtonProps {
  children: React.ReactNode;
  size?: "sm" | "md";
  href?: string;
  external?: boolean;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
  icon?: React.ReactNode;
  /** Accessible name; should start with the visible text. */
  ariaLabel?: string;
}

const sizes = {
  sm: "min-h-10 px-[18px] text-sm gap-1.5",
  md: "min-h-12 px-6 text-[17px] gap-2",
};

export function Button({
  children,
  size = "md",
  href,
  external,
  onClick,
  className,
  disabled,
  type = "button",
  icon,
  ariaLabel,
}: ButtonProps) {
  const classes = cn(
    "inline-flex select-none items-center justify-center whitespace-nowrap rounded-full bg-silk font-medium tracking-[-0.01em] text-black transition-colors duration-500 hover:bg-[#cfdcfb]",
    "disabled:cursor-not-allowed disabled:opacity-60",
    sizes[size],
    className,
  );
  const content = (
    <>
      {icon && (
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </>
  );

  if (href && external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} aria-label={ariaLabel}>
        {content}
      </a>
    );
  }
  if (href) {
    return (
      <Link href={href} className={classes} aria-label={ariaLabel}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes} aria-label={ariaLabel}>
      {content}
    </button>
  );
}

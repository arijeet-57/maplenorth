import Link from "next/link";
import { ReactNode } from "react";

type BaseProps = {
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
};

type ButtonAsLink = BaseProps & {
  href: string;
  onClick?: never;
};

type ButtonAsButton = BaseProps & {
  href?: never;
  onClick?: () => void;
  type?: "button" | "submit";
};

type ButtonProps = ButtonAsLink | ButtonAsButton;

const base =
  "group inline-flex items-center gap-3 rounded-[2px] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] transition-all duration-300 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50";

const variants = {
  primary:
    "bg-primary text-primary-foreground border border-primary-deep shadow-[3px_3px_0_0_var(--primary-deep)] hover:shadow-[5px_5px_0_0_var(--primary-deep)] active:shadow-[1px_1px_0_0_var(--primary-deep)]",
  secondary:
    "bg-surface text-foreground border border-foreground/50 shadow-[3px_3px_0_0_var(--border)] hover:border-primary hover:text-primary hover:shadow-[5px_5px_0_0_var(--border)] active:shadow-[1px_1px_0_0_var(--border)]",
};

function Arrow() {
  return (
    <span
      aria-hidden="true"
      className="inline-block transition-transform duration-300 group-hover:translate-x-1"
    >
      &rarr;
    </span>
  );
}

export default function Button(props: ButtonProps) {
  const { children, variant = "primary", className = "" } = props;
  const classes = `${base} ${variants[variant]} ${className}`;

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={classes}>
        {children}
        <Arrow />
      </Link>
    );
  }

  return (
    <button
      type={(props as ButtonAsButton).type ?? "button"}
      onClick={(props as ButtonAsButton).onClick}
      className={classes}
    >
      {children}
      <Arrow />
    </button>
  );
}

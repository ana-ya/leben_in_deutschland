// Port of the Klar Button (design/klar/reference/Button.tsx.txt; link mode from bundle.js.txt /
// index.d.ts.txt). Props, classes and accessibility attributes are kept as designed, with the
// known reference defects fixed (docs/qa/phase-2/klar-port-acceptance-checks.md):
//   KP-3  a disabled or loading link Button drops its href (no middle-click / context-menu
//         navigation) but keeps aria-disabled and stays focusable (tabIndex 0).
//   KP-7  under prefers-reduced-motion: reduce the loading spinner is static.
// App-local deviation: the ref is forwarded (language-dialog openers, focus management), and the
// typed icons are ReactNodes as in the typed reference port.
import { forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode, type Ref } from "react";

type Variant = "primary" | "accent" | "secondary" | "ghost" | "danger" | "quiet";
type Size = "md" | "lg";

function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const base =
  "relative inline-flex max-w-full items-center justify-center gap-2 rounded-md border-2 border-transparent py-2.5 text-center font-body text-label text-balance " +
  "transition-[transform,box-shadow,background-color] duration-150 ease-snap select-none " +
  "aria-disabled:cursor-not-allowed aria-disabled:bg-surface-sunken aria-disabled:text-text-muted aria-disabled:border-line-200 aria-disabled:shadow-none aria-disabled:translate-y-0";
const variants: Record<Variant, string> = {
  primary: "bg-ink-900 text-text-on-inverse shadow-lift hover:bg-ink-800 active:translate-y-[3px] active:shadow-none active:bg-ink-950",
  accent: "bg-signal-400 text-text-on-accent shadow-lift-accent hover:bg-signal-500 active:translate-y-[3px] active:shadow-none",
  secondary: "bg-surface-card text-text-primary border-ink-900 hover:bg-surface-sunken active:translate-y-px",
  ghost: "bg-transparent text-text-primary underline underline-offset-[3px] hover:bg-surface-sunken hover:decoration-2",
  danger: "bg-danger-600 text-text-on-inverse hover:bg-danger-800",
  // App-local: quiet text action (no underline), kept for existing callers of the earlier app primitive.
  quiet: "bg-transparent text-text-secondary hover:text-text-primary",
};
const sizes: Record<Size, string> = { md: "min-h-control-md px-5", lg: "min-h-control-lg px-6 text-[1.125rem] leading-6" };

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled" | "onClick"> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  loading?: boolean;
  /** Rendered as aria-disabled so the button stays focusable and announced. */
  disabled?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  /** Renders the Button as a link. While disabled or loading the href is dropped (KP-3). */
  href?: string;
  onClick?: (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
}

export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", fullWidth, loading, disabled, iconLeft, iconRight, href, className, children, onClick, type = "button", ...rest },
  ref,
) {
  const blocked = !!(disabled || loading);
  const classes = cn(base, variants[variant], sizes[size], fullWidth && "w-full", className);
  const handleClick = (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    if (blocked) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
  const content = (
    <>
      {loading ? (
        <span aria-hidden="true" className="size-[18px] shrink-0 animate-spin rounded-full border-[2.5px] border-current border-e-transparent motion-reduce:animate-none" />
      ) : (
        iconLeft
      )}
      <span className="min-w-0 text-label-wrap">{children}</span>
      {!loading && iconRight}
    </>
  );

  if (href !== undefined) {
    return (
      <a
        {...(rest as Record<string, unknown>)}
        ref={ref as Ref<HTMLAnchorElement>}
        href={blocked ? undefined : href}
        tabIndex={blocked ? 0 : (rest.tabIndex as number | undefined)}
        aria-disabled={disabled || undefined}
        aria-busy={loading || undefined}
        className={classes}
        onClick={handleClick}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      {...rest}
      ref={ref as Ref<HTMLButtonElement>}
      type={type}
      aria-disabled={disabled || undefined}
      aria-busy={loading || undefined}
      className={classes}
      onClick={handleClick}
    >
      {content}
    </button>
  );
});

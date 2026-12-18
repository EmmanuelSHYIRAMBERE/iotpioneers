import type { ComponentType, MouseEventHandler, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowUpRight, Loader2, type LucideProps } from "lucide-react";
import { cn } from "@/lib/cn";
import { ICON_STROKE } from "@/lib/tokens";

/**
 * Pill buttons (design system "Buttons"): primary (gold fill, navy text, 10.04:1), secondary
 * (1px outline) and ghost, plus a plain text link style. Every state is drawn:
 * - hover: fill or border steps one tone (fine pointers only, see the `hover` variant)
 * - focus-visible: the global 2px focus ring with a 2px offset
 * - active: presses down 1px
 * - disabled: 40% opacity and a not-allowed cursor
 * - loading: a spinner replaces the leading icon, `aria-busy`, and the button is disabled
 * Colour, border and the press run 150ms ease-out. They are themed tokens, so a button inside a
 * `.theme-dark` region (the CTA banner, the IoTDataHub stage) takes the dark values on its own.
 */
const buttonVariants = cva(
  [
    "group/btn relative inline-flex shrink-0 items-center justify-center gap-2 font-sans font-semibold whitespace-nowrap select-none",
    "transition-[background-color,border-color,color,translate] duration-150 ease-out",
    "active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40 disabled:active:translate-y-0",
    "aria-disabled:pointer-events-none aria-disabled:opacity-40",
  ],
  {
    variants: {
      variant: {
        primary:
          "rounded-full bg-accent text-on-accent shadow-sm hover:bg-accent-hover active:bg-accent-hover",
        secondary:
          "rounded-full border border-line-strong bg-transparent text-fg hover:border-input hover:bg-subtle active:bg-subtle",
        ghost: "rounded-full bg-transparent text-fg hover:bg-subtle active:bg-subtle",
        link: "rounded-sm px-0 font-medium text-accent-text underline-offset-4 hover:underline active:translate-y-0",
      },
      size: {
        md: "min-h-11 px-6 text-small",
        lg: "min-h-12 px-8 text-body",
      },
    },
    compoundVariants: [{ variant: "link", size: ["md", "lg"], className: "min-h-11 px-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

interface CommonProps {
  children: ReactNode;
  variant?: NonNullable<ButtonVariantProps["variant"]>;
  size?: NonNullable<ButtonVariantProps["size"]>;
  icon?: ComponentType<LucideProps>;
  iconPosition?: "left" | "right";
  className?: string;
  ariaLabel?: string;
}

interface LinkProps extends CommonProps {
  href: string;
  /** Opens in a new tab with rel noopener noreferrer, adds the arrow and hidden notice. */
  external?: boolean;
  download?: never;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

interface ButtonProps extends CommonProps {
  href?: undefined;
  external?: never;
  type?: "button" | "submit";
  disabled?: boolean;
  /** Shows a spinner, sets aria-busy and disables the button until the work finishes. */
  loading?: boolean;
  pressed?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

export type AnimatedButtonProps = LinkProps | ButtonProps;

/** The site's single button and CTA component. Renders a link with `href`, a button otherwise. */
export function AnimatedButton(props: AnimatedButtonProps) {
  const {
    children,
    variant = "primary",
    size = "md",
    icon: Icon,
    iconPosition = "right",
    className,
    ariaLabel,
  } = props;

  const iconSize = size === "lg" ? 18 : 16;
  const isExternal = props.href !== undefined && props.external === true;
  const loading = props.href === undefined && props.loading === true;

  const content = (
    <>
      {loading ? (
        <Loader2
          aria-hidden="true"
          size={iconSize}
          strokeWidth={ICON_STROKE}
          className="motion-loop shrink-0 animate-spin-ring"
        />
      ) : null}
      {Icon && iconPosition === "left" && !loading ? (
        <Icon aria-hidden="true" size={iconSize} strokeWidth={ICON_STROKE} className="shrink-0" />
      ) : null}
      <span>{children}</span>
      {Icon && iconPosition === "right" && !isExternal ? (
        <Icon
          aria-hidden="true"
          size={iconSize}
          strokeWidth={ICON_STROKE}
          className="shrink-0 transition-transform duration-150 ease-out group-hover/btn:translate-x-0.5"
        />
      ) : null}
      {isExternal ? (
        <>
          <ArrowUpRight
            aria-hidden="true"
            size={iconSize}
            strokeWidth={ICON_STROKE}
            className="shrink-0 transition-transform duration-150 ease-out group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
          />{" "}
          <span className="sr-only">(opens in a new tab)</span>
        </>
      ) : null}
    </>
  );

  const classes = cn(buttonVariants({ variant, size }), className);

  if (props.href !== undefined) {
    return (
      <a
        href={props.href}
        className={classes}
        aria-label={ariaLabel}
        onClick={props.onClick}
        {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      className={classes}
      aria-label={ariaLabel}
      aria-pressed={props.pressed}
      aria-busy={loading || undefined}
      disabled={props.disabled === true || loading}
      onClick={props.onClick}
    >
      {content}
    </button>
  );
}

import { cn } from "@/lib/cn";

export interface LoadingSkeletonProps {
  variant: "productCard" | "chartPanel" | "textBlock";
  className?: string;
  label?: string;
}

/** A soft highlight sweeping across the block; stops under reduced motion. */
function Shimmer() {
  return (
    <span
      aria-hidden="true"
      className="motion-loop pointer-events-none absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-white/60 to-transparent dark:via-white/5"
    />
  );
}

/**
 * Layout matched placeholders for async content: the same size and radius as what replaces them,
 * so nothing shifts. Exposed as a busy status with a label; themed through the tokens, so they
 * work on light, dark and `.theme-dark` surfaces alike.
 */
export function LoadingSkeleton({ variant, className, label = "Loading" }: LoadingSkeletonProps) {
  const block = "bg-subtle";

  if (variant === "productCard") {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={label}
        className={cn(
          "w-full overflow-hidden rounded-lg border border-line bg-raised p-4 shadow-sm",
          className,
        )}
      >
        <div className={cn("relative aspect-square overflow-hidden rounded-md", block)}>
          <Shimmer />
        </div>
        <div className={cn("mt-4 h-4 w-1/3 rounded-sm", block)} />
        <div className={cn("mt-2 h-4 w-4/5 rounded-sm", block)} />
        <div className={cn("mt-2 h-4 w-3/5 rounded-sm", block)} />
      </div>
    );
  }

  if (variant === "chartPanel") {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={label}
        className={cn("relative h-full w-full overflow-hidden rounded-lg", block, className)}
      >
        <Shimmer />
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={cn("flex flex-col gap-2", className)}
    >
      {["w-full", "w-11/12", "w-4/5"].map((width) => (
        <div key={width} className={cn("relative h-4 overflow-hidden rounded-sm", block, width)}>
          <Shimmer />
        </div>
      ))}
    </div>
  );
}

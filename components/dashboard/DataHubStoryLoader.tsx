"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { RotateCcw } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { useInView } from "@/hooks/useInView";
import type { DataHubStoryProps } from "./DataHubStory";

export interface DataHubStoryLoaderProps extends DataHubStoryProps {
  productHref: string;
  productLabel: string;
}

type LoadState =
  | { status: "idle" }
  | { status: "ready"; Story: ComponentType<DataHubStoryProps> }
  | { status: "error" };

/**
 * Loads the dashboard demo only when the section comes within one viewport. Until then a
 * skeleton with the same two-column shape holds the space (steps on the left, the dashboard on
 * the right), and a failed chunk offers a working retry plus the live product link.
 */
export function DataHubStoryLoader({
  productHref,
  productLabel,
  ...props
}: DataHubStoryLoaderProps) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { rootMargin: "100% 0px", once: true });
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState>({ status: "idle" });

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    import("./DataHubStory")
      .then((module) => {
        if (!cancelled) setState({ status: "ready", Story: module.DataHubStory });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [near, attempt]);

  const skeleton = (
    <div className="grid-page gap-y-12">
      <div className="col-span-4 flex flex-col gap-4 md:col-span-8 lg:col-span-5">
        {props.steps.map((step) => (
          <div key={step.id} className="rounded-lg border border-line p-6">
            <LoadingSkeleton variant="textBlock" label="Loading the IoTDataHub demo" />
          </div>
        ))}
      </div>
      <div className="col-span-4 aspect-[9/14] md:col-span-8 md:aspect-[16/11] lg:col-span-7 lg:col-start-6">
        <LoadingSkeleton variant="chartPanel" label="Loading the IoTDataHub demo" />
      </div>
    </div>
  );

  let body = skeleton;
  if (state.status === "ready") {
    const { Story } = state;
    body = <Story {...props} />;
  } else if (state.status === "error") {
    body = (
      <ErrorState
        title="The demo couldn't load."
        message="Check your connection and try again, or explore the live product."
        retry={
          <AnimatedButton
            variant="secondary"
            icon={RotateCcw}
            iconPosition="left"
            onClick={() => {
              setState({ status: "idle" });
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </AnimatedButton>
        }
        fallback={
          <AnimatedButton variant="link" href={productHref} external>
            {productLabel}
          </AnimatedButton>
        }
      />
    );
  }

  return (
    <div ref={ref} id="iotdatahub-demo">
      {body}
    </div>
  );
}

"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Pause, Play, PlugZap, Thermometer } from "lucide-react";
import type { DemoDevice } from "@/content/types";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SensorStatusCard } from "@/components/ui/SensorStatusCard";
import { AnimatedChart, type ChartSeries } from "@/components/visuals/AnimatedChart";
import { useAmbientMotion } from "@/hooks/useAmbientMotion";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useStoredFlag } from "@/hooks/useStoredFlag";
import { cn } from "@/lib/cn";
import {
  countOnline,
  formatValue,
  HUMIDITY_THRESHOLD,
  sparklineValues,
  summariseSeries,
  type DemoRange,
} from "@/lib/demoData";
import { gentle, PAUSE_STORAGE_KEYS, timing } from "@/lib/motion";
import { colors, ICON_STROKE } from "@/lib/tokens";
import { AlertFeed } from "./AlertFeed";
import { DashboardSidebar } from "./DashboardSidebar";
import { DeviceList } from "./DeviceList";
import { useDemoData } from "./useDemoData";

export type StoryStep = "connect" | "collect" | "monitor" | "act";
export const STORY_STEPS: readonly StoryStep[] = ["connect", "collect", "monitor", "act"];

type SensorView = "temperature" | "humidity" | "both";
type FocusRegion = "devices" | "cards" | "chart" | "alerts";

const FOCUS_FOR_STEP: Record<StoryStep, FocusRegion> = {
  connect: "devices",
  collect: "cards",
  monitor: "chart",
  act: "alerts",
};

/** Rows in the devices panel: it shows them whole, with no inner scroll. */
const VISIBLE_DEVICES = 4;

/** The first devices plus the first offline one, so every status shows in the short list. */
function pickDevices(list: readonly DemoDevice[]): DemoDevice[] {
  const offline = list.find((device) => device.status === "offline");
  const others = list.filter((device) => device !== offline);
  return offline
    ? [...others.slice(0, VISIBLE_DEVICES - 1), offline]
    : others.slice(0, VISIBLE_DEVICES);
}

export interface DashboardLabels {
  sidebar: readonly string[];
  address: string;
  /** One line under the frame: the single simulated data disclaimer. */
  caption: string;
}

export interface IoTDashboardPreviewProps {
  labels: DashboardLabels;
  seed: number;
  layout: "desktop" | "mobile";
  /** The step being emphasised; null when the whole dashboard is lit. */
  activeStep: StoryStep | null;
  /** Highest step reached so far (-1 before the story). Effects of reached steps persist. */
  reachedStep: number;
  /** True while the section is on screen; live updates stop otherwise. */
  inView: boolean;
}

function Region({
  region,
  focus,
  children,
  className,
}: {
  region: FocusRegion;
  focus: FocusRegion | null;
  children: ReactNode;
  className?: string;
}) {
  // The story step's region gains a cyan border; other regions are never dimmed with opacity,
  // which would take their slate-400 text below 4.5:1 (WCAG 1.4.3, design audit follow-up 3).
  const focused = focus === region;
  return (
    <div
      className={cn(
        "rounded-md border transition-colors duration-200 ease-out",
        focused ? "border-data/60" : "border-transparent",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * Stylised IoTDataHub dashboard with simulated, seeded data. Not the real product UI and
 * not connected to any account; the badge and caption say so.
 *
 * Motion (hooks/useAmbientMotion): the live loop (a reading every 2s, values ticking, the line
 * sliding and drawing its newest segment, the pulsing status dot) plays by default. Under the
 * system's reduced motion setting it keeps playing more slowly (a reading every 4s, slower pulse)
 * with its pause button visible; story effects tied to scrolling become instant. The visitor's
 * pause is remembered, and the site's own "Reduce motion" switch freezes the data.
 */
export function IoTDashboardPreview({
  labels,
  seed,
  layout,
  activeStep,
  reachedStep,
  inView,
}: IoTDashboardPreviewProps) {
  const ambient = useAmbientMotion();
  /** Story effects tied to scrolling (connecting devices, chart draw, packets) become instant. */
  const reduced = ambient !== "full";
  const roomy = useMediaQuery("(min-width: 1536px)");
  // Live data runs from the moment the dashboard is visible, also under the system's reduced
  // motion setting (slower). The visitor can pause it (WCAG 2.2.2); the choice is remembered.
  const [paused, setUserPaused] = useStoredFlag(PAUSE_STORAGE_KEYS.liveData);
  const live = inView && !paused && ambient !== "off";
  const { series, devices, now, messages, range, setRange } = useDemoData(
    seed,
    live,
    ambient === "gentle" ? gentle.dataTickMs : timing.dataTick,
  );
  /** New readings animate in (slide, draw, tween) whenever the loop may move. */
  const liveMotion = ambient !== "off";
  const [view, setView] = useState<SensorView>(layout === "mobile" ? "temperature" : "both");

  // Story step 1: devices switch from connecting to online one by one, 250ms apart.
  const [connected, setConnected] = useState(0);
  const connectTarget = devices.filter((device) => device.status === "online").length;
  const storyConnected = reachedStep >= 0;
  useEffect(() => {
    if (!storyConnected || reduced) return;
    const id = window.setInterval(() => {
      setConnected((value) => {
        if (value >= connectTarget) window.clearInterval(id);
        return Math.min(connectTarget, value + 1);
      });
    }, timing.deviceConnectGap);
    return () => {
      window.clearInterval(id);
    };
  }, [storyConnected, connectTarget, reduced]);

  const shownConnected = storyConnected ? (reduced ? connectTarget : connected) : 0;
  const onlineOrder = devices
    .filter((device) => device.status === "online")
    .map((device) => device.id);
  const shownDevices: DemoDevice[] = devices.map((device) => {
    if (device.status !== "online") return device;
    return onlineOrder.indexOf(device.id) < shownConnected
      ? device
      : { ...device, status: "connecting" };
  });
  const listDevices = pickDevices(shownDevices);

  const focus: FocusRegion | null = activeStep ? FOCUS_FOR_STEP[activeStep] : null;
  const collecting = reachedStep >= 1;
  const chartDrawn = reachedStep >= 2;
  const alertsOn = reachedStep >= 3;

  const temperature = series.temperature;
  const humidity = series.humidity;
  const lastTemp = temperature[temperature.length - 1]?.value ?? 0;
  const lastHum = humidity[humidity.length - 1]?.value ?? 0;
  const humidityWarning = lastHum > HUMIDITY_THRESHOLD;
  const onlineNow = countOnline(shownDevices);

  const chartSeries: ChartSeries[] = [
    {
      id: "temperature",
      label: "Temperature",
      color: colors.cyan400,
      decimals: 1,
      readings: temperature,
      unit: "°C",
      visible: view === "temperature" || view === "both",
    },
    {
      id: "humidity",
      label: "Humidity",
      color: colors.blue400,
      decimals: 0,
      readings: humidity,
      unit: "%",
      dashed: true,
      visible: view === "humidity" || view === "both",
    },
  ];
  const summary = [
    view !== "humidity" ? summariseSeries(temperature, "Temperature", range) : "",
    view !== "temperature" ? summariseSeries(humidity, "Humidity", range) : "",
  ]
    .filter(Boolean)
    .join(" ");

  const alerts = [
    {
      id: "humidity",
      message: `Humidity above ${String(HUMIDITY_THRESHOLD)} % threshold`,
      device: "Greenhouse Sensor A",
      ago: "2 min ago",
    },
    {
      id: "offline",
      message: "Device stopped reporting",
      device: "Weather Station",
      ago: "1 h ago",
    },
  ];

  const sensorOptions =
    layout === "mobile"
      ? ([
          { value: "temperature", label: "Temp" },
          { value: "humidity", label: "Humidity" },
        ] as const)
      : ([
          { value: "temperature", label: "Temperature" },
          { value: "humidity", label: "Humidity" },
          { value: "both", label: "Both" },
        ] as const);
  const rangeOptions = [
    { value: "1H", label: "1H" },
    { value: "6H", label: "6H" },
    { value: "24H", label: "24H" },
  ] as const;

  // The live status (a pulsing dot while readings arrive) and one 44px icon button in the
  // dashboard's top bar (WCAG 2.2.2 pause control). The button hides under the site's "Reduce
  // motion" switch, where nothing moves. Under the system setting the dot keeps pulsing, once every
  // 4 seconds (`.motion-gentle` in app/globals.css), beside the visible pause button.
  const liveControl = (
    <span className="flex shrink-0 items-center gap-1">
      <span className="tabular flex items-center gap-2 font-sans text-small text-fg-muted">
        <span aria-hidden="true" className="relative flex size-2">
          {live ? (
            <span
              className="motion-gentle absolute inset-0 animate-pulse-dot rounded-full bg-success"
            />
          ) : null}
          <span
            className={cn("relative size-2 rounded-full", live ? "bg-success" : "bg-fg-muted")}
          />
        </span>
        {paused ? "Paused" : live ? "Live demo" : "Demo"}
      </span>
      <button
        type="button"
        onClick={() => {
          setUserPaused(!paused);
        }}
        aria-label={paused ? "Resume live data" : "Pause live data"}
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-fg-muted transition-colors duration-150 ease-out hover:bg-subtle hover:text-fg active:bg-subtle [[data-reduce-motion=true]_&]:hidden"
      >
        {paused ? (
          <Play aria-hidden="true" size={14} strokeWidth={ICON_STROKE} />
        ) : (
          <Pause aria-hidden="true" size={14} strokeWidth={ICON_STROKE} />
        )}
      </button>
    </span>
  );

  const cards = (
    <Region region="cards" focus={focus} className="grid grid-cols-2 gap-2">
      <SensorStatusCard
        label="Temperature"
        value={lastTemp}
        decimals={1}
        unit="°C"
        trend={sparklineValues(temperature)}
        status="online"
        sparklineDrawn
        instant={!liveMotion}
      />
      <SensorStatusCard
        label="Humidity"
        value={lastHum}
        decimals={0}
        unit="%"
        trend={sparklineValues(humidity)}
        status={humidityWarning ? "warning" : "online"}
        highlighted={activeStep === "act"}
        sparklineDrawn
        instant={!liveMotion}
      />
      <SensorStatusCard
        label="Devices online"
        value={onlineNow}
        decimals={0}
        unit=""
        suffix={`/ ${String(devices.length)}`}
        trend={[1, 2, 3, 4, 5, 6, onlineNow]}
        status={onlineNow < devices.length ? "warning" : "online"}
        sparklineDrawn
        instant={!liveMotion}
      />
      <SensorStatusCard
        label="Messages / min"
        value={collecting ? messages : 0}
        decimals={0}
        unit=""
        trend={
          collecting
            ? [
                messages - 8,
                messages - 3,
                messages - 6,
                messages - 1,
                messages - 4,
                messages + 2,
                messages,
              ]
            : [0, 0]
        }
        status="online"
        sparklineDrawn
        instant={!liveMotion}
      />
    </Region>
  );

  const chart = (
    <Region
      region="chart"
      focus={focus}
      className="flex min-h-0 min-w-0 flex-col rounded-md bg-raised p-3 lg:p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          label="Sensor"
          options={sensorOptions}
          value={view === "both" && layout === "mobile" ? "temperature" : view}
          onChange={setView}
          layoutId={`sensor-${layout}`}
        />
        <SegmentedControl<DemoRange>
          label="Time range"
          options={rangeOptions}
          value={range}
          onChange={setRange}
          layoutId={`range-${layout}`}
        />
      </div>
      <AnimatedChart
        series={chartSeries}
        summary={summary}
        drawn={chartDrawn}
        instant={reduced}
        liveMotion={liveMotion}
        rangeKey={range}
        className={layout === "mobile" ? "h-48" : "h-45"}
      />
    </Region>
  );

  // Four whole rows (no inner scroll bar); the count says how many of the devices show.
  const devicesPanel = (
    <Region
      region="devices"
      focus={focus}
      className="flex min-w-0 flex-col rounded-md bg-raised p-2 lg:p-3"
    >
      <p className="tabular mb-1 flex items-baseline justify-between gap-2 px-2 font-sans text-small text-fg-muted">
        <span>Devices</span>
        <span>
          {listDevices.length} of {devices.length}
        </span>
      </p>
      <DeviceList devices={listDevices} now={now} />
    </Region>
  );

  const alertsPanel = (
    <Region region="alerts" focus={focus} className="min-w-0 rounded-md bg-raised p-3">
      {/* One alert in the compact layouts so the device list keeps its height; the wider
          frame (2xl) has room for both. */}
      <AlertFeed
        alerts={layout === "mobile" || !roomy ? alerts.slice(0, 1) : alerts}
        emphasis={alertsOn}
      />
    </Region>
  );

  if (layout === "mobile") {
    return (
      <div
        role="group"
        aria-label="IoTDataHub demo dashboard with simulated data"
        className="relative rounded-lg border border-line bg-canvas p-4 shadow-lg"
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="tabular min-w-0 truncate text-small text-fg-muted">{labels.address}</p>
          {liveControl}
        </div>
        <div className="flex flex-col gap-3">
          {cards}
          {chart}
          {devicesPanel}
          {alertsPanel}
        </div>
      </div>
    );
  }

  return (
    <DesktopFrame
      labels={labels}
      activeStep={activeStep}
      reduced={reduced}
      lastTemp={lastTemp}
      liveControl={liveControl}
    >
      {/* Compact density (improvement run 2): icon sidebar, then status cards (2 by 2) and a
          180px chart beside the devices (three rows, internal scroll) and alerts. minmax(0, ...)
          lets every column shrink below its content width (audit issue 18). */}
      <div className="dashboard-compact grid min-h-0 grid-cols-[48px_minmax(0,1fr)]">
        <DashboardSidebar items={labels.sidebar} />
        <div className="grid min-w-0 grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-start gap-2 p-2.5">
          <div className="flex min-w-0 flex-col gap-2">
            {cards}
            {chart}
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            {devicesPanel}
            {alertsPanel}
          </div>
        </div>
      </div>
    </DesktopFrame>
  );
}

interface DesktopFrameProps {
  labels: DashboardLabels;
  activeStep: StoryStep | null;
  reduced: boolean;
  lastTemp: number;
  liveControl: ReactNode;
  children: ReactNode;
}

/**
 * Browser frame, two floating depth panels and the data packets. The panels are static (no
 * parallax or bobbing): depth comes from layering and shadow, not movement.
 */
function DesktopFrame({
  labels,
  activeStep,
  reduced,
  lastTemp,
  liveControl,
  children,
}: DesktopFrameProps) {
  return (
    // Extra space above and below at xl holds the floating panels outside the frame's content.
    <div className="relative xl:pt-12 xl:pb-16">
      <div className="relative">
        <div
          role="group"
          aria-label="IoTDataHub demo dashboard with simulated data"
          className="relative w-full overflow-hidden rounded-lg border border-line bg-canvas shadow-lg"
        >
          <div className="flex h-11 items-center gap-4 border-b border-line bg-raised pl-4">
            <span aria-hidden="true" className="flex gap-1.5">
              <span className="size-2 rounded-full bg-fg-muted/40" />
              <span className="size-2 rounded-full bg-fg-muted/40" />
              <span className="size-2 rounded-full bg-fg-muted/40" />
            </span>
            <span className="tabular mx-auto rounded-full bg-canvas px-6 py-0.5 text-small text-fg-muted">
              {labels.address}
            </span>
            {liveControl}
          </div>
          <div>{children}</div>
        </div>

        {/* Floating panels: decorative depth layers, hidden from assistive technology. They sit over
          the browser chrome (top) and below the frame's bottom edge, never over dashboard content
          or the step column (audit issue 20). */}
        <div
          aria-hidden="true"
          className="absolute bottom-[calc(100%-28px)] left-6 z-10 hidden xl:block"
        >
          <div className="flex w-max max-w-80 items-center gap-4 rounded-md border border-line bg-raised p-4 shadow-md">
            <span className="flex size-9 items-center justify-center rounded-sm border border-data/30 text-data">
              <PlugZap size={18} strokeWidth={ICON_STROKE} />
            </span>
            <span className="min-w-0">
              <span className="block text-small text-fg">Greenhouse Sensor A</span>
              <span className="tabular flex items-center gap-2 text-small text-success">
                <span className="size-1.5 rounded-full bg-success" /> Connected · HTTP
              </span>
            </span>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="absolute top-[calc(100%+12px)] right-6 z-10 hidden xl:block"
        >
          <div className="w-48 rounded-md border border-line bg-raised p-4 shadow-md">
            <span className="flex items-center gap-2 text-small text-fg-muted">
              <Thermometer size={16} strokeWidth={ICON_STROKE} className="text-data" /> Live reading
            </span>
            <span className="tabular mt-1 block text-h3 text-fg">
              {formatValue(lastTemp, "temperature")} °C
            </span>
          </div>
        </div>

        {/* Story step 2: packets travel from the device card into the frame. */}
        {activeStep === "collect" && !reduced ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 160 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full overflow-visible xl:block"
          >
            <path
              id="packet-path"
              d="M10 -4 C 30 -4, 40 10, 52 12"
              fill="none"
              stroke={colors.cyan400}
              strokeOpacity="0.35"
              strokeWidth="0.3"
              strokeDasharray="1 1.2"
            />
            {[0, 0.4, 0.8].map((delay) => (
              <circle key={delay} r="0.7" fill={colors.cyan400}>
                <animateMotion dur="1.2s" begin={`${String(delay)}s`} repeatCount="indefinite">
                  <mpath href="#packet-path" />
                </animateMotion>
              </circle>
            ))}
          </svg>
        ) : null}
      </div>
    </div>
  );
}

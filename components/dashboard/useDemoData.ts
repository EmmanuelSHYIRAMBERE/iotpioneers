"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { DemoDevice } from "@/content/types";
import { usePageVisibility } from "@/hooks/usePageVisibility";
import {
  advanceSeries,
  countOnline,
  createDemoDevices,
  DEMO_BASE_TIME,
  generateSeries,
  messagesPerMinute,
  RANGE_CONFIG,
  type DemoRange,
  type DemoSeries,
} from "@/lib/demoData";
import { timing } from "@/lib/motion";
import { createSeededRandom } from "@/lib/seededRandom";

export interface DemoDataState {
  series: DemoSeries;
  devices: DemoDevice[];
  now: number;
  messages: number;
  range: DemoRange;
  setRange: (range: DemoRange) => void;
}

/**
 * Seeded demo data with live ticks every `tickMs` (2 seconds; slower under the system's reduced
 * motion setting). Each tick adds one reading one sampling step of the current range later (2, 10
 * or 30 minutes: a time-lapse of the simulated sensors), so the chart's time axis stays evenly
 * spaced and its labels stay distinct. The interval exists only while `running` is true and the
 * tab is visible; the caller also stops it when the section is off screen.
 */
export function useDemoData(
  seed: number,
  running: boolean,
  // Annotated: inferred from the `as const` default, the type would be the literal 2000 alone.
  tickMs: number = timing.dataTick,
): DemoDataState {
  const [range, setRange] = useState<DemoRange>("1H");
  const rangeRef = useRef<DemoRange>("1H");
  const [now, setNow] = useState(DEMO_BASE_TIME);
  const [series, setSeries] = useState<DemoSeries>(() =>
    generateSeries(seed, "1H", DEMO_BASE_TIME),
  );
  const devices = useMemo(() => createDemoDevices(seed, DEMO_BASE_TIME), [seed]);
  const random = useRef(createSeededRandom(seed + 99));
  const [messages, setMessages] = useState(() =>
    messagesPerMinute(countOnline(devices), createSeededRandom(seed)),
  );
  const pageVisible = usePageVisibility();
  const nowRef = useRef(now);

  useEffect(() => {
    nowRef.current = now;
  }, [now]);

  const changeRange = (next: DemoRange): void => {
    rangeRef.current = next;
    setRange(next);
    // Regenerate from the seed so each range is deterministic, ending at the current demo time.
    setSeries(generateSeries(seed, next, nowRef.current));
  };

  useEffect(() => {
    if (!running || !pageVisible) return;
    const id = window.setInterval(() => {
      const next = nowRef.current + RANGE_CONFIG[rangeRef.current].stepMs;
      nowRef.current = next;
      setNow(next);
      setSeries((current) => advanceSeries(current, random.current, next));
      setMessages(messagesPerMinute(countOnline(devices), random.current));
    }, tickMs);
    return () => {
      window.clearInterval(id);
    };
  }, [running, pageVisible, devices, tickMs]);

  // "Last seen" stays relative to the demo clock: online devices reported seconds ago, and the
  // offline device keeps its original gap (about an hour, as its alert says).
  const liveDevices = useMemo(
    () =>
      devices.map((device, index) =>
        device.status === "online"
          ? { ...device, lastSeen: now - (((index * 3) % 9) + 1) * 1000 }
          : { ...device, lastSeen: now - (DEMO_BASE_TIME - device.lastSeen) },
      ),
    [devices, now],
  );

  return { series, devices: liveDevices, now, messages, range, setRange: changeRange };
}

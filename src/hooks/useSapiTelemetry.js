"use client";

import { useEffect, useRef, useState } from "react";
import { ADC_MAX, ADC_MIN, DEFAULT_THRESHOLD } from "@/lib/protocol";
import { invertAdc } from "@/components/dashboard/format";

export const MAX_HISTORY = 30;
const MAX_LOGS = 8;

export function useSapiTelemetry() {
  const [data, setData] = useState({
    value: null,
    threshold: DEFAULT_THRESHOLD,
    alarm: false,
    mqttConnected: false,
    mqttConfigured: true,
    updatedAt: null,
  });
  const [sseConnected, setSseConnected] = useState(false);
  const [draftThreshold, setDraftThreshold] = useState(() =>
    invertAdc(DEFAULT_THRESHOLD)
  );
  const [isDragging, setIsDragging] = useState(false);
  const [busyAlarm, setBusyAlarm] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [logs, setLogs] = useState([]);

  const debounceRef = useRef(null);
  const draggingRef = useRef(false);
  const prevStateRef = useRef(null);
  draggingRef.current = isDragging;

  useEffect(() => {
    const es = new EventSource("/api/stream");

    es.onopen = () => setSseConnected(true);
    es.onerror = () => setSseConnected(false);
    es.onmessage = (event) => {
      try {
        const next = JSON.parse(event.data);
        const prev = prevStateRef.current;
        prevStateRef.current = next;

        setData(next);
        if (!draggingRef.current && typeof next.threshold === "number") {
          setDraftThreshold(invertAdc(next.threshold));
        }

        const stamp = next.updatedAt || new Date().toISOString();
        const nextDisplayValue =
          typeof next.value === "number" ? invertAdc(next.value) : null;
        const nextDisplayThreshold = invertAdc(next.threshold);

        if (nextDisplayValue !== null) {
          setHistory((curr) => {
            const last = curr[curr.length - 1];
            if (last && last.at === stamp && last.value === nextDisplayValue) {
              return curr;
            }
            const updated = [...curr, { value: nextDisplayValue, at: stamp }];
            return updated.length > MAX_HISTORY
              ? updated.slice(updated.length - MAX_HISTORY)
              : updated;
          });
        }

        const newEntries = [];
        if (prev && prev.alarm !== next.alarm) {
          newEntries.push({
            id: `${stamp}-alarm-${next.alarm}`,
            at: stamp,
            event: next.alarm ? "Alarm Aktif" : "Alarm Kembali Aman",
            detail: next.alarm ? "API terdeteksi / LED aktif" : "Status standby",
            severity: next.alarm ? "alarm" : "safe",
          });
        }
        if (prev && prev.threshold !== next.threshold) {
          newEntries.push({
            id: `${stamp}-thr-${next.threshold}`,
            at: stamp,
            event: "Threshold Diperbarui",
            detail: `${invertAdc(prev.threshold)} → ${nextDisplayThreshold} ADC`,
            severity: "info",
          });
        }
        if (
          nextDisplayValue !== null &&
          (!prev || prev.value !== next.value || prev.updatedAt !== next.updatedAt)
        ) {
          newEntries.push({
            id: `${stamp}-val-${next.value}`,
            at: stamp,
            event: "Pembacaan Sensor",
            detail: `${nextDisplayValue} ADC (batas ${nextDisplayThreshold})`,
            severity: "neutral",
          });
        }

        if (newEntries.length > 0) {
          setLogs((curr) => [...newEntries, ...curr].slice(0, MAX_LOGS));
        }
      } catch {
        // Ignore malformed frame.
      }
    };

    return () => {
      es.close();
      clearTimeout(debounceRef.current);
    };
  }, []);

  async function sendControl(type, value) {
    setError(null);
    const res = await fetch("/api/control", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, value }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error || "Gagal mengirim perintah.");
      return false;
    }
    return true;
  }

  function handleSliderChange(nextValue) {
    setDraftThreshold(nextValue);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      sendControl("threshold", invertAdc(nextValue));
    }, 150);
  }

  function handleSliderCommit(nextValue) {
    setIsDragging(false);
    clearTimeout(debounceRef.current);
    sendControl("threshold", invertAdc(nextValue));
  }

  function nudgeThreshold(delta) {
    const clamped = Math.min(ADC_MAX, Math.max(ADC_MIN, draftThreshold + delta));
    setDraftThreshold(clamped);
    sendControl("threshold", invertAdc(clamped));
  }

  async function handleToggleAlarm() {
    setBusyAlarm(true);
    try {
      await sendControl("alarm", !data.alarm);
    } finally {
      setBusyAlarm(false);
    }
  }

  const displayValue = data.value === null ? null : invertAdc(data.value);

  return {
    data,
    displayValue,
    sseConnected,
    draftThreshold,
    busyAlarm,
    error,
    history,
    logs,
    controlsDisabled: !data.mqttConnected,
    startDragging: () => setIsDragging(true),
    handleSliderChange,
    handleSliderCommit,
    nudgeThreshold,
    handleToggleAlarm,
  };
}

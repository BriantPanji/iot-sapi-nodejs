"use client";

import { useEffect, useRef, useState } from "react";
import { useSapiTelemetry } from "@/hooks/useSapiTelemetry";
import TopBar from "./dashboard/TopBar";
import AlarmBanner from "./dashboard/AlarmBanner";
import KpiSummary from "./dashboard/KpiSummary";
import SensorTrendChart from "./dashboard/SensorTrendChart";
import ScaleMeter from "./dashboard/ScaleMeter";
import ActivityLogTable from "./dashboard/ActivityLogTable";
import ControlSidebar from "./dashboard/ControlSidebar";

export default function SapiDashboard() {
  const {
    data,
    displayValue,
    sseConnected,
    draftThreshold,
    busyAlarm,
    error,
    history,
    logs,
    controlsDisabled,
    startDragging,
    handleSliderChange,
    handleSliderCommit,
    nudgeThreshold,
    handleToggleAlarm,
  } = useSapiTelemetry();

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (data.alarm && soundEnabled) {
      audio
        .play()
        .then(() => setAudioBlocked(false))
        .catch(() => setAudioBlocked(true));
    } else {
      audio.pause();
      audio.currentTime = 0;
      setAudioBlocked(false);
    }
  }, [data.alarm, soundEnabled]);

  useEffect(() => {
    document.title = data.alarm ? "API TERDETEKSI — SAPI" : "SAPI — Sensor Api";
    return () => {
      document.title = "SAPI — Sensor Api";
    };
  }, [data.alarm]);

  function handleUnlockAudio() {
    setSoundEnabled(true);
    const audio = audioRef.current;
    if (!audio) return;
    audio
      .play()
      .then(() => setAudioBlocked(false))
      .catch(() => setAudioBlocked(true));
  }

  return (
    <div className="relative min-h-screen bg-[#f4f6f8] text-slate-900">
      <audio ref={audioRef} src="/fire-alarm.mp3" loop preload="auto" />

      {data.alarm ? (
        <div
          aria-hidden="true"
          className="sapi-fire-edge pointer-events-none fixed inset-0 z-30"
        />
      ) : null}

      <TopBar
        alarm={data.alarm}
        sseConnected={sseConnected}
        mqttConnected={data.mqttConnected}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        updatedAt={data.updatedAt}
      />

      <main className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {data.alarm ? (
          <AlarmBanner
            threshold={draftThreshold}
            audioBlocked={audioBlocked}
            controlsDisabled={controlsDisabled}
            busyAlarm={busyAlarm}
            onUnlockAudio={handleUnlockAudio}
            onToggleAlarm={handleToggleAlarm}
          />
        ) : null}

        {error || !data.mqttConfigured ? (
          <div
            role="alert"
            className="rounded-md border border-amber-200 border-l-4 border-l-amber-500 bg-amber-50 px-4 py-3 text-xs text-amber-900"
          >
            {error
              ? error
              : "Environment variable MQTT_URL belum diatur. Tambahkan MQTT_URL di .env.local atau Railway agar kontrol dan data realtime aktif."}
          </div>
        ) : null}

        <KpiSummary
          displayValue={displayValue}
          threshold={draftThreshold}
          alarm={data.alarm}
          mqttConnected={data.mqttConnected}
          updatedAt={data.updatedAt}
        />

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <SensorTrendChart history={history} threshold={draftThreshold} />
            <ScaleMeter
              displayValue={displayValue}
              threshold={draftThreshold}
              alarm={data.alarm}
            />
            <ActivityLogTable logs={logs} />
          </div>

          <ControlSidebar
            threshold={draftThreshold}
            alarm={data.alarm}
            controlsDisabled={controlsDisabled}
            busyAlarm={busyAlarm}
            onStartDragging={startDragging}
            onSliderChange={handleSliderChange}
            onSliderCommit={handleSliderCommit}
            onNudgeThreshold={nudgeThreshold}
            onToggleAlarm={handleToggleAlarm}
          />
        </div>
      </main>
    </div>
  );
}

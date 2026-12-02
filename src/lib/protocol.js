export const ADC_MIN = 0;
export const ADC_MAX = 4095;
export const DEFAULT_THRESHOLD = 1500;

export const TOPICS = {
  sensorValue: "sapi/sensor/value",
  threshold: "sapi/sensor/threshold",
  alarmState: "sapi/alarm/state",
  alarmSet: "sapi/alarm/set",
};

export function parseAdcValue(raw) {
  if (raw === null || raw === undefined || raw === "") return null;
  const num = Number(typeof raw === "string" ? raw.trim() : raw);
  if (!Number.isFinite(num) || num < ADC_MIN || num > ADC_MAX) return null;
  return Math.round(num);
}

export function parseAlarmState(raw) {
  if (typeof raw === "boolean") return raw;
  if (typeof raw === "number") return raw === 1 ? true : raw === 0 ? false : null;
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().toUpperCase();
  if (normalized === "ON" || normalized === "1" || normalized === "TRUE") return true;
  if (normalized === "OFF" || normalized === "0" || normalized === "FALSE") return false;
  return null;
}

export function validateControlPayload(body) {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Payload tidak valid." };
  }

  if (body.type === "threshold") {
    const value = parseAdcValue(body.value);
    if (value === null) {
      return { ok: false, error: `Threshold harus angka ${ADC_MIN}–${ADC_MAX}.` };
    }
    return { ok: true, type: "threshold", value };
  }

  if (body.type === "alarm") {
    const value = parseAlarmState(body.value);
    if (value === null) {
      return { ok: false, error: "Nilai alarm harus ON/OFF atau boolean." };
    }
    return { ok: true, type: "alarm", value };
  }

  return { ok: false, error: "Tipe kontrol tidak dikenal." };
}

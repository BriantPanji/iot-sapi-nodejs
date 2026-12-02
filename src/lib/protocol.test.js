import { describe, expect, test } from "bun:test";
import {
  parseAdcValue,
  parseAlarmState,
  validateControlPayload,
} from "./protocol";

describe("SAPI protocol validation", () => {
  test("parses valid ADC values 0-4095 and rejects out-of-range", () => {
    expect(parseAdcValue("0")).toBe(0);
    expect(parseAdcValue("2048.4")).toBe(2048);
    expect(parseAdcValue(4095)).toBe(4095);
    expect(parseAdcValue(-1)).toBeNull();
    expect(parseAdcValue(4096)).toBeNull();
    expect(parseAdcValue("abc")).toBeNull();
    expect(parseAdcValue("")).toBeNull();
  });

  test("parses alarm states from strings, numbers, and booleans", () => {
    expect(parseAlarmState("ON")).toBe(true);
    expect(parseAlarmState("off")).toBe(false);
    expect(parseAlarmState("1")).toBe(true);
    expect(parseAlarmState(0)).toBe(false);
    expect(parseAlarmState(true)).toBe(true);
    expect(parseAlarmState("maybe")).toBeNull();
  });

  test("validates control API payloads", () => {
    expect(validateControlPayload({ type: "threshold", value: 1200 })).toEqual({
      ok: true,
      type: "threshold",
      value: 1200,
    });
    expect(validateControlPayload({ type: "threshold", value: 9999 }).ok).toBe(false);
    expect(validateControlPayload({ type: "alarm", value: "ON" })).toEqual({
      ok: true,
      type: "alarm",
      value: true,
    });
    expect(validateControlPayload({ type: "unknown", value: 1 }).ok).toBe(false);
  });
});

import { ADC_MAX } from "@/lib/protocol";

// Sensor fisik active-low (4095=aman, 0=api); dibalik agar UI intuitif (0=aman, 4095=api).
export function invertAdc(value) {
  return ADC_MAX - value;
}

export function formatTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

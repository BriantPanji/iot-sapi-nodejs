import { NextResponse } from "next/server";
import { getMqttStore } from "@/lib/mqtt";
import { validateControlPayload } from "@/lib/protocol";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body harus JSON valid." }, { status: 400 });
  }

  const parsed = validateControlPayload(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const store = getMqttStore();

  try {
    const state =
      parsed.type === "threshold"
        ? await store.setThreshold(parsed.value)
        : await store.setAlarm(parsed.value);
    return NextResponse.json({ ok: true, state });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Gagal mengirim perintah ke MQTT." },
      { status: 503 }
    );
  }
}

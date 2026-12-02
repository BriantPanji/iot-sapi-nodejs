import { EventEmitter } from "node:events";
import mqtt from "mqtt";
import {
  DEFAULT_THRESHOLD,
  TOPICS,
  parseAdcValue,
  parseAlarmState,
} from "./protocol";

// shortcut: in-memory state lives in a single Node process; upgrade to PostgreSQL/Redis if Railway runs multiple replicas or needs history.
function createStore() {
  const emitter = new EventEmitter();
  emitter.setMaxListeners(0);

  const state = {
    value: null,
    threshold: DEFAULT_THRESHOLD,
    alarm: false,
    mqttConnected: false,
    mqttConfigured: Boolean(process.env.MQTT_URL),
    updatedAt: null,
  };

  let client = null;

  const snapshot = () => ({ ...state });
  const emitUpdate = () => emitter.emit("update", snapshot());

  if (process.env.MQTT_URL) {
    client = mqtt.connect(process.env.MQTT_URL, {
      username: process.env.MQTT_USERNAME || undefined,
      password: process.env.MQTT_PASSWORD || undefined,
      reconnectPeriod: 3000,
      connectTimeout: 10000,
    });

    client.on("connect", () => {
      state.mqttConnected = true;
      client.subscribe([TOPICS.sensorValue, TOPICS.threshold, TOPICS.alarmState]);
      emitUpdate();
    });

    client.on("close", () => {
      if (state.mqttConnected) {
        state.mqttConnected = false;
        emitUpdate();
      }
    });

    client.on("error", () => {
      // Keep process alive; connection state is surfaced via mqttConnected.
    });

    client.on("message", (topic, payload) => {
      const text = payload.toString("utf8");
      let changed = false;

      if (topic === TOPICS.sensorValue) {
        const parsed = parseAdcValue(text);
        if (parsed !== null) {
          state.value = parsed;
          changed = true;
        }
      } else if (topic === TOPICS.threshold) {
        const parsed = parseAdcValue(text);
        if (parsed !== null) {
          state.threshold = parsed;
          changed = true;
        }
      } else if (topic === TOPICS.alarmState) {
        const parsed = parseAlarmState(text);
        if (parsed !== null) {
          state.alarm = parsed;
          changed = true;
        }
      }

      if (changed) {
        state.updatedAt = new Date().toISOString();
        emitUpdate();
      }
    });
  }

  function publish(topic, message, options) {
    return new Promise((resolve, reject) => {
      if (!client || !state.mqttConnected) {
        reject(new Error("MQTT broker belum terhubung."));
        return;
      }
      client.publish(topic, message, options, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async function setThreshold(value) {
    await publish(TOPICS.threshold, String(value), { qos: 1, retain: true });
    state.threshold = value;
    state.updatedAt = new Date().toISOString();
    emitUpdate();
    return snapshot();
  }

  async function setAlarm(on) {
    await publish(TOPICS.alarmSet, on ? "ON" : "OFF", { qos: 1, retain: false });
    // shortcut: optimistic alarm state until ESP32 publishes authoritative sapi/alarm/state.
    state.alarm = on;
    state.updatedAt = new Date().toISOString();
    emitUpdate();
    return snapshot();
  }

  function subscribe(listener) {
    emitter.on("update", listener);
    return () => emitter.off("update", listener);
  }

  return { snapshot, subscribe, setThreshold, setAlarm };
}

export function getMqttStore() {
  if (!globalThis.__sapiMqttStore) {
    globalThis.__sapiMqttStore = createStore();
  }
  return globalThis.__sapiMqttStore;
}

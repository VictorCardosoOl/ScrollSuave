import { describe, it, expect } from "vitest";
import { createDefaultSettings, createWebTauriBackend } from "./webTauriShim";
import { WasmEngine } from "./engineWasm";
import type { AppSettings, ScrollProfile } from "./tauri";

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

describe("createWebTauriBackend", () => {
  it("loads defaults and persists saved settings to storage", async () => {
    const storage = createMemoryStorage();
    const backend = createWebTauriBackend(storage);

    const initial = (await backend.invoke("get_settings")) as AppSettings;
    expect(initial.enabled).toBe(true);
    expect(initial.step_size_px).toBe(100);

    await backend.invoke("save_settings", {
      settings: { ...initial, step_size_px: 160, theme: "Dark" },
    });

    const reloaded = createWebTauriBackend(storage);
    const persisted = (await reloaded.invoke("get_settings")) as AppSettings;
    expect(persisted.step_size_px).toBe(160);
    expect(persisted.theme).toBe("Dark");
  });

  it("supports creating, updating, and deleting scroll profiles", async () => {
    const backend = createWebTauriBackend(createMemoryStorage());
    const created = (await backend.invoke("create_profile", { name: "Reading" })) as ScrollProfile;
    expect(created.name).toBe("Reading");

    await backend.invoke("update_profile", { profile: { ...created, step_size_px: 80 } });
    let settings = (await backend.invoke("get_settings")) as AppSettings;
    expect(settings.profiles).toHaveLength(1);
    expect(settings.profiles[0].step_size_px).toBe(80);

    await backend.invoke("delete_profile", { profileId: created.id });
    settings = (await backend.invoke("get_settings")) as AppSettings;
    expect(settings.profiles).toHaveLength(0);
  });

  it("emits enabled-changed events to registered listeners", async () => {
    const backend = createWebTauriBackend(createMemoryStorage());
    const received: unknown[] = [];
    const cbId = backend.transformCallback((event) => {
      received.push(event);
    });
    const eventId = (await backend.invoke("plugin:event|listen", {
      event: "enabled-changed",
      handler: cbId,
    })) as number;

    await backend.invoke("set_enabled", { enabled: false });
    expect(received).toHaveLength(1);
    expect((received[0] as { payload: boolean }).payload).toBe(false);

    await backend.invoke("plugin:event|unlisten", { event: "enabled-changed", eventId });
    await backend.invoke("set_enabled", { enabled: true });
    expect(received).toHaveLength(1);
  });
});

describe("WasmEngine JS fallback", () => {
  it("smoothly interpolates wheel input across animation frames", () => {
    const engine = new WasmEngine(JSON.stringify(createDefaultSettings()));
    engine.on_wheel(-120, 100);
    expect(engine.has_pending_work()).toBe(true);

    let total = 0;
    for (let i = 0; i < 40; i++) {
      const out = engine.step(16);
      total += out[0];
    }
    expect(total).toBe(-120);
    expect(engine.has_pending_work()).toBe(false);
    engine.free();
  });

  it("reverses scroll direction when reverse_wheel_direction is enabled", () => {
    const settings = { ...createDefaultSettings(), reverse_wheel_direction: true, animation_time_enabled: false };
    const engine = new WasmEngine(JSON.stringify(settings));
    engine.on_wheel(-120, 100);
    const out = engine.step(16);
    expect(out[0]).toBe(120);
    engine.free();
  });
});

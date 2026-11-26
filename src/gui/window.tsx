import { createEffect, on, onCleanup } from "solid-js"
import {
  Command,
  createKeyed,
  SettingsPage,
  type Plugin,
} from "@opencode/plugin/gui"
import type { definition } from "./definition"
import { Sound } from "./contract"
import { canPlayEvent, installAudioHook, playSound, setSound } from "./audio"
import { SettingsView, type SoundInput } from "./settings"
import { PRESETS } from "./preset-sounds"
import {
  CUSTOM,
  DEFAULT_EVENT_SOUNDS,
  EVENT_FOR_TYPE,
  EVENT_KEYS,
  INHERIT,
  type EventKey,
} from "./events"

type AnyEvent = { data: unknown }

export const setup: Plugin.Setup<typeof definition> = (ctx) => {
  const soundClient = ctx.main(Sound)
  const prefs = ctx.stores.prefs

  // Redirect the app's notification audio to the configured file.
  installAudioHook()

  // Store writes are applied asynchronously. Callers pass the values they just
  // changed so we never read a stale preset/path back from the store.
  const input = (override?: Partial<SoundInput>): SoundInput => ({
    preset: override?.preset ?? prefs.value.preset ?? "tutturuu.mp3",
    path: override?.path ?? prefs.value.path,
    enabled: override?.enabled ?? prefs.value.enabled,
  })

  // Presets are embedded in the bundle, so they work even before the
  // desktop main process reloads. Only custom paths go through the Ipc.
  const loadCurrent = async (override?: Partial<SoundInput>) => {
    const { preset, path: filePath } = input(override)
    if (preset !== "") {
      const found =
        PRESETS.find((item) => item.id === preset) ??
        PRESETS.find((item) => item.label.toLowerCase() === preset.toLowerCase())
      if (found) return { url: found.url, name: found.label }
    }
    return soundClient.load(filePath)
  }

  const loadFor = async (event: EventKey) => {
    const configured = prefs.value.events?.[event] ?? DEFAULT_EVENT_SOUNDS[event]

    if (configured.preset === INHERIT) return loadCurrent()
    if (configured.preset === CUSTOM) {
      if (configured.path.trim()) return soundClient.load(configured.path)
      return loadCurrent()
    }

    const found =
      PRESETS.find((item) => item.id === configured.preset) ??
      PRESETS.find((item) => item.label.toLowerCase() === configured.preset.toLowerCase())
    if (found) return { url: found.url, name: found.label }
    return loadCurrent()
  }

  const refresh = async (override?: Partial<SoundInput>) => {
    if (!input(override).enabled) {
      setSound(undefined, false)
      prefs.update((draft) => {
        draft.error = ""
      })
      return
    }

    try {
      const loaded = await loadCurrent(override)
      setSound(loaded, true)
      prefs.update((draft) => {
        draft.error = ""
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      setSound(undefined, false)
      prefs.update((draft) => {
        draft.error = message
      })
    }
  }

  const test = async (override?: Partial<SoundInput>) => {
    if (!input(override).enabled) {
      prefs.update((draft) => {
        draft.enabled = true
      })
    }

    try {
      const loaded = await loadCurrent({ enabled: true, ...override })
      setSound(loaded, true)
      playSound()
      prefs.update((draft) => {
        draft.error = ""
      })
      ctx.toast.show({
        variant: "success",
        title: ctx.t("toast.test.ok"),
        description: loaded.name,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      prefs.update((draft) => {
        draft.error = message
      })
      ctx.toast.show({
        variant: "error",
        title: ctx.t("toast.test.fail"),
        description: message,
      })
    }
  }

  void refresh()

  // Store.global writes reach other windows over IPC. Reload the sound there too,
  // otherwise a window can keep playing the previous preset.
  createEffect(
    on(
      () => ({
        preset: prefs.value.preset ?? "tutturuu.mp3",
        path: prefs.value.path,
        enabled: prefs.value.enabled,
      }),
      () => void refresh(),
      { defer: true },
    ),
  )

  // Fallback for notification sounds not played through an <audio> element.
  // The claim keeps one sound per event when several windows are open.
  createKeyed(
    () => ctx.servers.get("sidecar")?.data,
    (data) => {
      const handle = (type: string) => (event: AnyEvent) => {
        const payload = event.data as { id?: string; sessionID?: string }
        const key = `${type}:${payload.id ?? payload.sessionID ?? ""}`
        if (!canPlayEvent()) return

        void soundClient.claim(key).then(async (claimed) => {
          if (!claimed || !canPlayEvent()) return

          const eventKey = EVENT_FOR_TYPE[type]
          if (!eventKey) {
            playSound()
            return
          }

          try {
            setSound(await loadFor(eventKey), true)
          } catch {
            // Keep the previously loaded sound if the event sound cannot be read.
          }
          playSound()
        })
      }

      const stops = [
        data.on("session.execution.succeeded", handle("session.execution.succeeded")),
        data.on("session.execution.failed", handle("session.execution.failed")),
        data.on("permission.asked", handle("permission.asked")),
      ]

      onCleanup(() => {
        for (const stop of stops) stop()
      })
    },
  )

  ctx.add(
    Command,
    (): Command => ({
      id: "test",
      title: ctx.t("command.test"),
      group: ctx.t("title"),
      run: () => void test(),
    }),
  )

  ctx.add(SettingsPage, {
    id: ctx.id,
    icon: "extensions",
    get title() {
      return ctx.t("title")
    },
    get entries() {
      return [
        { id: "enabled", title: ctx.t("settings.enabled") },
        { id: "default", title: ctx.t("settings.default") },
        ...EVENT_KEYS.map((key) => ({
          id: `event-${key}`,
          title: ctx.t(`settings.event.${key}`),
        })),
      ]
    },
    render: (input) => (
      <SettingsView highlight={input.target} refresh={refresh} test={test} />
    ),
  })
}

import { createSignal, For } from "solid-js"
import { usePlugin } from "@opencode/plugin/gui"
import type { definition } from "./definition"
import { PRESETS } from "./preset-sounds"
import { BANNER_URL } from "./branding"
import {
  CUSTOM,
  DEFAULT_EVENT_SOUNDS,
  EVENT_KEYS,
  INHERIT,
  type EventKey,
  type EventSound,
} from "./events"

type SoundKey = "default" | EventKey

const SOUND_KEYS: SoundKey[] = ["default", ...EVENT_KEYS]

export interface SoundInput {
  preset: string
  path: string
  enabled: boolean
}

export interface SettingsProps {
  readonly refresh: (next?: Partial<SoundInput>) => Promise<void>
  readonly test: (next?: Partial<SoundInput>) => Promise<void>
  readonly highlight?: string
}

export function SettingsView(props: SettingsProps) {
  const ctx = usePlugin<typeof definition>()
  const ui = ctx.ui
  const prefs = ctx.stores.prefs
  const generalPreset = prefs.value.preset ?? "tutturuu.mp3"

  const [sounds, setSounds] = createSignal<Record<SoundKey, EventSound>>({
    default: { preset: generalPreset, path: prefs.value.path },
    complete: { ...(prefs.value.events?.complete ?? DEFAULT_EVENT_SOUNDS.complete) },
    error: { ...(prefs.value.events?.error ?? DEFAULT_EVENT_SOUNDS.error) },
    permission: { ...(prefs.value.events?.permission ?? DEFAULT_EVENT_SOUNDS.permission) },
  })

  const setEntry = (key: SoundKey, patch: Partial<EventSound>) => {
    const next = { ...sounds()[key], ...patch }
    setSounds((current) => ({ ...current, [key]: next }))

    if (key === "default") {
      prefs.update((draft) => {
        draft.preset = next.preset
        draft.path = next.path
      })
      void props.refresh({ preset: next.preset, path: next.path })
      return
    }

    prefs.update((draft) => {
      draft.events = {
        complete: { ...(draft.events?.complete ?? DEFAULT_EVENT_SOUNDS.complete) },
        error: { ...(draft.events?.error ?? DEFAULT_EVENT_SOUNDS.error) },
        permission: { ...(draft.events?.permission ?? DEFAULT_EVENT_SOUNDS.permission) },
        [key]: { ...next },
      }
    })
  }

  const resolve = (entry: EventSound): EventSound =>
    entry.preset === INHERIT ? sounds().default : entry

  const testEntry = (key: SoundKey) => {
    void props.test(resolve(sounds()[key]))
  }

  const choose = async (key: SoundKey) => {
    const picked = (await ctx.desktop?.pick({
      title: ctx.t("settings.pick"),
      extensions: ["mp3", "wav", "ogg", "m4a", "aac", "flac"],
    })) ?? []

    const file = picked[0]
    if (!file) return

    setEntry(key, { preset: CUSTOM, path: file })
    if (key === "default") {
      await props.refresh({ preset: CUSTOM, path: file })
    }
  }

  const SoundPicker = (pickerProps: { key: SoundKey; title: string }) => {
    const entry = () => sounds()[pickerProps.key]
    const options = () => [
      ...(pickerProps.key === "default"
        ? []
        : [{ value: INHERIT, label: ctx.t("settings.inherit") }]),
      { value: CUSTOM, label: ctx.t("settings.custom") },
      ...PRESETS.map((item) => ({ value: item.id, label: item.label })),
    ]

    return (
      <>
        <ui.SettingsRow id={pickerProps.key} title={pickerProps.title}>
          <div style={{ display: "flex", "align-items": "center", gap: "8px" }}>
            <ui.Select
              label={pickerProps.title}
              options={options()}
              value={entry().preset}
              onChange={(value) => setEntry(pickerProps.key, { preset: value })}
            />
            <ui.Button
              size="small"
              icon="extensions"
              onClick={() => testEntry(pickerProps.key)}
            >
              {ctx.t("settings.test")}
            </ui.Button>
          </div>
        </ui.SettingsRow>

        {entry().preset === CUSTOM ? (
          <ui.SettingsRow
            id={`${pickerProps.key}-path`}
            title={ctx.t("settings.path")}
          >
            <div style={{ display: "flex", "align-items": "center", gap: "8px" }}>
              <ui.TextInput
                label={ctx.t("settings.path")}
                placeholder={ctx.t("settings.path.placeholder")}
                value={entry().path}
                onInput={(value) => setEntry(pickerProps.key, { path: value })}
              />
              <ui.Button
                size="small"
                onClick={() => void choose(pickerProps.key)}
              >
                {ctx.t("settings.pick")}
              </ui.Button>
            </div>
          </ui.SettingsRow>
        ) : null}
      </>
    )
  }

  return (
    <>
      <div
        style={{
          "background-image": `linear-gradient(90deg, rgba(8, 8, 14, 0.62), rgba(8, 8, 14, 0.08)), url("${BANNER_URL}")`,
          "background-size": "cover, cover",
          "background-position": "center, center",
          "border-radius": "6px",
          padding: "22px 24px",
          display: "flex",
          "flex-direction": "column",
          "justify-content": "flex-end",
          "min-height": "140px",
          "margin-bottom": "16px",
          color: "inherit",
        }}
      >
        <div
          style={{
            "font-size": "26px",
            "font-weight": 700,
            "letter-spacing": "0.04em",
            "text-transform": "uppercase",
            "line-height": 1,
            color: "#f5f5f7",
          }}
        >
          {ctx.t("title")}
        </div>
        <div
          style={{
            "margin-top": "10px",
            "font-size": "12px",
            opacity: 0.85,
            "max-width": "72%",
            color: "#f5f5f7",
          }}
        >
          {`${ctx.t("settings.description")} ${ctx.t("author")}`}
        </div>
      </div>

      <ui.SettingsSection title={ctx.t("settings.section")}>
        <ui.SettingsRow
          id="enabled"
          title={ctx.t("settings.enabled")}
          description={ctx.t("settings.enabled.description")}
        >
          <ui.Switch
            label={ctx.t("settings.enabled")}
            checked={prefs.value.enabled}
            onChange={(enabled) => {
              prefs.update((draft) => {
                draft.enabled = enabled
              })
              void props.refresh({ enabled })
            }}
          />
        </ui.SettingsRow>

        <For each={SOUND_KEYS}>
          {(key) => (
            <SoundPicker
              key={key}
              title={
                key === "default"
                  ? ctx.t("settings.default")
                  : ctx.t(`settings.event.${key}`)
              }
            />
          )}
        </For>

        {prefs.value.error ? (
          <ui.SettingsRow id="error" title={ctx.t("settings.error")}>
            <span>{prefs.value.error}</span>
          </ui.SettingsRow>
        ) : null}
      </ui.SettingsSection>
    </>
  )
}

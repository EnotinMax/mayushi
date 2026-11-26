import { Schema } from "effect"
import { Plugin, Store } from "@opencode/plugin/gui"
import { DEFAULT_EVENT_SOUNDS } from "./events"
import { en } from "./i18n/en"
import { ru } from "./i18n/ru"

export const definition = Plugin.define({
  stores: {
    prefs: Store.global(
      Schema.Struct({
        preset: Schema.optional(Schema.String),
        path: Schema.String,
        enabled: Schema.Boolean,
        error: Schema.String,
        events: Schema.optional(
          Schema.Struct({
            complete: Schema.Struct({ preset: Schema.String, path: Schema.String }),
            error: Schema.Struct({ preset: Schema.String, path: Schema.String }),
            permission: Schema.Struct({ preset: Schema.String, path: Schema.String }),
          }),
        ),
      }),
      {
        preset: "tutturuu.mp3",
        path: "",
        enabled: true,
        error: "",
        events: DEFAULT_EVENT_SOUNDS,
      },
    ),
  },
  // The app picks the active locale from OpenCode's interface language.
  // English is the base; Russian is used only when the interface is Russian.
  i18n: { en, ru },
})

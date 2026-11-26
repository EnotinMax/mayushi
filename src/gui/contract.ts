import { Schema } from "effect"
import { Ipc } from "@opencode/plugin/gui"

// Tokens shared between a desktop window and the Electron main process.
// Ids must be the plugin id or start with "<id>.".
export const Sound = Ipc.define({
  id: "mayushi.sound",
  methods: {
    // Read a file from disk and return it as a playable data URL.
    // Presets are resolved in the window and never go through this method.
    load: {
      input: Schema.String,
      output: Schema.Struct({
        url: Schema.String,
        name: Schema.String,
      }),
    },
    // Let only one window play the sound for a given notification event.
    claim: {
      input: Schema.String,
      output: Schema.Boolean,
    },
  },
})

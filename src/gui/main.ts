import { readFile } from "node:fs/promises"
import path from "node:path"
import type { Plugin } from "@opencode/plugin/gui"
import { PRESETS } from "./preset-sounds"
import { Sound } from "./contract"

const MIME: Record<string, string> = {
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".oga": "audio/ogg",
  ".m4a": "audio/mp4",
  ".mp4": "audio/mp4",
  ".aac": "audio/aac",
  ".flac": "audio/flac",
  ".webm": "audio/webm",
}

export const main: Plugin.MainSetup = (ctx) => {
  const claims = new Map<string, number>()

  ctx.provide(Sound, {
    load: async (input) => {
      const file = input.trim()
      if (!file) {
        const first = PRESETS[0]!
        return { url: first.url, name: first.label }
      }

      const bytes = await readFile(file)
      const mime = MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream"

      ctx.log.write("debug", "mayushi loaded sound", { file, bytes: bytes.length })

      return {
        url: `data:${mime};base64,${bytes.toString("base64")}`,
        name: path.basename(file),
      }
    },
    claim: (id) => {
      const now = Date.now()

      for (const [key, at] of claims) {
        if (now - at > 10_000) claims.delete(key)
      }

      if (claims.has(id)) return false
      claims.set(id, now)
      return true
    },
  })

  ctx.log.write("info", "mayushi main started", { version: ctx.app.version })
}

export const EVENT_KEYS = ["complete", "error", "permission"] as const

export type EventKey = (typeof EVENT_KEYS)[number]

export interface EventSound {
  preset: string
  path: string
}

export type EventSounds = Record<EventKey, EventSound>

// "default" means: use the sound selected in the general section.
// "" means: use the custom file from the event's path field.
export const INHERIT = "default"
export const CUSTOM = ""

export const DEFAULT_EVENT_SOUNDS: EventSounds = {
  complete: { preset: INHERIT, path: "" },
  error: { preset: INHERIT, path: "" },
  permission: { preset: INHERIT, path: "" },
}

export const EVENT_FOR_TYPE: Record<string, EventKey> = {
  "session.execution.succeeded": "complete",
  "session.execution.failed": "error",
  "permission.asked": "permission",
}

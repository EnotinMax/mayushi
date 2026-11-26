export interface LoadedSound {
  url: string
  name: string
}

interface Shared {
  sound: LoadedSound | undefined
  enabled: boolean
  installed: boolean
  originalPlay: typeof HTMLMediaElement.prototype.play | undefined
  lastOwnPlay: number
  lastRedirect: number
}

const KEY = "__mayushi_audio_v1__"
const WINDOW_MS = 1200

// The plugin module is re-evaluated on every GUI reload, but the patched
// prototype survives. Keep the hook and its state on the window so a reload
// cannot stack a second patch that still points at the old sound.
const global = globalThis as unknown as Record<string, Shared | undefined>
const shared: Shared = (global[KEY] ??= {
  sound: undefined,
  enabled: true,
  installed: false,
  originalPlay: undefined,
  lastOwnPlay: 0,
  lastRedirect: 0,
})

// Called only from the window setup, never from the Electron main process.
export function installAudioHook() {
  if (shared.installed || typeof HTMLMediaElement === "undefined") return
  shared.installed = true
  shared.originalPlay = HTMLMediaElement.prototype.play

  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement, ...args: []): Promise<void> {
    const play = shared.originalPlay!

    if (shared.sound && shared.enabled) {
      const now = Date.now()

      // A custom sound was already played for this notification.
      if (now - shared.lastOwnPlay < WINDOW_MS || now - shared.lastRedirect < WINDOW_MS) {
        return Promise.resolve()
      }

      shared.lastRedirect = now
      this.src = shared.sound.url
      this.loop = false
    }

    return play.apply(this, args)
  }
}

export function setSound(next: LoadedSound | undefined, useCustom: boolean) {
  shared.sound = next
  shared.enabled = useCustom
}

// Play the configured sound ourselves. Bypasses the hook to avoid recursion.
export function playSound() {
  if (!shared.sound || !shared.enabled || !shared.originalPlay) return

  const audio = new Audio(shared.sound.url)
  shared.lastOwnPlay = Date.now()
  void shared.originalPlay.call(audio).catch(() => {})
}

export function canPlayEvent() {
  if (!shared.sound || !shared.enabled) return false
  const now = Date.now()
  return now - shared.lastRedirect >= WINDOW_MS && now - shared.lastOwnPlay >= WINDOW_MS
}

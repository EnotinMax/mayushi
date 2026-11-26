import { Plugin } from "@opencode/plugin"

// The server part exists to pin the plugin id that the GUI part uses.
// Mayushi needs no server-side tools, hooks or RPC.
export default Plugin.define({
  id: "mayushi",
  setup() {},
})

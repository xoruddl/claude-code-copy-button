export type Copied = string | null

declare module 'claude-code' {
  interface PluginState {
    'copy-button': { copied: Copied }
  }
}

/** The row copied last and when, or null once its "Copied" label has reset. */
export type Copied = { id: string; at: number } | null

declare module 'claude-code' {
  interface PluginState {
    'copy-button': { copied: Copied }
  }
}

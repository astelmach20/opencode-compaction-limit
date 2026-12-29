// Auto-compacts every model at the same token count.
//
// Set it in opencode.json:
//   { "package": "github:astelmach20/opencode-compaction-limit#main", "options": { "tokens": 300000 } }
//
// OpenCode compacts once a conversation fills (100% - buffer) of a model's
// window, and has no absolute "compact at N tokens" setting. This caps each
// model's input window so that point lands on `tokens`. Models that already
// compact earlier are left alone. New models are covered automatically.
//
// A `limit.input` written in opencode.json overrides this plugin.
//
// Relies on OpenCode's default buffer (15%, at least 16k tokens): leave `compaction.buffer` unset.
const DEFAULT_TOKENS = 300_000
const BUFFER = 0.15
const MIN_BUFFER = 16_000

export default {
  id: "compaction-limit",
  async setup(ctx: any) {
    const tokens = ctx.options?.tokens ?? DEFAULT_TOKENS
    if (!Number.isInteger(tokens) || tokens <= 0)
      throw new Error(`compaction-limit: "tokens" must be a positive integer, got ${JSON.stringify(tokens)}`)
    const cap = Math.max(Math.ceil(tokens / (1 - BUFFER)), tokens + MIN_BUFFER)

    await ctx.model.transform((editor: any) => {
      for (const { providerID, id } of editor.list()) {
        editor.update(providerID, id, (model: any) => {
          const sizes = [model.limit?.input, model.limit?.context].filter((n) => n > 0)
          // No listed size means OpenCode would never auto-compact, so default it too.
          if (!sizes.length || Math.min(...sizes) > cap) model.limit = { ...model.limit, input: cap }
        })
      }
    })
  },
}

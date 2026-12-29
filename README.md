# opencode-compaction-limit

An [OpenCode](https://opencode.ai) V2 plugin that auto-compacts every model at the same token count.

OpenCode's `compaction.buffer` sets how much of a model's window to keep *free*, so the point where compaction starts changes with the window size. A token buffer larger than a model's window is ignored. This plugin lets you set one number instead, and new models pick it up automatically.

## Install

Add it to `~/.config/opencode/opencode.json`:

```jsonc
{
  "plugins": [
    {
      "package": "github:astelmach20/opencode-compaction-limit#main",
      "options": { "tokens": 300000 }
    }
  ]
}
```

`tokens` is where compaction starts. It defaults to `300000`.

Leave `compaction.buffer` unset. The plugin's math relies on OpenCode's default buffer (15%, at least 16k tokens).

## How it works

OpenCode compacts when a conversation fills about 85% of a model's input window. The plugin caps each model's `limit.input` so that 85% lands on `tokens`.

| Model window | With `tokens: 300000` |
| ---: | --- |
| 1M | compacts at ~300k |
| 432k | compacts at ~300k |
| 200k | unchanged, compacts at ~170k |

## Limitations

- A model whose window is too small to reach `tokens` compacts earlier, as usual.
- A `limit.input` set for a model in `opencode.json` overrides the plugin for that model.
- The cap changes the input limit OpenCode shows for a model. It doesn't change the model itself.
- If OpenCode changes its default buffer, the compaction point will shift until the plugin is updated.

Tested with OpenCode 2.6.7.

## Development

```sh
npm test
```

Needs a Node version that runs TypeScript directly (22.18 or later).

## License

MIT

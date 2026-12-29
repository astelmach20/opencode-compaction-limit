import assert from "node:assert/strict"
import { test } from "node:test"
import plugin from "./index.ts"

async function run(limit: any, options: any = {}) {
  const model = { providerID: "p", id: "m", limit }
  await plugin.setup({
    options,
    model: {
      transform: async (edit: any) =>
        edit({ list: () => [model], update: (_p: string, _m: string, fn: any) => fn(model) }),
    },
  })
  return model.limit
}

test("caps large windows so 85% lands on 300k by default", async () => {
  assert.deepEqual(await run({ context: 1_000_000, output: 8 }), { context: 1_000_000, output: 8, input: 352_942 })
  assert.equal((await run({ context: 1_000_000, input: 900_000 })).input, 352_942)
})

test("leaves models that already compact earlier alone", async () => {
  assert.deepEqual(await run({ context: 200_000, output: 8 }), { context: 200_000, output: 8 })
  assert.deepEqual(await run({ context: 1_000_000, input: 200_000 }), { context: 1_000_000, input: 200_000 })
})

test("defaults models with no listed size", async () => {
  assert.equal((await run(undefined)).input, 352_942)
  assert.equal((await run({ context: 0, output: 0 })).input, 352_942)
})

test("uses the tokens option, with at least a 16k buffer", async () => {
  assert.equal((await run({ context: 1_000_000 }, { tokens: 200_000 })).input, 235_295)
  assert.equal((await run({ context: 1_000_000 }, { tokens: 50_000 })).input, 66_000)
})

test("rejects invalid tokens", async () => {
  for (const tokens of [0, -1, 1.5, "300k"]) await assert.rejects(run({}, { tokens }), /positive integer/)
})

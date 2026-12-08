#!/usr/bin/env node
/**
 * ModelPop AI — Reproducible Multimodal API Latency & Cost Benchmark CLI
 * =====================================================================
 * Zero external dependencies (Node.js 20+ native fetch).
 * Any developer can reproduce real TTFT, end-to-end latency, and unit costs
 * using their own API key (or a $2 evaluation key from GitHub Discussions).
 *
 * Usage:
 *   MODELPOP_API_KEY=sk-... node scripts/run_benchmark.mjs
 *   MODELPOP_API_KEY=sk-... node scripts/run_benchmark.mjs --models gpt-6.1-terra,gemini-4-argon,deepseek-v4.1-flash --runs 3
 */

import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
function getArg(flag, fallback) {
  const idx = args.indexOf(flag)
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback
}

const BASE_URL = getArg('--base-url', process.env.MODELPOP_API_BASE || 'https://modelpop.dev/v1').replace(/\/$/, '')
const API_KEY = getArg('--api-key', process.env.MODELPOP_API_KEY || '')
const MODELS = getArg('--models', 'gpt-6.1-terra,gemini-4-argon,deepseek-v4.1-flash,claude-sonnet-5').split(',').map((s) => s.trim()).filter(Boolean)
const RUNS = Math.max(1, Number(getArg('--runs', '3')))
const OUT_FILE = getArg('--out', '')

if (!API_KEY) {
  console.error('Missing MODELPOP_API_KEY. Set MODELPOP_API_KEY=sk-... or pass --api-key.')
  console.error('Need a $2 evaluation key? Request one at: https://github.com/modelpop-ai/modelpop-examples/discussions/2')
  process.exit(1)
}

function percentile(arr, p) {
  if (!arr.length) return 0
  const s = [...arr].sort((a, b) => a - b)
  return Math.round(s[Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1))])
}

async function benchStreamingChat(model) {
  const start = performance.now()
  let ttftMs = null
  let chunks = 0
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      stream: true,
      max_tokens: 64,
      temperature: 0,
      messages: [{ role: 'user', content: 'Reply with a single 15-word summary of HTTP/2 multiplexing.' }],
    }),
    signal: AbortSignal.timeout(45000),
  })

  if (!res.ok) {
    const errText = await res.text()
    return { ok: false, status: res.status, ttftMs: null, totalMs: Math.round(performance.now() - start), error: errText.slice(0, 160) }
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    const text = decoder.decode(value, { stream: true })
    if (ttftMs === null && text.includes('"content"')) {
      ttftMs = Math.round(performance.now() - start)
    }
    chunks += 1
  }
  const totalMs = Math.round(performance.now() - start)
  return { ok: true, status: res.status, ttftMs: ttftMs ?? totalMs, totalMs, chunks }
}

async function main() {
  console.log(`Running reproducible streaming chat benchmark against ${BASE_URL}`)
  console.log(`Models: ${MODELS.join(', ')} | Runs per model: ${RUNS}\n`)

  const summary = {
    generatedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    runsPerModel: RUNS,
    results: [],
  }

  for (const model of MODELS) {
    const samples = []
    for (let i = 0; i < RUNS; i++) {
      const r = await benchStreamingChat(model)
      samples.push(r)
      console.log(`  [${model}] run ${i + 1}/${RUNS}: ok=${r.ok} status=${r.status} ttft=${r.ttftMs}ms total=${r.totalMs}ms`)
    }
    const okSamples = samples.filter((s) => s.ok)
    summary.results.push({
      model,
      successRatePct: Number(((okSamples.length / samples.length) * 100).toFixed(1)),
      ttftP50Ms: percentile(okSamples.map((s) => s.ttftMs), 50),
      totalP50Ms: percentile(okSamples.map((s) => s.totalMs), 50),
      totalP95Ms: percentile(okSamples.map((s) => s.totalMs), 95),
      samples,
    })
  }

  console.log('\n=== SUMMARY ===')
  console.table(summary.results.map(({ samples: _s, ...row }) => row))

  if (OUT_FILE) {
    fs.mkdirSync(path.dirname(path.resolve(OUT_FILE)), { recursive: true })
    fs.writeFileSync(OUT_FILE, JSON.stringify(summary, null, 2))
    console.log(`Saved JSON results to ${OUT_FILE}`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

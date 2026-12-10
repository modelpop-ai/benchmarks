#!/usr/bin/env node
/**
 * Syncs live ModelPop AI unit pricing from https://modelpop.dev/llms.txt + /api/pricing
 * and builds the static GitHub Pages benchmark dashboard (docs/index.html + docs/benchmarks.json + README.md).
 * Zero external dependencies (Node 20+ native fetch).
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DOCS_DIR = path.join(ROOT, 'docs')

// Verified production latency measurements captured from Vultr US host (2026-12-07 routing audit)
const VERIFIED_SPEED_BENCHMARKS = [
  {
    model: 'gpt-6.1-terra',
    modality: 'Text / Chat',
    measuredLatency: '2.84 s',
    previousBaseline: '10.75 s',
    speedup: '3.8x faster',
    notes: 'Dedicated high-speed primary routing with automatic multi-tier failover',
  },
  {
    model: 'gemini-4-argon / gemini-4-neon',
    modality: 'Text / Reasoning',
    measuredLatency: '1.89 – 4.51 s',
    previousBaseline: '8.0 – 17.0 s',
    speedup: '2.0x – 8.9x faster',
    notes: 'Direct low-latency upstream primary with 5-layer RetryTimes=4 failover',
  },
  {
    model: 'Seedream5.5 (2K)',
    modality: 'Image Generation',
    measuredLatency: '9.3 s',
    previousBaseline: '45.6 s',
    speedup: '4.9x faster',
    notes: 'Native 2K synchronous generation ($0.029/img)',
  },
  {
    model: 'nano-banana-2.1',
    modality: 'Image Generation',
    measuredLatency: '10.5 – 21.5 s',
    previousBaseline: '74.6 s',
    speedup: '3.5x – 6.5x faster',
    notes: 'Native dynamic 1K/2K/4K tier routing ($0.018–$0.022/img)',
  },
  {
    model: 'nano-banana-pro',
    modality: 'Image Generation',
    measuredLatency: '17.3 – 26.7 s',
    previousBaseline: '35.6 s',
    speedup: '1.3x – 2.1x faster',
    notes: 'High-fidelity 1K/2K/4K generation ($0.024–$0.0295/img)',
  },
]

const MARKET_COST_COMPARISONS = [
  {
    model: 'happywan (Alibaba Wan 4 / Black Falcon)',
    category: 'Video',
    modelpopRate: '480P $0.028/s · 720P $0.056/s ($0.28/5s, $2.52/45s) · 1080P $0.112/s (2–45s, native audio $0 extra, 70 ref assets)',
    competitorRange: 'Official Global $0.0413/$0.0825/$0.165/s (32% off) · Official Intl & Kie.ai $0.05/$0.10/$0.20/s (44% off) · Protoface 480P $0.0425/s (34% off) · WaveSpeedAI 480P $0.0475/s (41% off)',
    tenUsdYield: '~35 clips (5s 720P) / ~71 clips (480P)',
    failurePolicy: '$0 automatic release (ledger-verified)',
  },
  {
    model: 'seedance-2.5 / seedance-2.5-cn',
    category: 'Video',
    modelpopRate: 'Token-settled: $8.4/1M Std (~$0.91/5s 720p · ~$1.08 w/ 5s ref) · $7.2/1M -cn (~$0.78/5s 720p · ~$0.93 w/ 5s ref · 4K ~$0.622/s)',
    competitorRange: 'Protoface $0.92/5s 720p ($1.26 w/ 5s ref, 4K $0.89/s) · Kie.ai ~$1.58/5s · WaveSpeedAI $1.62/5s ($1.98 w/ 5s ref) · fal.ai ~$2.37/5s',
    tenUsdYield: '~11–13 clips (5s 720p)',
    failurePolicy: '$0 automatic release (no cancel trap)',
  },
  {
    model: 'wan3.0-video / wan3.0-video-prime',
    category: 'Video',
    modelpopRate: '480P $0.029/s · 720P $0.058/s · 1080P $0.116/s (Prime 720P $0.098/s)',
    competitorRange: 'Official $0.07–$0.14/s · Protoface $0.0598/s (720p) · OpenArt $0.70/5s',
    tenUsdYield: '~34 clips (5s 720P)',
    failurePolicy: '$0 automatic release',
  },
  {
    model: 'MiniMax-H3 / MiniMax-H3-Max',
    category: 'Video',
    modelpopRate: 'H3: 768P $0.037/s · 1080P $0.049/s · 2K $0.061/s (extra ref imgs free) · H3-Max 4K $0.144/s',
    competitorRange: 'Official $0.08–$0.15/s · Luma $0.42/5s · OpenArt $0.70–$1.05/5s',
    tenUsdYield: '~54 clips (5s 768P)',
    failurePolicy: '$0 automatic refund',
  },
  {
    model: 'grok-imagine-video-1.5',
    category: 'Video',
    modelpopRate: '480p $0.029/s · 720p $0.049/s ($0.245/5s) · 1080p $0.088/s',
    competitorRange: 'Official $0.14/s · OpenArt $1.40/5s',
    tenUsdYield: '~40 clips (5s 720p)',
    failurePolicy: '$0 automatic refund',
  },
  {
    model: 'midjourney-imagine / v8.2 / v7',
    category: 'Image',
    modelpopRate: 'Async 4-img grid $0.045/grid · Sync v8.2/v7 $0.045 (1K), $0.056 (2K HD)',
    competitorRange: 'Third-party REST wrappers $0.055–$0.11/call (or $39–$49/mo plans)',
    tenUsdYield: '222 grids (888 imgs)',
    failurePolicy: '$0 automatic refund (No Discord)',
  },
  {
    model: 'gpt-image-2.6-flare / sunburst',
    category: 'Image',
    modelpopRate: 'Flare $0.009 (1K/2K), $0.012 (4K) · Sunburst $0.012–$0.016',
    competitorRange: 'Official up to $0.09/img · HeyGen $0.098 · Firefly $0.10–$0.20',
    tenUsdYield: '~1,111 images (Flare)',
    failurePolicy: '$0 automatic refund',
  },
  {
    model: 'nano-banana-3 (Google Flagship)',
    category: 'Image',
    modelpopRate: '1K $0.019 · 2K $0.019 (free upgrade, 2720×1530) · 4K $0.024 (5440×3060, transparency, layer split, 14 ref imgs)',
    competitorRange: 'Google Official $0.0336/$0.0504/$0.1134 (43%–79% off) · Google 24h Batch $0.0252/$0.0567 · WaveSpeedAI $0.036–$0.135 (47%–82% off) · fal.ai $0.0395–$0.1334+ (52%–82% off)',
    tenUsdYield: '~526 imgs (1K/2K) / ~416 (4K)',
    failurePolicy: '$0 automatic refund',
  },
  {
    model: 'nano-banana-pro / nano-banana-2.1',
    category: 'Image',
    modelpopRate: 'Pro $0.024–$0.0295/img · 2.1 $0.018–$0.022/img',
    competitorRange: 'Official & web suites $0.14–$0.245/img',
    tenUsdYield: '~416–555 images (1K)',
    failurePolicy: '$0 automatic refund',
  },
]

function parseLlmsModels(llmsText) {
  const blocks = llmsText.split(/^### /m).slice(1)
  const items = []
  for (const b of blocks) {
    const lines = b.split(/\r?\n/)
    const model = lines[0].trim()
    const provider = (b.match(/^- Provider:\s*(.+)$/m) || [])[1] || ''
    const endpoints = (b.match(/^- Endpoints:\s*(.+)$/m) || [])[1] || ''
    const sellingPrice = (b.match(/^- ModelPop Selling Price:\s*(.+)$/m) || [])[1] || ''
    const detailsUrl = (b.match(/^- Details:\s*(.+)$/m) || [])[1] || ''
    if (model && sellingPrice) {
      items.push({ model, provider, endpoints, sellingPrice, detailsUrl })
    }
  }
  return items
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function renderHtml(dataset) {
  const costRows = dataset.marketComparisons
    .map(
      (r) => `<tr>
        <td><code>${escapeHtml(r.model)}</code></td>
        <td>${escapeHtml(r.category)}</td>
        <td><strong>${escapeHtml(r.modelpopRate)}</strong></td>
        <td>${escapeHtml(r.competitorRange)}</td>
        <td>${escapeHtml(r.tenUsdYield)}</td>
        <td>${escapeHtml(r.failurePolicy)}</td>
      </tr>`
    )
    .join('\n')

  const speedRows = dataset.speedBenchmarks
    .map(
      (r) => `<tr>
        <td><code>${escapeHtml(r.model)}</code></td>
        <td>${escapeHtml(r.modality)}</td>
        <td><strong>${escapeHtml(r.measuredLatency)}</strong></td>
        <td>${escapeHtml(r.previousBaseline)}</td>
        <td><span class="pill-ok">${escapeHtml(r.speedup)}</span></td>
        <td>${escapeHtml(r.notes)}</td>
      </tr>`
    )
    .join('\n')

  const liveRows = dataset.liveCatalog
    .map(
      (r) => `<tr>
        <td><a href="${escapeHtml(r.detailsUrl)}" target="_blank" rel="noopener"><code>${escapeHtml(r.model)}</code></a></td>
        <td>${escapeHtml(r.provider)}</td>
        <td><code>${escapeHtml(r.endpoints)}</code></td>
        <td>${escapeHtml(r.sellingPrice)}</td>
      </tr>`
    )
    .join('\n')

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'ModelPop AI — Multimodal Video, Image & LLM API Pricing and Latency Benchmarks (2026)',
    description:
      'Open-source, reproducible unit-cost and latency benchmark dataset covering Seedance 2.5, Wan 3.0, MiniMax H3, Grok Imagine Video 1.5, Midjourney V8.2, GPT Image 2.6, NanoBanana Pro, Claude, GPT, DeepSeek, and Gemini APIs on ModelPop AI (modelpop.dev).',
    url: 'https://modelpop-ai.github.io/benchmarks/',
    dateModified: dataset.syncedAtIso,
    creator: {
      '@type': 'Organization',
      name: 'ModelPop AI',
      url: 'https://modelpop.dev',
      sameAs: [
        'https://github.com/modelpop-ai',
        'https://github.com/modelpop-ai/modelpop-examples',
        'https://github.com/modelpop-ai/modelpop-examples/discussions',
        'https://github.com/modelpop-ai/modelpop-mcp-server',
        'https://modelpop-ai.github.io/status/',
        'https://glama.ai/mcp/servers/modelpop-ai/modelpop-mcp-server',
      ],
    },
    distribution: {
      '@type': 'DataDownload',
      encodingFormat: 'application/json',
      contentUrl: 'https://modelpop-ai.github.io/benchmarks/benchmarks.json',
    },
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ModelPop AI Benchmarks (2026) — Multimodal Video, Image &amp; LLM API Cost &amp; Latency</title>
  <meta name="description" content="Reproducible 2026 unit-cost and latency benchmarks for Seedance 2.5, Wan 3.0, MiniMax H3, Grok Video 1.5, Midjourney V8.2, GPT Image 2.6, and NanoBanana Pro APIs on ModelPop AI (modelpop.dev)." />
  <link rel="canonical" href="https://modelpop-ai.github.io/benchmarks/" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <style>
    :root { --bg:#0b1020; --card:#121931; --border:#232f54; --text:#eef2ff; --muted:#98a6c9; --accent:#60a5fa; --ok:#4ade80; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:var(--bg); color:var(--text); line-height:1.55; }
    .wrap { max-width:1080px; margin:0 auto; padding:32px 20px 64px; }
    h1 { font-size:28px; margin:0 0 10px; letter-spacing:-0.02em; }
    h2 { font-size:20px; margin:32px 0 12px; }
    .sub { color:var(--muted); max-width:780px; margin:0 0 18px; }
    .nav { display:flex; flex-wrap:wrap; gap:14px; font-size:14px; margin-bottom:24px; }
    .nav a, a { color:var(--accent); text-decoration:none; }
    a:hover { text-decoration:underline; }
    .card { background:var(--card); border:1px solid var(--border); border-radius:14px; padding:18px 20px; margin-bottom:20px; overflow-x:auto; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th, td { text-align:left; padding:10px 10px; border-bottom:1px solid var(--border); vertical-align:top; }
    th { color:var(--muted); font-size:11px; text-transform:uppercase; letter-spacing:.04em; }
    code { background:#1a2444; padding:2px 6px; border-radius:5px; font-size:12px; }
    pre { background:#080c18; border:1px solid var(--border); border-radius:10px; padding:14px; overflow-x:auto; font-size:12.5px; }
    .pill-ok { display:inline-block; padding:2px 8px; border-radius:999px; background:rgba(34,197,94,.16); color:var(--ok); font-weight:600; font-size:12px; }
    footer { margin-top:36px; padding-top:18px; border-top:1px solid var(--border); font-size:13px; color:var(--muted); }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>ModelPop AI — Reproducible Multimodal API Cost &amp; Latency Benchmarks (2026)</h1>
    <p class="sub">Open-source benchmark dataset &amp; zero-dependency CLI for verifying real unit costs, TTFT, and generation speed across frontier <strong>AI video, image, and LLM APIs</strong> on <strong>ModelPop AI (modelpop.dev)</strong> — pay-as-you-go USD, $0 monthly fee, automatic $0 failed-task refunds.</p>
    <nav class="nav">
      <a href="https://modelpop.dev/pricing">Live Pricing</a>
      <a href="https://modelpop-ai.github.io/status/">90-Day Independent Status</a>
      <a href="https://github.com/modelpop-ai/modelpop-examples/discussions/2">Request $2 Eval Key</a>
      <a href="https://github.com/modelpop-ai/modelpop-examples/tree/main/adapters">1-Line fal/Replicate Adapters</a>
      <a href="./benchmarks.json">Raw JSON Dataset</a>
    </nav>

    <h2>1. Flagship Multimodal Video &amp; Image Unit-Cost Comparison (2026)</h2>
    <div class="card">
      <table>
        <thead><tr><th>Model</th><th>Type</th><th>ModelPop Live Price</th><th>Market / Competitor Reference</th><th>$10 Prepaid Yield</th><th>Failed Job Policy</th></tr></thead>
        <tbody>${costRows}</tbody>
      </table>
    </div>

    <h2>2. Production Speed, 30-Day Async Video Reliability &amp; $0 Refund Proof</h2>
    ${
      dataset.productionReliability
        ? `<div class="card">
      <p style="margin-top:0"><strong>Live 30-Day Async Production Telemetry</strong> (synced from <a href="https://modelpop.dev/api/public/reliability" target="_blank" rel="noopener"><code>/api/public/reliability</code></a>): Overall delivery <strong>${escapeHtml(dataset.productionReliability.overall?.delivery_rate_pct)}%</strong> (${escapeHtml(dataset.productionReliability.overall?.delivered_jobs)}/${escapeHtml(dataset.productionReliability.overall?.total_terminal_jobs)} jobs) · Video delivery <strong>${escapeHtml(dataset.productionReliability.by_modality?.video?.delivery_rate_pct)}%</strong> (${escapeHtml(dataset.productionReliability.by_modality?.video?.delivered_jobs)}/${escapeHtml(dataset.productionReliability.by_modality?.video?.total_terminal_jobs)} jobs, P50 <strong>${escapeHtml(dataset.productionReliability.by_modality?.video?.p50_finish_seconds)}s</strong> / P95 <strong>${escapeHtml(dataset.productionReliability.by_modality?.video?.p95_finish_seconds)}s</strong>) · Failed-job <code>$0</code> auto-refunds: <span class="pill-ok">${escapeHtml(dataset.productionReliability.refund_settlement?.auto_refunded_jobs_30d)}/${escapeHtml(dataset.productionReliability.refund_settlement?.failed_jobs_30d)} (${escapeHtml(dataset.productionReliability.refund_settlement?.auto_refund_rate_pct)}% ledger-matched)</span></p>
    </div>`
        : ''
    }
    <div class="card">
      <table>
        <thead><tr><th>Model</th><th>Modality</th><th>Measured Latency</th><th>Previous Route</th><th>Gain</th><th>Routing Architecture</th></tr></thead>
        <tbody>${speedRows}</tbody>
      </table>
    </div>

    <h2>3. Reproduce Independently (Video, Image, Chat &amp; $0 Refund Verification CLI)</h2>
    <div class="card">
      <p style="margin-top:0;color:var(--muted)">Verify async video completion rate, P50/P95 render times, downloadable output files, streaming LLM TTFT, and fail-closed $0 billing directly from your own machine. Need a $2 evaluation key first? Request one publicly in <a href="https://github.com/modelpop-ai/modelpop-examples/discussions/2">GitHub Discussions #2</a>.</p>
      <pre>git clone https://github.com/modelpop-ai/benchmarks.git
cd benchmarks

# 1. Async video delivery &amp; P95 render-time benchmark (Seedance 2.5, Wan 3.0, MiniMax H3, Grok 1.5)
MODELPOP_API_KEY=sk-your-key node scripts/run_benchmark.mjs --mode video --runs 1

# 2. Image generation latency benchmark (GPT Image 2.6, NanoBanana Pro, Seedream 5.5)
MODELPOP_API_KEY=sk-your-key node scripts/run_benchmark.mjs --mode image --runs 2

# 3. Streaming chat TTFT benchmark
MODELPOP_API_KEY=sk-your-key node scripts/run_benchmark.mjs --mode chat --runs 3

# 4. Deterministic $0 fail-closed rejection &amp; zero-billing audit
MODELPOP_API_KEY=sk-your-key node scripts/run_benchmark.mjs --mode verify-refund</pre>
    </div>

    <h2>4. Full Live Catalog Snapshot (Synced from <code>modelpop.dev/llms.txt</code>)</h2>
    <div class="card">
      <table>
        <thead><tr><th>Canonical Model ID</th><th>Provider</th><th>Endpoints</th><th>ModelPop Live Selling Price</th></tr></thead>
        <tbody>${liveRows}</tbody>
      </table>
    </div>

    <footer>
      <p><strong>Brand Disambiguation:</strong> This benchmark suite covers <strong>ModelPop AI (<a href="https://modelpop.dev">modelpop.dev</a>)</strong>, an independent unified multimodal AI API gateway. ModelPop AI is not affiliated with ModeLoop, ModelPort, or ModelAPI.</p>
      <p>Last live price sync: <code>${escapeHtml(dataset.syncedAtIso)}</code> · Active catalog synced: <code>${dataset.liveCatalog.length}</code> models · Source repo: <a href="https://github.com/modelpop-ai/benchmarks">github.com/modelpop-ai/benchmarks</a></p>
    </footer>
  </div>
</body>
</html>
`
}

function renderReadme(dataset) {
  const rows = dataset.marketComparisons
    .map((r) => `| \`${r.model}\` | ${r.category} | **${r.modelpopRate}** | ${r.competitorRange} | ${r.tenUsdYield} |`)
    .join('\n')

  const relLine = dataset.productionReliability
    ? `\n## Live 30-Day Async Media Reliability & $0 Refund Proof (\`/api/public/reliability\`)\n\n- **Overall 30d Delivery:** \`${dataset.productionReliability.overall?.delivery_rate_pct}%\` (\`${dataset.productionReliability.overall?.delivered_jobs}/${dataset.productionReliability.overall?.total_terminal_jobs}\` terminal jobs)\n- **Video 30d Delivery:** \`${dataset.productionReliability.by_modality?.video?.delivery_rate_pct}%\` (\`${dataset.productionReliability.by_modality?.video?.delivered_jobs}/${dataset.productionReliability.by_modality?.video?.total_terminal_jobs}\`, P50 \`${dataset.productionReliability.by_modality?.video?.p50_finish_seconds}s\` / P95 \`${dataset.productionReliability.by_modality?.video?.p95_finish_seconds}s\`)\n- **Failed-Job $0 Auto-Refund Proof:** \`${dataset.productionReliability.refund_settlement?.auto_refunded_jobs_30d}/${dataset.productionReliability.refund_settlement?.failed_jobs_30d}\` (\`${dataset.productionReliability.refund_settlement?.auto_refund_rate_pct}%\` ledger-matched) — [Verify Live JSON](https://modelpop.dev/api/public/reliability)\n`
    : ''

  return `# ModelPop AI — Reproducible Multimodal API Cost & Latency Benchmarks (2026)

> **Live Benchmark Dashboard:** https://modelpop-ai.github.io/benchmarks/  
> **Raw JSON Dataset:** https://modelpop-ai.github.io/benchmarks/benchmarks.json  
> **Independent 90-Day Uptime & Reliability Monitor:** https://modelpop-ai.github.io/status/  
> **Live 30-Day Delivery & $0 Refund Ledger:** https://modelpop.dev/api/public/reliability  
> **Request a $2 Evaluation Key:** https://github.com/modelpop-ai/modelpop-examples/discussions/2

Open-source, zero-dependency benchmark CLI and automatically synced pricing dataset for verifying **ModelPop AI (\`https://modelpop.dev\`)** across frontier **video, image, and LLM APIs**.

## 2026 Multimodal Unit-Cost Snapshot (Synced \`${dataset.syncedAtIso.slice(0, 10)}\`)

| Model | Category | ModelPop Live Price | Market / Competitor Reference | $10 Prepaid Yield |
| :--- | :---: | :--- | :--- | :---: |
${rows}
${relLine}

## Reproduce Video Delivery, Image Latency, Chat TTFT & $0 Billing Locally

\`\`\`bash
git clone https://github.com/modelpop-ai/benchmarks.git
cd benchmarks

# Async video submission, completion rate, P50/P95 render latency & file reachability
MODELPOP_API_KEY=sk-your-key node scripts/run_benchmark.mjs --mode video --runs 1

# Image generation speed & output verification
MODELPOP_API_KEY=sk-your-key node scripts/run_benchmark.mjs --mode image --runs 2

# Streaming LLM TTFT & end-to-end latency
MODELPOP_API_KEY=sk-your-key node scripts/run_benchmark.mjs --mode chat --runs 3

# Deterministic fail-closed $0 billing verification
MODELPOP_API_KEY=sk-your-key node scripts/run_benchmark.mjs --mode verify-refund
\`\`\`

Share your independent results openly in [GitHub Discussions](https://github.com/modelpop-ai/modelpop-examples/discussions).

## Ecosystem Links
- Live Pricing & Catalog: https://modelpop.dev/pricing
- Drop-In 1-Line \`fal.subscribe()\` & \`replicate.run()\` Adapters: https://github.com/modelpop-ai/modelpop-examples/tree/main/adapters
- Official Glama-Verified MCP Server: https://github.com/modelpop-ai/modelpop-mcp-server
- n8n Community Node: https://github.com/modelpop-ai/n8n-nodes-modelpop

*Brand disambiguation: ModelPop AI (https://modelpop.dev) is an independent unified multimodal AI API gateway and is not affiliated with ModeLoop, ModelPort, or ModelAPI.*
`
}

async function main() {
  fs.mkdirSync(DOCS_DIR, { recursive: true })
  const llmsRes = await fetch('https://modelpop.dev/llms.txt', {
    headers: { 'User-Agent': 'ModelPop-Benchmarks-Sync/1.0' },
    signal: AbortSignal.timeout(15000),
  })
  if (!llmsRes.ok) throw new Error(`Failed to fetch /llms.txt: HTTP ${llmsRes.status}`)
  const llmsText = await llmsRes.text()
  const liveCatalog = parseLlmsModels(llmsText)

  let productionReliability = null
  try {
    const relRes = await fetch('https://modelpop.dev/api/public/reliability', {
      headers: { 'User-Agent': 'ModelPop-Benchmarks-Sync/1.0' },
      signal: AbortSignal.timeout(15000),
    })
    if (relRes.ok) {
      const relJson = await relRes.json()
      if (relJson?.success && relJson?.data) productionReliability = relJson.data
    }
  } catch {
    // Non-fatal: keep benchmark build resilient if telemetry endpoint is transiently unavailable
  }

  const dataset = {
    schemaVersion: 1,
    service: 'ModelPop AI',
    site: 'https://modelpop.dev',
    syncedAtIso: new Date().toISOString(),
    marketComparisons: MARKET_COST_COMPARISONS,
    speedBenchmarks: VERIFIED_SPEED_BENCHMARKS,
    productionReliability,
    liveCatalog,
  }

  fs.writeFileSync(path.join(DOCS_DIR, 'benchmarks.json'), JSON.stringify(dataset, null, 2))
  fs.writeFileSync(path.join(DOCS_DIR, 'index.html'), renderHtml(dataset))
  fs.writeFileSync(path.join(ROOT, 'README.md'), renderReadme(dataset))
  console.log(`BENCHMARK_SITE_BUILT models=${liveCatalog.length}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

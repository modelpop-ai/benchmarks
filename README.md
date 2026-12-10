# ModelPop AI — Reproducible Multimodal API Cost & Latency Benchmarks (2026)

> **Live Benchmark Dashboard:** https://modelpop-ai.github.io/benchmarks/  
> **Raw JSON Dataset:** https://modelpop-ai.github.io/benchmarks/benchmarks.json  
> **Independent 90-Day Uptime & Reliability Monitor:** https://modelpop-ai.github.io/status/  
> **Live 30-Day Delivery & $0 Refund Ledger:** https://modelpop.dev/api/public/reliability  
> **Request a $2 Evaluation Key:** https://github.com/modelpop-ai/modelpop-examples/discussions/2

Open-source, zero-dependency benchmark CLI and automatically synced pricing dataset for verifying **ModelPop AI (`https://modelpop.dev`)** across frontier **video, image, and LLM APIs**.

## 2026 Multimodal Unit-Cost Snapshot (Synced `2026-12-10`)

| Model | Category | ModelPop Live Price | Market / Competitor Reference | $10 Prepaid Yield |
| :--- | :---: | :--- | :--- | :---: |
| `happywan (Alibaba Wan 4 / Black Falcon)` | Video | **480P $0.028/s · 720P $0.056/s ($0.28/5s, $2.52/45s) · 1080P $0.112/s (2–45s, native audio $0 extra, 70 ref assets)** | Official Global $0.0413/$0.0825/$0.165/s (32% off) · Official Intl & Kie.ai $0.05/$0.10/$0.20/s (44% off) · Protoface 480P $0.0425/s (34% off) · WaveSpeedAI 480P $0.0475/s (41% off) | ~35 clips (5s 720P) / ~71 clips (480P) |
| `seedance-2.5 / seedance-2.5-cn` | Video | **Token-settled: $8.4/1M Std (~$0.91/5s 720p · ~$1.08 w/ 5s ref) · $7.2/1M -cn (~$0.78/5s 720p · ~$0.93 w/ 5s ref · 4K ~$0.622/s)** | Protoface $0.92/5s 720p ($1.26 w/ 5s ref, 4K $0.89/s) · Kie.ai ~$1.58/5s · WaveSpeedAI $1.62/5s ($1.98 w/ 5s ref) · fal.ai ~$2.37/5s | ~11–13 clips (5s 720p) |
| `wan3.0-video / wan3.0-video-prime` | Video | **480P $0.029/s · 720P $0.058/s · 1080P $0.116/s (Prime 720P $0.098/s)** | Official $0.07–$0.14/s · Protoface $0.0598/s (720p) · OpenArt $0.70/5s | ~34 clips (5s 720P) |
| `MiniMax-H3 / MiniMax-H3-Max` | Video | **H3: 768P $0.037/s · 1080P $0.049/s · 2K $0.061/s (extra ref imgs free) · H3-Max 4K $0.144/s** | Official $0.08–$0.15/s · Luma $0.42/5s · OpenArt $0.70–$1.05/5s | ~54 clips (5s 768P) |
| `grok-imagine-video-1.5` | Video | **480p $0.029/s · 720p $0.049/s ($0.245/5s) · 1080p $0.088/s** | Official $0.14/s · OpenArt $1.40/5s | ~40 clips (5s 720p) |
| `midjourney-imagine / v8.2 / v7` | Image | **Async 4-img grid $0.045/grid · Sync v8.2/v7 $0.045 (1K), $0.056 (2K HD)** | Third-party REST wrappers $0.055–$0.11/call (or $39–$49/mo plans) | 222 grids (888 imgs) |
| `gpt-image-2.6-flare / sunburst` | Image | **Flare $0.009 (1K/2K), $0.012 (4K) · Sunburst $0.012–$0.016** | Official up to $0.09/img · HeyGen $0.098 · Firefly $0.10–$0.20 | ~1,111 images (Flare) |
| `nano-banana-3 (Google Flagship)` | Image | **1K $0.019 · 2K $0.019 (free upgrade, 2720×1530) · 4K $0.024 (5440×3060, transparency, layer split, 14 ref imgs)** | Google Official $0.0336/$0.0504/$0.1134 (43%–79% off) · Google 24h Batch $0.0252/$0.0567 · WaveSpeedAI $0.036–$0.135 (47%–82% off) · fal.ai $0.0395–$0.1334+ (52%–82% off) | ~526 imgs (1K/2K) / ~416 (4K) |
| `nano-banana-pro / nano-banana-2.1` | Image | **Pro $0.024–$0.0295/img · 2.1 $0.018–$0.022/img** | Official & web suites $0.14–$0.245/img | ~416–555 images (1K) |

## Live 30-Day Async Media Reliability & $0 Refund Proof (`/api/public/reliability`)

- **Overall 30d Delivery:** `94.83%` (`55/58` terminal jobs)
- **Video 30d Delivery:** `95.56%` (`43/45`, P50 `152s` / P95 `346s`)
- **Failed-Job $0 Auto-Refund Proof:** `3/3` (`100%` ledger-matched) — [Verify Live JSON](https://modelpop.dev/api/public/reliability)


## Reproduce Video Delivery, Image Latency, Chat TTFT & $0 Billing Locally

```bash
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
```

Share your independent results openly in [GitHub Discussions](https://github.com/modelpop-ai/modelpop-examples/discussions).

## Ecosystem Links
- Live Pricing & Catalog: https://modelpop.dev/pricing
- Drop-In 1-Line `fal.subscribe()` & `replicate.run()` Adapters: https://github.com/modelpop-ai/modelpop-examples/tree/main/adapters
- Official Glama-Verified MCP Server: https://github.com/modelpop-ai/modelpop-mcp-server
- n8n Community Node: https://github.com/modelpop-ai/n8n-nodes-modelpop

*Brand disambiguation: ModelPop AI (https://modelpop.dev) is an independent unified multimodal AI API gateway and is not affiliated with ModeLoop, ModelPort, or ModelAPI.*

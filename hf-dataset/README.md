---
license: mit
task_categories:
  - tabular-regression
language:
  - en
pretty_name: 2026 Multimodal AI API Pricing Tracker Dataset
tags:
  - api-pricing
  - benchmarks
  - multimodal-ai
  - video-api
  - image-api
  - llm-api
  - seedance-2.5
  - happywan
  - nano-banana-3
  - midjourney
  - openrouter
  - mcp
  - agent-skills
  - comfyui
  - litellm
  - n8n
configs:
  - config_name: default
    data_files:
      - split: train
        path: pricing-table.csv
---

# 2026 Multimodal AI API Pricing Tracker Dataset (Daily Live Sync)

Open-source, reproducible daily CSV & JSON dataset comparing real developer API costs across frontier **Video**, **Image**, and **Coding LLM** models — generated automatically from live zero-auth public endpoints (**ModelPop AI `/api/pricing`**, **OpenRouter `/api/v1/models`**, and **ModelPop `/api/public/reliability`**) plus audited official vendor pricing pages.

- **Interactive Pricing Tracker Space:** [huggingface.co/spaces/modelpop-ai/multimodal-ai-api-pricing-2026](https://huggingface.co/spaces/modelpop-ai/multimodal-ai-api-pricing-2026)
- **Start Testing Live ($5 Min Prepaid · Card / Apple Pay / Alipay · $0/mo · 0% Fee · Native `Idempotency-Key` · Auto $0 Failure Refunds):** [modelpop.dev](https://modelpop.dev/?utm_source=huggingface&utm_medium=dataset)
- **Hosted Zero-Install Remote HTTP MCP:** `claude mcp add --transport http modelpop https://modelpop.dev/mcp --header "Authorization: Bearer $MODELPOP_API_KEY"` (Local stdio repo: [github.com/modelpop-ai/modelpop-mcp-server](https://github.com/modelpop-ai/modelpop-mcp-server))
- **Official Agent Skills (`npx skills add modelpop-ai/skills`):** [github.com/modelpop-ai/skills](https://github.com/modelpop-ai/skills)
- **Official ComfyUI Custom Nodes (`comfyui-modelpop`):** [github.com/modelpop-ai/comfyui-modelpop](https://github.com/modelpop-ai/comfyui-modelpop)
- **LiteLLM Integration (Open PR `BerriAI/litellm#57040` — usable today via OpenAI-compatible `base_url`):** [github.com/BerriAI/litellm/pull/57040](https://github.com/BerriAI/litellm/pull/57040)
- **n8n Community Node & Ready-to-Import Workflow Templates:** [github.com/modelpop-ai/n8n-nodes-modelpop](https://github.com/modelpop-ai/n8n-nodes-modelpop)
- **Side-by-Side Video & Coding Benchmarks (YouTube `@ModelPopAi`):** [youtube.com/@ModelPopAi](https://www.youtube.com/@ModelPopAi)
- **Live 30-Day Delivery & $0 Refund Proof:** [modelpop.dev/api/public/reliability](https://modelpop.dev/api/public/reliability)
- **Source Code & Daily `git diff` History:** [github.com/modelpop-ai/benchmarks](https://github.com/modelpop-ai/benchmarks)

---

## Verified Highlights (Synced `2026-12-17` · 38 Tracked Benchmarks)

| Model ID | Modality | ModelPop Live Rate (0% Fee) | Market / Live Reference | Verified Savings |
| :--- | :---: | :--- | :--- | :---: |
| `gpt-6.3-astra` | LLM (Live API) | **$1.80 / $9.00** per 1M | OpenRouter +5.5% ($8.44 / $42.20) | **-78.7%** |
| `claude-sonnet-5-5` | LLM (Live API) | **$0.62 / $3.10** per 1M | OpenRouter +5.5% ($2.11 / $10.55) | **-70.6%** |
| `claude-opus-5-5` | LLM (Live API) | **$1.25 / $6.25** per 1M | OpenRouter +5.5% ($4.22 / $21.10) | **-70.4%** |
| `claude-haiku-5-5` | LLM (Live API) | **$0.032 / $0.16** per 1M | OpenRouter +5.5% ($0.11 / $0.53) | **-69.7%** |
| `claude-sonnet-5` | LLM (Live API) | **$0.62 / $3.10** per 1M | OpenRouter +5.5% ($2.11 / $10.55) | **-70.6%** |
| `claude-opus-5` | LLM (Live API) | **$1.55 / $7.75** per 1M | OpenRouter +5.5% ($5.28 / $26.38) | **-70.6%** |
| `happywan` | Video | **$0.28** (5s 720P clip) | Alibaba Intl / Kie.ai ($0.50) | **-44%** |
| `seedance-2.5-flash` | Video | **$0.59** (5s 720p clip (108k tok, no ref)) | BytePlus Official Flash ($0.76) | **-21.4%** |
| `seedance-2.5-flash-cn` | Video | **$0.62** (5s 720p clip (108k tok, no ref)) | BytePlus Official Flash ($0.76) | **-17.9%** |
| `seedance-2.5` | Video | **$0.91** (5s 720p clip (108k tok, no ref)) | BytePlus Official Standard ($1.16) | **-21.5%** |
| `seedance-2.5-cn` | Video | **$0.78** (5s 720p clip (108k tok, no ref)) | BytePlus Official Standard ($1.16) | **-32.7%** |
| `wan3.0-video` | Video | **$0.29** (5s 720P clip) | Official Alibaba / OpenArt ($0.70) | **-58.6%** |

---

## Quick Load in Python (`datasets` or `pandas`)

```python
from datasets import load_dataset

ds = load_dataset("modelpop-ai/multimodal-ai-api-pricing-2026", split="train")
df = ds.to_pandas()
print(df[["category", "model_id", "modelpop_usd", "competitor_name", "savings_pct_vs_competitor"]])
```

---

## Audited Pricing, Migration & Comparison Guides

- **[GPT-6.3 Astra API Pricing & Migration Guide (2026)](https://modelpop.dev/blog/gpt-6-3-astra-api-pricing-migration-guide-2026)** — $1.80/$9.00/$0.09 per 1M (-77.5% vs official), 272k context cliff math & drop-in migration
- **[Cheapest AI Video Generation API (2026)](https://modelpop.dev/blog/cheapest-ai-video-generation-api-2026)** — Per-second comparison across Seedance 2.5, MiniMax-H3, Wan 3.0, HappyWan & Grok 1.5
- **[HappyWan (Wan 4) vs Seedance 2.5 Video API Pricing Audit (2026)](https://modelpop.dev/blog/happywan-vs-seedance-2-5-video-api-pricing-comparison-2026)** — Real 5s–45s unit costs, native audio & resolution trade-offs
- **[MiniMax-H3 Video API Guide (2026)](https://modelpop.dev/blog/how-to-use-minimax-h3-api)** — $0.037–$0.061/s across 768P–2K with up to 9 free reference images (4K via H3-Max)
- **[Midjourney V8.2 vs V7 REST API Without Discord (2026)](https://modelpop.dev/blog/midjourney-v8-2-vs-v7-rest-api-without-discord-2026)** — Sync 4-image billing ($0.18 1K / $0.224 2K --hd per call), unsupported V7 flags & $0 refunds
- **[GPT Image 2.6 API Guide (Flare $0.009 & Sunburst $0.012)](https://modelpop.dev/blog/how-to-use-gpt-image-2-6-api)** — Batch 1K/2K/4K unit pricing & OpenAI-compatible integration
- **[ModelPop AI vs fal.ai (2026 Video & Image API Comparison)](https://modelpop.dev/blog/modelpop-vs-fal-ai-video-image-api-2026)** — Pay-as-you-go unit rates, 1-line adapter migration & failed-job billing
- **[ModelPop AI vs Kie.ai, PiAPI & AIMLAPI (2026 Gateway Audit)](https://modelpop.dev/blog/modelpop-vs-kie-ai-piapi-aimlapi-2026)** — Unified multimodal pricing, zero subscriptions & automatic $0 failure refunds
- **[Why AI Video SaaS Should Avoid Monthly Credit Subscriptions (2026)](https://modelpop.dev/blog/why-ai-video-saas-should-avoid-monthly-credit-subscriptions-2026)** — Expiring credit-pack breakage vs pay-as-you-go USD billing with $0 failure refunds

*Last Daily Sync: `2026-12-17T07:03:41.532Z` · Live Coverage: 49 ModelPop models + 20 matched 1:1 live OpenRouter LLMs (from 472 OpenRouter models) · License: MIT.*

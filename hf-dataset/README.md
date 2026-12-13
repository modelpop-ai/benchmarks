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
configs:
  - config_name: default
    data_files:
      - split: train
        path: pricing-table.csv
---

# 2026 Multimodal AI API Pricing Tracker Dataset (Daily Live Sync)

Open-source, reproducible daily CSV & JSON dataset comparing real developer API costs across frontier **Video**, **Image**, and **Coding LLM** models — generated automatically from live zero-auth public endpoints (**ModelPop AI `/api/pricing`**, **OpenRouter `/api/v1/models`**, and **ModelPop `/api/public/reliability`**) plus audited official vendor pricing pages.

- **Interactive Pricing Tracker Space:** [huggingface.co/spaces/modelpop-ai/multimodal-ai-api-pricing-2026](https://huggingface.co/spaces/modelpop-ai/multimodal-ai-api-pricing-2026)
- **Start Testing Live ($5 Min Prepaid · $0/mo · 0% Fee · Auto $0 Failure Refunds):** [modelpop.dev](https://modelpop.dev/?utm_source=huggingface&utm_medium=dataset)
- **Hosted Zero-Install Remote HTTP MCP:** `claude mcp add --transport http modelpop https://modelpop.dev/mcp --header "Authorization: Bearer $MODELPOP_API_KEY"`
- **Source Code & Daily `git diff` History:** [github.com/modelpop-ai/benchmarks](https://github.com/modelpop-ai/benchmarks)

---

## Verified Highlights (Synced `2026-12-13` · 38 Tracked Benchmarks)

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

*Last Daily Sync: `2026-12-13T14:08:52.443Z` · Live Coverage: 49 ModelPop models + 20 matched 1:1 live OpenRouter LLMs (from 466 OpenRouter models) · License: MIT.*

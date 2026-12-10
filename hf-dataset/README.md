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
configs:
  - config_name: default
    data_files:
      - split: train
        path: pricing-table.csv
---

# 2026 Multimodal AI API Pricing Tracker Dataset (Daily Live Sync)

Daily machine-readable CSV & JSON dataset comparing real developer API costs across frontier **Video**, **Image**, and **Coding LLM** models — generated automatically from public zero-auth endpoints (**ModelPop AI `/api/pricing`**, **OpenRouter `/api/v1/models`**, and **ModelPop `/api/public/reliability`**) plus audited primary vendor pricing pages.

- **Last Daily Sync:** `2026-12-10T10:03:12.963Z`
- **Live Models Covered:** 48 ModelPop live models + 19 matched 1:1 live OpenRouter frontier LLMs (from 474 OpenRouter models)
- **Interactive Dashboard:** https://modelpop-ai.github.io/benchmarks/ · https://modelpop.dev/calculator
- **Source Code & Reproducible Scraper:** https://github.com/modelpop-ai/benchmarks

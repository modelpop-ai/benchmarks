#!/usr/bin/env node
import assert from 'node:assert/strict'
import {
  extractTierCalls,
  parseAllLLMPriceTiers,
  parseTierExprLLM,
  buildLiveLLMRates,
} from './generate_site.mjs'

// 1. Live Claude Haiku 5.5 dual-tier expression
const haikuLiveExpr =
  'len <= 100000 ? tier("standard", p * 0.032 + c * 0.16 + cr * 0.0032) : tier("long_context", p * 0.064 + c * 0.32 + cr * 0.0064)'
const haikuCatalog = [
  { model: 'claude-haiku-5-5', modality: 'Text', provider: 'Anthropic', endpoints: '/v1/messages + /v1/chat/completions' },
]
const liveRows = buildLiveLLMRates(
  haikuCatalog,
  new Map([['claude-haiku-5-5', { billing_expr: haikuLiveExpr }]])
)
assert.equal(liveRows.length, 1)
assert.equal(liveRows[0].modelpopInput1M, 0.032)
assert.equal(liveRows[0].modelpopOutput1M, 0.16)
assert.equal(liveRows[0].modelpopCacheRead1M, 0.0032)
assert.deepEqual(liveRows[0].longContextTier, {
  tier: 'long_context',
  minInputTokensExclusive: 100000,
  modelpopInput1M: 0.064,
  modelpopOutput1M: 0.32,
  modelpopCacheRead1M: 0.0064,
})
assert.equal(
  liveRows[0].notes,
  'Standard tier <=100K input tokens; >100K long-context tier is $0.064/$0.32/$0.0064 per 1M'
)

// 2. Price-mutation regression test (proves ZERO hardcoded $0.064 / 100K strings!)
const mutatedExpr =
  'len <= 200000 ? tier("standard", p * 0.04 + c * 0.2 + cr * 0.004) : tier("long_context", p * 0.096 + c * 0.48 + cr * 0.0096 + cc * 0.12)'
const mutatedRows = buildLiveLLMRates(
  haikuCatalog,
  new Map([['claude-haiku-5-5', { billing_expr: mutatedExpr }]])
)
assert.equal(mutatedRows[0].modelpopInput1M, 0.04)
assert.equal(mutatedRows[0].modelpopOutput1M, 0.2)
assert.equal(mutatedRows[0].modelpopCacheRead1M, 0.004)
assert.deepEqual(mutatedRows[0].longContextTier, {
  tier: 'long_context',
  minInputTokensExclusive: 200000,
  modelpopInput1M: 0.096,
  modelpopOutput1M: 0.48,
  modelpopCacheRead1M: 0.0096,
  modelpopCacheWrite5m1M: 0.12,
})
assert.equal(
  mutatedRows[0].notes,
  'Standard tier <=200K input tokens; >200K long-context tier is $0.096/$0.48/$0.0096 per 1M'
)
assert.ok(!mutatedRows[0].notes.includes('0.064'), 'Must not contain hardcoded 0.064')
assert.ok(!mutatedRows[0].notes.includes('100K'), 'Must not contain hardcoded 100K')

// 3. Any other model with dynamic dual tiers also works without model-name hardcoding
const otherMultiCatalog = [
  { model: 'future-llm-pro', modality: 'Text', provider: 'FutureLab', endpoints: '/v1/chat/completions' },
]
const otherRows = buildLiveLLMRates(
  otherMultiCatalog,
  new Map([
    [
      'future-llm-pro',
      {
        billing_expr:
          'len <= 128000 ? tier("standard", p * 0.5 + c * 1.5 + cr * 0.05) : tier("long_context", p * 1 + c * 3 + cr * 0.1)',
      },
    ],
  ])
)
assert.equal(otherRows[0].longContextTier.minInputTokensExclusive, 128000)
assert.equal(otherRows[0].longContextTier.modelpopInput1M, 1)
assert.equal(otherRows[0].longContextTier.modelpopOutput1M, 3)
assert.equal(
  otherRows[0].notes,
  'Standard tier <=128K input tokens; >128K long-context tier is $1/$3/$0.10 per 1M'
)

// 4. Single-tier models with 5m/1h cache writes emit NO longContextTier and NO notes
const singleCatalog = [
  { model: 'claude-sonnet-5-6', modality: 'Text', provider: 'Anthropic', endpoints: '/v1/messages + /v1/chat/completions' },
  { model: 'gpt-6.3-astra', modality: 'Text', provider: 'OpenAI', endpoints: '/v1/chat/completions + /v1/responses' },
]
const singleRows = buildLiveLLMRates(
  singleCatalog,
  new Map([
    ['claude-sonnet-5-6', { billing_expr: 'tier("base", p * 0.62 + c * 3.1 + cr * 0.031 + cc * 0.775 + cc1h * 1.24)' }],
    ['gpt-6.3-astra', { billing_expr: 'tier("base", p * 1.8 + c * 9 + cr * 0.09)' }],
  ])
)
assert.equal(singleRows[0].modelpopInput1M, 0.62)
assert.equal(singleRows[0].modelpopOutput1M, 3.1)
assert.equal(singleRows[0].modelpopCacheRead1M, 0.031)
assert.equal(singleRows[0].modelpopCacheWrite5m1M, 0.775)
assert.equal(singleRows[0].modelpopCacheWrite1h1M, 1.24)
assert.equal(singleRows[0].longContextTier, undefined)
assert.equal(singleRows[0].notes, undefined)
assert.equal(singleRows[1].modelpopInput1M, 1.8)
assert.equal(singleRows[1].modelpopOutput1M, 9)
assert.equal(singleRows[1].modelpopCacheRead1M, 0.09)
assert.equal(singleRows[1].longContextTier, undefined)

// 5. Three-tier context pricing binds EACH branch to its own threshold (100K, 200K) — never mislabels 3rd tier as >100K!
const threeTierExpr =
  'len <= 100000 ? tier("standard", p * 0.032 + c * 0.16 + cr * 0.0032) : len <= 200000 ? tier("mid_context", p * 0.064 + c * 0.32 + cr * 0.0064) : tier("long_context", p * 0.128 + c * 0.64 + cr * 0.0128)'
const threeTierRows = buildLiveLLMRates(
  haikuCatalog,
  new Map([['claude-haiku-5-5', { billing_expr: threeTierExpr }]])
)
assert.equal(threeTierRows[0].longContextTier.minInputTokensExclusive, 200000)
assert.equal(threeTierRows[0].longContextTier.modelpopInput1M, 0.128)
assert.equal(threeTierRows[0].longContextTier.modelpopOutput1M, 0.64)
assert.equal(threeTierRows[0].longContextTier.modelpopCacheRead1M, 0.0128)
assert.deepEqual(threeTierRows[0].contextTiers, [
  {
    tier: 'standard',
    maxInputTokensInclusive: 100000,
    modelpopInput1M: 0.032,
    modelpopOutput1M: 0.16,
    modelpopCacheRead1M: 0.0032,
  },
  {
    tier: 'mid_context',
    minInputTokensExclusive: 100000,
    maxInputTokensInclusive: 200000,
    modelpopInput1M: 0.064,
    modelpopOutput1M: 0.32,
    modelpopCacheRead1M: 0.0064,
  },
  {
    tier: 'long_context',
    minInputTokensExclusive: 200000,
    modelpopInput1M: 0.128,
    modelpopOutput1M: 0.64,
    modelpopCacheRead1M: 0.0128,
  },
])
assert.equal(
  threeTierRows[0].notes,
  'Standard tier <=100K input tokens; >100K-200K mid-context tier is $0.064/$0.32/$0.0064 per 1M; >200K long-context tier is $0.128/$0.64/$0.0128 per 1M'
)
assert.ok(!threeTierRows[0].notes.includes('>100K long-context'), '3rd tier must be >200K, not >100K')

// 6. Mutated 3-tier thresholds & prices (128K / 256K)
const mutatedThreeTierExpr =
  'len <= 128000 ? tier("standard", p * 0.1 + c * 0.5 + cr * 0.01) : len <= 256000 ? tier("extended", p * 0.2 + c * 1 + cr * 0.02) : tier("ultra_long", p * 0.4 + c * 2 + cr * 0.04)'
const mutatedThreeRows = buildLiveLLMRates(
  [{ model: 'future-3tier-llm', modality: 'Text', provider: 'FutureLab', endpoints: '/v1/chat/completions' }],
  new Map([['future-3tier-llm', { billing_expr: mutatedThreeTierExpr }]])
)
assert.equal(mutatedThreeRows[0].longContextTier.tier, 'ultra_long')
assert.equal(mutatedThreeRows[0].longContextTier.minInputTokensExclusive, 256000)
assert.equal(mutatedThreeRows[0].contextTiers.length, 3)
assert.equal(mutatedThreeRows[0].contextTiers[1].minInputTokensExclusive, 128000)
assert.equal(mutatedThreeRows[0].contextTiers[1].maxInputTokensInclusive, 256000)
assert.equal(
  mutatedThreeRows[0].notes,
  'Standard tier <=128K input tokens; >128K-256K extended tier is $0.20/$1/$0.02 per 1M; >256K ultra-long tier is $0.40/$2/$0.04 per 1M'
)

// 7. parseTierExprLLM backwards compatibility & balanced parens
const nestedCalls = extractTierCalls('len <= 100000 ? tier("standard", (p * 0.032) + c * 0.16) : tier("long_context", (p * 0.064) + c * 0.32)')
assert.equal(nestedCalls.length, 2)
const stdOnly = parseTierExprLLM(haikuLiveExpr)
assert.equal(stdOnly.inputPer1M, 0.032)
assert.equal(stdOnly.outputPer1M, 0.16)
assert.equal(parseAllLLMPriceTiers(''), null)

console.log('TEST_LLM_RATES_PASS (7/7 test groups passed)')

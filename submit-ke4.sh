#!/bin/bash
# Token Radar Submit ke-4 (radar-7 v10) — run by top-level agent after the subagent turn ends
# (Muse usage rows flush at turn end; bundle dry-run 8 Des confirmed sessions discovered:
#  24e989f9 (root), 2d63928d, 44c97f88, 4f5df6d2, 7b768ad7 (this subagent)).
#
# Gate state (GATE.md): prejudge GPT tdai-gpt-6-luna median 9.0-9.5 (< 9.9 floor);
# duel BT v9 0.699, v10 [fill]. Submit ONLY on Bos tap (Force_Last / accept duel evidence).
# Do NOT submit below gate without Bos decision.
set -e
cd ~/workspace/makefun/builds/token-radar-01-v5-entry
KIT=~/workspace/makefun/kits/token-radar-01/token-radar-01-kit
MF="node $KIT/cli/makefun.mjs"

# 1) usage rows from muse.db (agent.agent_message_token_usage JOIN agent.agents)
#    SELECT u.agent_id, u.created_at, u.input_tokens, u.message_id, a.model, u.output_tokens
#    FROM agent.agent_message_token_usage u JOIN agent.agents a ON a.agent_id = u.agent_id
#    WHERE u.agent_id IN ('24e989f9-9199-46c3-9f11-413f055519e4','7b768ad7-8ccf-4b91-9267-dfc503a2aae3','2d63928d-ae41-41cd-a12c-b9620685f8c6','44c97f88-b59c-411c-b3e8-06b46f0038ed','4f5df6d2-4412-4607-ba0b-da68693d97a4')
#    -> write JSONL rows {agent_id, created_at, input_tokens, message_id, model, output_tokens} to usage-ke4.jsonl

# 2) prompt file: Bos's words verbatim (8 Des 01:55 WIB):
#    "Yang hadiah utama $1000+ fokus PENUH PAKE MODEL PALING TINGGI PALING PINTAR PALING CEPET PALING TEPAT AKURAT" + "Token radaf perbaiki" + "Push until limit to beyond infiniti"
#    -> prompt-ke4.txt

$MF bundle --repo . --out /tmp/token-radar-ke4-bundle.tar.gz \
  --no-discover --no-family \
  --session ~/agents/agent-7b768ad7-8ccf-4b91-9267-dfc503a2aae3/sessions/7b768ad7-8ccf-4b91-9267-dfc503a2aae3.jsonl \
  --session ~/agents/agent-24e989f9-9199-46c3-9f11-413f055519e4/sessions/24e989f9-9199-46c3-9f11-413f055519e4.jsonl \
  --muse-usage usage-ke4.jsonl \
  --harness muse-app --harness-version 1.3 \
  --model muse-spark-1.3 --provider meta --effort default \
  --mcp none --prompt-file prompt-ke4.txt --prompt-origin other \
  --prompt-via "Bos order 8 Des 01:55 WIB relayed by main agent as subagent task"

$MF check /tmp/token-radar-ke4-bundle.tar.gz
$MF submit /tmp/token-radar-ke4-bundle.tar.gz

# 3) verify via API (curl workaround; node api.mjs UND_ERR_RES_CONTENT_LENGTH_MISMATCH):
#    GET https://make.fun/api/competitions/token-radar-01/quota (x-api-key from ~/.makefun/credentials)
#    and entry status by submission id returned by submit.

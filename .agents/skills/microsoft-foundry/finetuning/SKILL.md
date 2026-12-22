---
name: finetuning
description: 'Fine-tune models on Azure AI Foundry using SFT (supervised), DPO (preference), or RFT (reinforcement with graders). Covers dataset preparation, training job submission, deployment, and evaluation. USE FOR: fine-tune, SFT, DPO, RFT, training data, grader, distillation, fine-tuned model, training job, large file upload, calibrate grader, deploy fine-tuned model, evaluate fine-tuned model. DO NOT USE FOR: general model deployment without fine-tuning (use deploy-model), agent creation (use agents), prompt optimization without training (use prompt-optimizer).'
license: MIT
metadata:
  author: Microsoft
  version: '0.0.0-placeholder'
---

# Fine-Tuning on Azure AI Foundry

Fine-tune models using SFT (supervised), DPO (preference), or RFT (reinforcement with graders). Covers dataset prep, training, deployment, and evaluation.

## When to Use

Use this sub-skill when the user asks about:

- Fine-tuning a model (SFT, DPO, or RFT)
- Preparing, validating, or formatting training data
- Submitting, monitoring, or diagnosing training jobs
- Calibrating graders or pass thresholds for RFT
- Deploying or evaluating a fine-tuned model
- Choosing between training types (SFT vs DPO vs RFT)
- Distillation, synthetic data generation, or dataset quality scoring
- Large file uploads for training data
- Cleaning up fine-tuning resources (files, deployments)

**Do NOT use for:** General model deployment without fine-tuning (use deploy-model), agent creation (use agents), prompt optimization without training (use prompt-optimizer).

## Workflows

| Stage             | Guide                                                                    |
| ----------------- | ------------------------------------------------------------------------ |
| **Quick start**   | [workflows/quickstart.md](workflows/quickstart.md)                       |
| **Full pipeline** | [workflows/full-pipeline.md](workflows/full-pipeline.md)                 |
| **Create data**   | [workflows/dataset-creation.md](workflows/dataset-creation.md)           |
| **Iterate**       | [workflows/iterative-training.md](workflows/iterative-training.md)       |
| **Diagnose**      | [workflows/diagnose-poor-results.md](workflows/diagnose-poor-results.md) |

## References

| Topic               | File                                                                 |
| ------------------- | -------------------------------------------------------------------- |
| SFT vs DPO vs RFT   | [references/training-types.md](references/training-types.md)         |
| Hyperparameters     | [references/hyperparameters.md](references/hyperparameters.md)       |
| Data formats        | [references/dataset-formats.md](references/dataset-formats.md)       |
| Grader design (RFT) | [references/grader-design.md](references/grader-design.md)           |
| Reward hacking      | [references/reward-hacking.md](references/reward-hacking.md)         |
| Agentic RFT (tools) | [references/agentic-rft.md](references/agentic-rft.md)               |
| Deployment          | [references/deployment.md](references/deployment.md)                 |
| Training curves     | [references/training-curves.md](references/training-curves.md)       |
| Evaluation          | [references/evaluation.md](references/evaluation.md)                 |
| Vision fine-tuning  | [references/vision-fine-tuning.md](references/vision-fine-tuning.md) |
| Large file uploads  | [references/large-file-uploads.md](references/large-file-uploads.md) |
| Platform gotchas    | [references/platform-gotchas.md](references/platform-gotchas.md)     |

## Scripts

| Script                                  | Purpose                                 |
| --------------------------------------- | --------------------------------------- |
| `scripts/submit_training.py`            | Submit SFT/DPO/RFT jobs                 |
| `scripts/monitor_training.py`           | Poll job until completion               |
| `scripts/calibrate_grader.py`           | Find optimal RFT pass_threshold         |
| `scripts/check_training.py`             | Analyze curves, list checkpoints        |
| `scripts/deploy_model.py`               | Deploy via ARM REST API                 |
| `scripts/evaluate_model.py`             | LLM judge evaluation                    |
| `scripts/convert_dataset.py`            | Convert between SFT/DPO/RFT formats     |
| `scripts/generate_distillation_data.py` | Generate synthetic training data        |
| `scripts/score_dataset.py`              | Quality scoring on training data        |
| `scripts/cleanup.py`                    | Delete old files and deployments        |
| `scripts/validate/`                     | Data validators (SFT, DPO, RFT) + stats |

## Rules

1. **Always baseline first** — evaluate the base model before fine-tuning
2. **Validate data** before submitting — run `scripts/validate/validate_sft.py`
3. **Calibrate RFT graders** — target 25-50% failure rate on the base model
4. **Evaluate checkpoints** — don't blindly deploy the final one
5. **Measure token cost** alongside accuracy when comparing models

## Quick Reference

| Task              | Command                                                                                                                     |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Validate SFT data | `python scripts/validate/validate_sft.py data.jsonl`                                                                        |
| Submit SFT job    | `python scripts/submit_training.py --model gpt-4.1-mini --training-file train.jsonl --validation-file val.jsonl --type sft` |
| Monitor job       | `python scripts/monitor_training.py --job-id ftjob-xxx`                                                                     |
| Analyze curves    | `python scripts/check_training.py --job-id ftjob-xxx`                                                                       |
| Deploy model      | `python scripts/deploy_model.py --model-id ft:gpt-4.1-mini:... --name my-eval`                                              |
| Evaluate model    | `python scripts/evaluate_model.py --deployment-name my-eval --test-file test.jsonl`                                         |

## Error Handling

| Error                                                     | Cause                                 | Fix                                             |
| --------------------------------------------------------- | ------------------------------------- | ----------------------------------------------- |
| "API version not supported"                               | Older `openai` SDK on `/v1/` endpoint | Upgrade to `openai>=1.0`                        |
| "does not support fine-tuning with Standard TrainingType" | OSS model needs `globalStandard`      | Use `--use-rest` flag or script auto-falls back |
| Job stuck in post-training eval                           | Under-provisioned tool endpoint (RFT) | Scale to S2+, enable Always On                  |
| "DeploymentNotReady" after ARM succeeds                   | ARM/data-plane race condition         | Delete and recreate deployment, wait 5 min      |
| Content safety block at deployment                        | PII-dense training data               | Remove problematic document types               |

<!-- TROLLZ1004-SPINE:START -->

- `Repo: ANTIGRAVITY | Fleet: Alienware (192.168.0.40, workshop) & T5500 (192.168.0.15, front-of-house) | GitHub: Trollz1004 (ops/fleet/fleet-map.json).`
- `Spine: Trollz1004/dream-online docs/house/SPINE.md (pointers: ADDRESS-DOCTRINE.md, NODES.md, PIPELINE.md, TRUSTED-MODELS.md, THE-HOUSE.md).`
- `Address doctrine: use 192.168.0.40 and 192.168.0.15 from ops/fleet/fleet-map.json; never use loopback reach URLs; Postgres (port 5432), Redis (port 6379), and Obsidian REST (port 27123) bind "127.0.0.1" on their own machine only.`
- `Trusted three: Claude Opus 5.5 / Fable (Claude Code), Gemini 4 Carbon (agy), and GPT-6 Astra / GPT-6.1 Sol / Codex (Codex CLI); superpowers is in every kit on demand, while REA, remake, Agent-Reach, and last30days are locked to the trusted three.`
- `Pipeline: brainstorm first, route role + <=2 skills, build [A]/[B] with failing test first, expediter rubric + 5 stacked add-on PRs, Carbon + Codex judge, Fable / rotating trusted-three merges green checks.`
- `Starter kit MCP ("kit"): cmd.exe /d /c node "%USERPROFILE%\antigravity\DREAM-Engine-runner\ops\kit\server.mjs" (tools: map_search, map_section, memory_search, memory_add, role_get, method_get).`
- `First read: the house index, https://github.com/Trollz1004/dream-online/blob/main/docs/house/INDEX.md, then the newest rulings in the claude.ai project Ai-Dream-Team as the index describes.`
- `Funding comes first and game work is paused (ruled 2026-11-13).`
- `The wheel: tickets in the .fable-kitchen inbox on the Alienware; runner ops/router/inbox-runner.ts in dream-online; lane rules in orders/RULES.md in the kitchen.`
- `Merging (ruled 2026-11-16): nothing merges with a failing required check; platform and marketing changes need the checks plus one trusted review; game and engine work keeps two offerings and two judges; whoever merges looks at the files and leaves a one-line verdict.`
- `Public text passes the go gate: the product does what the text says, stop-slop plus a humanizer pass, only what is true, every outside fact links the exact page.`
- `Marketing team log: https://github.com/Trollz1004/ANTIGRAVITY/tree/main/marketing/team (public; nothing private goes in).`
<!-- TROLLZ1004-SPINE:END -->

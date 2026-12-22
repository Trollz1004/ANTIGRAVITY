# Panda Router Installation & Verification Report (2026-11-13)

- **Repository**: `https://github.com/AICodeKing/PandaOrchestrator` cloned to `%USERPROFILE%\antigravity\tools\panda-router`
- **Checked-out Commit**: `83e408c794ef1d09b6d13b6ad8734e984f552402` (`83e408c`)
- **Virtual Environment**: `%USERPROFILE%\antigravity\tools\panda-router\.venv` (`Python 3.12.15` via `uv 0.13.5`, installed with `.venv\Scripts\pip.exe install -e .` only; `[train]` extra not installed; zero scripts under `datagen`, `eval`, `train`, or `outcomes` run; zero API keys configured)
- **Server Endpoint**: `http://192.168.0.40:8765` (`--host 127.0.0.1 --port 8765 --artifacts artifacts\panda-router-v4`)
- **Scheduled Task Name**: `DreamPandaRouter`

---

## 1. Three Replies

### 1.1 `GET /health` (`http://192.168.0.40:8765/health`)

Request:

```powershell
curl.exe -s http://192.168.0.40:8765/health
```

Reply:

```json
{
  "ok": true,
  "version": "panda-router-0.1.0",
  "profiler": "OnnxProfiler(panda-router-v4/model.int8.onnx)",
  "cards": 65,
  "db": "%USERPROFILE%\\antigravity\\tools\\panda-router\\data\\cache\\router_log.sqlite",
  "policy": "v4",
  "success_head": "success_head_v4(panda-router-v4)"
}
```

### 1.2 `list_models` (`panda-router-mcp --artifacts artifacts\panda-router-v4`)

Request (JSON-RPC 2.0 over stdio):

```json
{ "jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": { "name": "list_models", "arguments": {} } }
```

Reply:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "claude-fable-5.1 (claude)\nclaude-haiku-5.5 (claude)\nclaude-opus-5.5 (claude)\nclaude-sonnet-5.5 (claude)\ncodex-gpt-5.6-luna (codex)\ncodex-gpt-5.6-terra (codex)\ncodex-gpt-6-luna (codex)\nglm-4.5-air (glm)\nglm-4.7 (glm)\nglm-5-turbo (glm)\nglm-5.1 (glm)\ngrok-4.5 (grok)\ngrok-4.6 (grok)\nkimi-k2.7-code-highspeed (kimi)\nkimi-k2.7-code (kimi)\nkimi-k3 (kimi)\nollama-devstral-small-2-24b (ollama)\nollama-gemma4-12b (ollama)\nollama-gemma4-26b (ollama)\nollama-gemma4-31b (ollama)\nollama-gemma4-e4b (ollama)\nollama-glm-4.7-flash (ollama)\nollama-gpt-oss-20b (ollama)\nollama-granite4.1-8b (ollama)\nollama-llama3.1-8b (ollama)\nollama-ministral-3-14b (ollama)\nollama-ministral-3-8b (ollama)\nollama-mistral-small3.2-24b (ollama)\nollama-nemotron-3-nano-30b (ollama)\nollama-nemotron-3.5-bolt-e4b (ollama)\nollama-nemotron-3.5-lightning-30b (ollama)\nollama-olmo-3.1-32b (ollama)\nollama-phi4-14b (ollama)\nollama-qwen3-coder-30b (ollama)\nollama-qwen3.5-27b (ollama)\nollama-qwen3.5-9b (ollama)\nollama-qwen3.6-27b (ollama)\nollama-qwen3.6-35b (ollama)\nollama-qwen3.8-27b (ollama)\nopenrouter-deepseek-v4-flash (openrouter)\nopenrouter-deepseek-v4-pro (openrouter)\nopenrouter-deepseek-v4.1-flash-1017 (openrouter)\nopenrouter-deepseek-v4.1-flash (openrouter)\nopenrouter-gemini-3.8-flash (openrouter)\nopenrouter-gemini-4-argon (openrouter)\nopenrouter-glm-5.3-flash (openrouter)\nopenrouter-glm-5.3 (openrouter)\nopenrouter-gpt-6-astra (openrouter)\nopenrouter-gpt-6-sol (openrouter)\nopenrouter-gpt-6.1-sol (openrouter)\nopenrouter-grok-4.7 (openrouter)\nopenrouter-hy3 (openrouter)\nopenrouter-hy4-preview (openrouter)\nopenrouter-kimi-k3.1-pro (openrouter)\nopenrouter-mimo-v2.6-flash (openrouter)\nopenrouter-mimo-v2.6-pro (openrouter)\nopenrouter-minimax-m3.1-flash (openrouter)\nopenrouter-minimax-m3 (openrouter)\nopenrouter-mistral-large-4 (openrouter)\nopenrouter-muse-spark-1.3 (openrouter)\nopenrouter-nemotron-3-ultra (openrouter)\nopenrouter-qwen3.8-27b (openrouter)\nopenrouter-qwen3.8-flash (openrouter)\nopenrouter-qwen3.8-max-0902 (openrouter)\nopenrouter-step-5-preview (openrouter)"
      }
    ],
    "structuredContent": {
      "models": [
        {
          "id": "claude-fable-5.1",
          "provider": "claude",
          "model": "claude-fable-5-1",
          "cost": { "input_per_mtok": 10.0, "output_per_mtok": 50.0, "currency": "USD", "cached_input_per_mtok": 0.25 },
          "local": false,
          "description": "Anthropic's top reasoning model for demanding reasoning and long-horizon agentic work; slow and expensive."
        },
        {
          "id": "claude-haiku-5.5",
          "provider": "claude",
          "model": "claude-haiku-5-5",
          "cost": { "input_per_mtok": 0.1, "output_per_mtok": 0.5, "currency": "USD", "cached_input_per_mtok": 0.01 },
          "local": false,
          "description": "Anthropic's fastest, cheapest model for high-volume latency-sensitive tasks (classification, extraction, routing, simple edits)."
        },
        {
          "id": "claude-opus-5.5",
          "provider": "claude",
          "model": "claude-opus-5-5",
          "cost": { "input_per_mtok": 4.0, "output_per_mtok": 20.0, "currency": "USD", "cached_input_per_mtok": 0.2 },
          "local": false,
          "description": "Anthropic flagship for long-running agentic coding and knowledge work; leads SWE-bench Verified and Real-SWE (Oct 2026)."
        },
        {
          "id": "claude-sonnet-5.5",
          "provider": "claude",
          "model": "claude-sonnet-5-5",
          "cost": { "input_per_mtok": 2.0, "output_per_mtok": 10.0, "currency": "USD", "cached_input_per_mtok": 0.1 },
          "local": false,
          "description": "Anthropic's balanced speed/intelligence model; strong all-round coder with good tool use."
        },
        {
          "id": "codex-gpt-5.6-luna",
          "provider": "codex",
          "model": "gpt-5.6-luna",
          "cost": { "input_per_mtok": 0.2, "output_per_mtok": 1.2, "currency": "USD", "cached_input_per_mtok": 0.02 },
          "local": false,
          "description": "OpenAI GPT-5.6 Luna: small efficient model, superseded by gpt-6-luna at lower price."
        },
        {
          "id": "codex-gpt-5.6-terra",
          "provider": "codex",
          "model": "gpt-5.6-terra",
          "cost": { "input_per_mtok": 2.0, "output_per_mtok": 12.0, "currency": "USD", "cached_input_per_mtok": 0.2 },
          "local": false,
          "description": "OpenAI GPT-5.6 Terra: strong coder and reasoner in the Codex harness, mid-high price."
        },
        {
          "id": "codex-gpt-6-luna",
          "provider": "codex",
          "model": "gpt-6-luna",
          "cost": { "input_per_mtok": 0.1, "output_per_mtok": 0.5, "currency": "USD", "cached_input_per_mtok": 0.01 },
          "local": false,
          "description": "OpenAI's most efficient GPT-6 model for focused, high-volume tasks; very cheap with surprisingly strong coding."
        },
        {
          "id": "glm-4.5-air",
          "provider": "glm",
          "model": "glm-4.5-air",
          "cost": { "input_per_mtok": 0.2, "output_per_mtok": 1.1, "currency": "USD", "cached_input_per_mtok": 0.03 },
          "local": false,
          "description": "Z.ai GLM-4.5-Air: small open MoE for cheap simple tasks and routing."
        },
        {
          "id": "glm-4.7",
          "provider": "glm",
          "model": "glm-4.7",
          "cost": { "input_per_mtok": 0.6, "output_per_mtok": 2.2, "currency": "USD", "cached_input_per_mtok": 0.11 },
          "local": false,
          "description": "Z.ai GLM-4.7: previous-generation GLM coder, cheap, text only."
        },
        {
          "id": "glm-5-turbo",
          "provider": "glm",
          "model": "glm-5-turbo",
          "cost": { "input_per_mtok": 1.2, "output_per_mtok": 4.0, "currency": "USD", "cached_input_per_mtok": 0.24 },
          "local": false,
          "description": "Z.ai GLM-5-Turbo: faster API-only GLM-5 variant tuned for agentic tool calling."
        },
        {
          "id": "glm-5.1",
          "provider": "glm",
          "model": "glm-5.1",
          "cost": { "input_per_mtok": 1.4, "output_per_mtok": 4.4, "currency": "USD", "cached_input_per_mtok": 0.26 },
          "local": false,
          "description": "Z.ai GLM-5.1 flagship for long-horizon autonomous coding; vendor claims parity with Claude Opus 4.6. Text only."
        },
        {
          "id": "grok-4.5",
          "provider": "grok",
          "model": "grok-4.5",
          "cost": { "input_per_mtok": 2.0, "output_per_mtok": 6.0, "currency": "USD", "cached_input_per_mtok": 0.3 },
          "local": false,
          "description": "xAI Grok 4.5: previous Grok generation; same price as 4.6 so usually dominated."
        },
        {
          "id": "grok-4.6",
          "provider": "grok",
          "model": "grok-4.6",
          "cost": { "input_per_mtok": 2.0, "output_per_mtok": 6.0, "currency": "USD", "cached_input_per_mtok": 0.5 },
          "local": false,
          "description": "xAI Grok 4.6: frontier model for coding, agentic tasks and knowledge work; 500k context, good price."
        },
        {
          "id": "kimi-k2.7-code-highspeed",
          "provider": "kimi",
          "model": "kimi-k2.7-code-highspeed",
          "cost": { "input_per_mtok": 1.9, "output_per_mtok": 8.0, "currency": "USD", "cached_input_per_mtok": 0.38 },
          "local": false,
          "description": "Same weights as Kimi K2.7 Code served at ~180 tok/s (260 short-context) for 2x price."
        },
        {
          "id": "kimi-k2.7-code",
          "provider": "kimi",
          "model": "kimi-k2.7-code",
          "cost": { "input_per_mtok": 0.95, "output_per_mtok": 4.0, "currency": "USD", "cached_input_per_mtok": 0.19 },
          "local": false,
          "description": "Moonshot Kimi K2.7 Code: coding-specialised K2 model with long-context agentic coding; retiring end of 2026."
        },
        {
          "id": "kimi-k3",
          "provider": "kimi",
          "model": "kimi-k3",
          "cost": { "input_per_mtok": 3.0, "output_per_mtok": 15.0, "currency": "USD" },
          "local": false,
          "description": "Moonshot Kimi K3: 2.8T open-weight multimodal model for long-horizon coding, knowledge work and reasoning; 1M context."
        },
        {
          "id": "ollama-devstral-small-2-24b",
          "provider": "ollama",
          "model": "devstral-small-2:24b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Devstral Small 2 24B via Ollama: Mistral's agentic coding model (vision, tools); coding-focused, weaker at general reasoning."
        },
        {
          "id": "ollama-gemma4-12b",
          "provider": "ollama",
          "model": "gemma4:12b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Gemma 4 12B dense via Ollama: mid-size local model, fits any Mac."
        },
        {
          "id": "ollama-gemma4-26b",
          "provider": "ollama",
          "model": "gemma4:26b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Local Gemma 4 26B-A4B MoE via Ollama: free, private, slowish; fine for simple edits, chat and summaries."
        },
        {
          "id": "ollama-gemma4-31b",
          "provider": "ollama",
          "model": "gemma4:31b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Gemma 4 31B dense via Ollama: best Gemma 4 for quality, but slower than gemma4:26b on this machine."
        },
        {
          "id": "ollama-gemma4-e4b",
          "provider": "ollama",
          "model": "gemma4:e4b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Gemma 4 E4B (also 'latest'): small, fast, multimodal (image+audio) local model for trivial tasks."
        },
        {
          "id": "ollama-glm-4.7-flash",
          "provider": "ollama",
          "model": "glm-4.7-flash",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Z.ai GLM-4.7-Flash 30B MoE via Ollama: fast local agentic/coding model with thinking and tools; text-only."
        },
        {
          "id": "ollama-gpt-oss-20b",
          "provider": "ollama",
          "model": "gpt-oss:20b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "OpenAI gpt-oss 20B MoE via Ollama: fast local reasoning model with tool calling; text-only."
        },
        {
          "id": "ollama-granite4.1-8b",
          "provider": "ollama",
          "model": "granite4.1:8b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "IBM Granite 4.1 8B via Ollama: small enterprise-oriented model with tools; good for structured/RAG-style tasks."
        },
        {
          "id": "ollama-llama3.1-8b",
          "provider": "ollama",
          "model": "llama3.1:8b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Meta Llama 3.1 8B via Ollama: the most-pulled model family (120M pulls) but a 2024 generation; trivial tasks only."
        },
        {
          "id": "ollama-ministral-3-14b",
          "provider": "ollama",
          "model": "ministral-3:14b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Ministral 3 14B via Ollama: compact vision+tools model for simple tasks."
        },
        {
          "id": "ollama-ministral-3-8b",
          "provider": "ollama",
          "model": "ministral-3:8b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Ministral 3 8B via Ollama (also 'latest'): small, fast vision+tools model for trivial tasks."
        },
        {
          "id": "ollama-mistral-small3.2-24b",
          "provider": "ollama",
          "model": "mistral-small3.2:24b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Mistral Small 3.2 24B via Ollama: dependable non-thinking generalist with vision and tools."
        },
        {
          "id": "ollama-nemotron-3-nano-30b",
          "provider": "ollama",
          "model": "nemotron-3-nano:30b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Older version of ollama-nemotron-3.5-lightning-30b (nemotron-3-nano:30b); same price/size. Routed only when ollama-nemotron-3.5-lightning-30b is not eligible."
        },
        {
          "id": "ollama-nemotron-3.5-bolt-e4b",
          "provider": "ollama",
          "model": "nemotron-3.5-bolt:e4b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "NVIDIA Nemotron 3.5 Bolt E4B via Ollama: compact vision-language model for local coding, reasoning and tool use."
        },
        {
          "id": "ollama-nemotron-3.5-lightning-30b",
          "provider": "ollama",
          "model": "nemotron-3.5-lightning:30b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "NVIDIA Nemotron 3.5 Lightning 30B-A3B via Ollama: newer sibling of Nemotron 3 Nano, fast with thinking and tools."
        },
        {
          "id": "ollama-olmo-3.1-32b",
          "provider": "ollama",
          "model": "olmo-3.1:32b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "AI2 OLMo 3.1 32B thinking model via Ollama: fully open model, strong reasoning for its size, slow and weaker at code."
        },
        {
          "id": "ollama-phi4-14b",
          "provider": "ollama",
          "model": "phi4:14b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Microsoft Phi-4 14B via Ollama: good at reasoning and math for its size, small 16K context, no tools."
        },
        {
          "id": "ollama-qwen3-coder-30b",
          "provider": "ollama",
          "model": "qwen3-coder:30b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Qwen3-Coder 30B-A3B via Ollama: fast local coding model (non-thinking, tools), text-only."
        },
        {
          "id": "ollama-qwen3.5-27b",
          "provider": "ollama",
          "model": "qwen3.5:27b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Older version of ollama-qwen3.8-27b (qwen3.5:27b); same price/size. Routed only when ollama-qwen3.8-27b is not eligible."
        },
        {
          "id": "ollama-qwen3.5-9b",
          "provider": "ollama",
          "model": "qwen3.5:9b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Qwen3.5 9B vision-language model via Ollama (also the 'latest' tag): laptop-size local model for simple edits and chat."
        },
        {
          "id": "ollama-qwen3.6-27b",
          "provider": "ollama",
          "model": "qwen3.6:27b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Older version of ollama-qwen3.8-27b (qwen3.6:27b); same price/size. Routed only when ollama-qwen3.8-27b is not eligible."
        },
        {
          "id": "ollama-qwen3.6-35b",
          "provider": "ollama",
          "model": "qwen3.6:35b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Qwen3.6 35B-A3B MoE vision-language model via Ollama: fast local generalist, below the dense 27B on hard tasks."
        },
        {
          "id": "ollama-qwen3.8-27b",
          "provider": "ollama",
          "model": "qwen3.8:27b",
          "cost": { "input_per_mtok": 0.0, "output_per_mtok": 0.0, "currency": "USD" },
          "local": true,
          "description": "Qwen3.8 27B dense vision-language model, local via Ollama: strongest general local pick on this machine; thinking on by default."
        },
        {
          "id": "openrouter-deepseek-v4-flash",
          "provider": "openrouter",
          "model": "deepseek/deepseek-v4-flash",
          "cost": { "input_per_mtok": 0.05, "output_per_mtok": 0.45, "currency": "USD", "cached_input_per_mtok": 0.05 },
          "local": false,
          "description": "DeepSeek: DeepSeek V4 Flash 0423 via OpenRouter. DeepSeek V4 Flash is an efficiency-optimized Mixture-of-Experts model from DeepSeek with 284B total parameters and 13B activated parameters, supporting a 1M-token context window. It is designed for fast inference and"
        },
        {
          "id": "openrouter-deepseek-v4-pro",
          "provider": "openrouter",
          "model": "deepseek/deepseek-v4-pro",
          "cost": {
            "input_per_mtok": 0.95526,
            "output_per_mtok": 1.91052,
            "currency": "USD",
            "cached_input_per_mtok": 0.079605
          },
          "local": false,
          "description": "DeepSeek: DeepSeek V4 Pro 0423 via OpenRouter. DeepSeek V4 Pro is a large-scale Mixture-of-Experts model from DeepSeek with 1.6T total parameters and 49B activated parameters, supporting a 1M-token context window. It is designed for advanced reasoning, coding,"
        },
        {
          "id": "openrouter-deepseek-v4.1-flash-1017",
          "provider": "openrouter",
          "model": "deepseek/deepseek-v4.1-flash-1017",
          "cost": { "input_per_mtok": 0.3, "output_per_mtok": 1.2, "currency": "USD", "cached_input_per_mtok": 0.006 },
          "local": false,
          "description": "DeepSeek: DeepSeek V4.1 Flash 1017 via OpenRouter. DeepSeek V4.1 Flash 1017 is the October 17, 2026 snapshot of DeepSeek V4.1 Flash, served by DeepSeek under the `deepseek-flash` API model name. V4.1 Flash is a sparse mixture-of-experts model"
        },
        {
          "id": "openrouter-deepseek-v4.1-flash",
          "provider": "openrouter",
          "model": "deepseek/deepseek-v4.1-flash",
          "cost": { "input_per_mtok": 0.02, "output_per_mtok": 1.0, "currency": "USD", "cached_input_per_mtok": 0.015 },
          "local": false,
          "description": "DeepSeek: DeepSeek V4.1 Flash via OpenRouter. DeepSeek V4.1 Flash is a sparse mixture-of-experts model from DeepSeek, and the first built on the company's Causal Encoder-Decoder (CED) architecture. It activates 8B parameters on input and 16B on"
        },
        {
          "id": "openrouter-gemini-3.8-flash",
          "provider": "openrouter",
          "model": "google/gemini-3.8-flash",
          "cost": {
            "input_per_mtok": 0.825,
            "output_per_mtok": 4.125,
            "currency": "USD",
            "cached_input_per_mtok": 0.0825
          },
          "local": false,
          "description": "Google: Gemini 3.8 Flash via OpenRouter. Gemini 3.8 Flash is Google's most intelligent Flash model with significant gains from 3.7 Flash across software engineering, agentic tasks, and multi-step reasoning."
        },
        {
          "id": "openrouter-gemini-4-argon",
          "provider": "openrouter",
          "model": "google/gemini-4-argon",
          "cost": { "input_per_mtok": 2.0, "output_per_mtok": 10.0, "currency": "USD", "cached_input_per_mtok": 0.1 },
          "local": false,
          "description": "Google: Gemini 4 Argon via OpenRouter. Gemini 4 Argon is Google's flagship reasoning model, built for complex software engineering, deep mathematical and scientific problem solving, and autonomous multi-step agents. Google trained it to keep context across"
        },
        {
          "id": "openrouter-glm-5.3-flash",
          "provider": "openrouter",
          "model": "z-ai/glm-5.3-flash",
          "cost": { "input_per_mtok": 0.15, "output_per_mtok": 0.5, "currency": "USD", "cached_input_per_mtok": 0.03 },
          "local": false,
          "description": "Z.ai: GLM 5.3 Flash via OpenRouter. GLM-5.3-Flash is a native multimodal model from Z.ai. It is suited for efficient coding and long-horizon agent tasks. Its hybrid sparse and linear attention architecture maintains accurate long-context behavior while"
        },
        {
          "id": "openrouter-glm-5.3",
          "provider": "openrouter",
          "model": "z-ai/glm-5.3",
          "cost": {
            "input_per_mtok": 0.079,
            "output_per_mtok": 1.4,
            "currency": "USD",
            "cached_input_per_mtok": 0.078
          },
          "local": false,
          "description": "Z.ai: GLM 5.3 via OpenRouter. GLM-5.3 is a large-scale reasoning model from Z.ai, built for complex software engineering and long-horizon agent tasks. It supports text input and output with a 1M-token context window, and improves"
        },
        {
          "id": "openrouter-gpt-6-astra",
          "provider": "openrouter",
          "model": "openai/gpt-6-astra",
          "cost": { "input_per_mtok": 10.0, "output_per_mtok": 50.0, "currency": "USD", "cached_input_per_mtok": 1.0 },
          "local": false,
          "description": "OpenAI: GPT-6 Astra via OpenRouter. GPT-6 Astra is OpenAI's flagship model for demanding end-to-end work. It is suited for advanced analysis, software engineering, deep research, scientific work, and document creation, with particular strengths in long-horizon"
        },
        {
          "id": "openrouter-gpt-6-sol",
          "provider": "openrouter",
          "model": "openai/gpt-6-sol",
          "cost": { "input_per_mtok": 2.0, "output_per_mtok": 10.0, "currency": "USD", "cached_input_per_mtok": 0.1 },
          "local": false,
          "description": "Older version of openrouter-gpt-6.1-sol (openai/gpt-6-sol); same price/size. Routed only when openrouter-gpt-6.1-sol is not eligible."
        },
        {
          "id": "openrouter-gpt-6.1-sol",
          "provider": "openrouter",
          "model": "openai/gpt-6.1-sol",
          "cost": { "input_per_mtok": 2.0, "output_per_mtok": 10.0, "currency": "USD", "cached_input_per_mtok": 0.1 },
          "local": false,
          "description": "OpenAI: GPT-6.1 Sol via OpenRouter. GPT-6.1 Sol is an upgrade to GPT-6 Sol from OpenAI, positioned below the flagship GPT-6 Astra in the GPT-6 series. It is suited for agentic coding, computer use, document-heavy professional"
        },
        {
          "id": "openrouter-grok-4.7",
          "provider": "openrouter",
          "model": "x-ai/grok-4.7",
          "cost": { "input_per_mtok": 2.0, "output_per_mtok": 6.0, "currency": "USD", "cached_input_per_mtok": 0.5 },
          "local": false,
          "description": "SpaceXAI: Grok 4.7 via OpenRouter. Grok 4.7 is SpaceXAI's flagship model for coding, agentic tasks, and knowledge work, succeeding Grok 4.6. It is particularly strong at long-running software engineering tasks, verifying its own work, and"
        },
        {
          "id": "openrouter-hy3",
          "provider": "openrouter",
          "model": "tencent/hy3",
          "cost": {
            "input_per_mtok": 0.132,
            "output_per_mtok": 0.528,
            "currency": "USD",
            "cached_input_per_mtok": 0.033
          },
          "local": false,
          "description": "Tencent: Hy3 via OpenRouter. Hy3 is a 295B-parameter Mixture-of-Experts model from Tencent (21B active, 192 experts with top-8 routing) built for reasoning, agentic workflows, and real-world production use. It supports a configurable reasoning effort:"
        },
        {
          "id": "openrouter-hy4-preview",
          "provider": "openrouter",
          "model": "tencent/hy4-preview",
          "cost": {
            "input_per_mtok": 0.834,
            "output_per_mtok": 2.501,
            "currency": "USD",
            "cached_input_per_mtok": 0.042
          },
          "local": false,
          "description": "Tencent: Hy4 preview via OpenRouter. Tencent: Hy4 preview is a mixture-of-experts model from Tencent, with 49B active parameters out of 770B total. It is designed for coding agents, complex tool-use workflows, and productivity tasks that"
        },
        {
          "id": "openrouter-kimi-k3.1-pro",
          "provider": "openrouter",
          "model": "moonshotai/kimi-k3.1-pro",
          "cost": { "input_per_mtok": 2.0, "output_per_mtok": 10.0, "currency": "USD", "cached_input_per_mtok": 0.2 },
          "local": false,
          "description": "MoonshotAI: Kimi K3.1 Pro via OpenRouter. Kimi K3.1 Pro is Moonshot AI's flagship open-weight multimodal reasoning model and a post-trained successor to Kimi K3, with a 1M-token context window. It is built for long-horizon coding, 3D"
        },
        {
          "id": "openrouter-mimo-v2.6-flash",
          "provider": "openrouter",
          "model": "xiaomi/mimo-v2.6-flash",
          "cost": {
            "input_per_mtok": 0.14,
            "output_per_mtok": 0.28,
            "currency": "USD",
            "cached_input_per_mtok": 0.0028
          },
          "local": false,
          "description": "Xiaomi: MiMo-V2.6-Flash via OpenRouter. MiMo-V2.6-Flash is an open-source foundation model developed by Xiaomi. Built on a Mixture-of-Experts architecture with 309B total parameters and 15B activated per token, it employs a hybrid attention mechanism for"
        },
        {
          "id": "openrouter-mimo-v2.6-pro",
          "provider": "openrouter",
          "model": "xiaomi/mimo-v2.6-pro",
          "cost": {
            "input_per_mtok": 0.435,
            "output_per_mtok": 0.87,
            "currency": "USD",
            "cached_input_per_mtok": 0.0036
          },
          "local": false,
          "description": "Xiaomi: MiMo-V2.6-Pro via OpenRouter. MiMo-V2.6-Pro is the flagship foundation model developed by Xiaomi. Built at a scale of over 1T parameters, it is designed to push the ceiling of capability for the most demanding"
        },
        {
          "id": "openrouter-minimax-m3.1-flash",
          "provider": "openrouter",
          "model": "minimax/minimax-m3.1-flash",
          "cost": { "input_per_mtok": 0.15, "output_per_mtok": 0.6, "currency": "USD", "cached_input_per_mtok": 0.015 },
          "local": false,
          "description": "MiniMax: MiniMax M3.1 Flash via OpenRouter. MiniMax-M3.1-Flash is a multimodal model from MiniMax. Compared with M3, it delivers significant improvements across multiple benchmarks, particularly in complex agentic tasks, coding, and cybersecurity. It is built for complex,"
        },
        {
          "id": "openrouter-minimax-m3",
          "provider": "openrouter",
          "model": "minimax/minimax-m3",
          "cost": { "input_per_mtok": 0.3, "output_per_mtok": 1.2, "currency": "USD", "cached_input_per_mtok": 0.06 },
          "local": false,
          "description": "MiniMax: MiniMax M3 via OpenRouter. MiniMax-M3 is a multimodal foundation model from MiniMax. It supports text, image, and video inputs with text output, a 1M-token context window, and is suited for long-horizon agentic work, coding,"
        },
        {
          "id": "openrouter-mistral-large-4",
          "provider": "openrouter",
          "model": "mistralai/mistral-large-4-0",
          "cost": { "input_per_mtok": 1.36, "output_per_mtok": 4.18, "currency": "USD", "cached_input_per_mtok": 0.14 },
          "local": false,
          "description": "Mistral: Mistral Large 4 via OpenRouter. Mistral Large 4 is a frontier multimodal (text and image input) model from Mistral AI built for reasoning, coding, and agentic workloads. It offers a 1M-token context window with up"
        },
        {
          "id": "openrouter-muse-spark-1.3",
          "provider": "openrouter",
          "model": "meta/muse-spark-1.3",
          "cost": { "input_per_mtok": 1.25, "output_per_mtok": 4.25, "currency": "USD", "cached_input_per_mtok": 0.15 },
          "local": false,
          "description": "Meta: Muse Spark 1.3 via OpenRouter. Muse Spark 1.3 is a multimodal reasoning model from Meta for long-running agentic, multi-agent, and coding workflows. It is designed to keep track of information across extended tasks, work through"
        },
        {
          "id": "openrouter-nemotron-3-ultra",
          "provider": "openrouter",
          "model": "nvidia/nemotron-3-ultra-550b-a55b",
          "cost": { "input_per_mtok": 0.6, "output_per_mtok": 2.4, "currency": "USD", "cached_input_per_mtok": 0.12 },
          "local": false,
          "description": "NVIDIA: Nemotron 3 Ultra via OpenRouter. NVIDIA Nemotron 3 Ultra is an open frontier-reasoning and orchestration model from NVIDIA, with 55B active parameters out of 550B total (MoE). Built on a hybrid Transformer-Mamba mixture-of-experts architecture, it"
        },
        {
          "id": "openrouter-qwen3.8-27b",
          "provider": "openrouter",
          "model": "qwen/qwen3.8-27b",
          "cost": { "input_per_mtok": 0.2, "output_per_mtok": 2.5, "currency": "USD", "cached_input_per_mtok": 0.09 },
          "local": false,
          "description": "Qwen: Qwen3.8 27B via OpenRouter. Qwen3.8 27B is an open-weight dense vision-language model from Qwen. It is suited for coding, professional workflows, research, multimodal interaction, and long-running agent tasks, with flexible thinking that can be"
        },
        {
          "id": "openrouter-qwen3.8-flash",
          "provider": "openrouter",
          "model": "qwen/qwen3.8-flash",
          "cost": {
            "input_per_mtok": 0.15,
            "output_per_mtok": 0.47,
            "currency": "USD",
            "cached_input_per_mtok": 0.016
          },
          "local": false,
          "description": "Qwen: Qwen3.8 Flash via OpenRouter. Qwen3.8 Flash is a multimodal reasoning model from Alibaba. It is suited for coding assistance, agentic workflows, visual understanding, document and codebase analysis, desktop interaction, chart analysis, and long-video analysis."
        },
        {
          "id": "openrouter-qwen3.8-max-0902",
          "provider": "openrouter",
          "model": "qwen/qwen3.8-max-0902",
          "cost": { "input_per_mtok": 2.0, "output_per_mtok": 6.0, "currency": "USD", "cached_input_per_mtok": 0.25 },
          "local": false,
          "description": "Qwen: Qwen3.8 Max (0902) via OpenRouter. Qwen3.8 Max 0902 is an updated snapshot of Qwen3.8 Max from Alibaba's Qwen team. It is a 2.4-trillion-parameter mixture-of-experts model that accepts text, image, and video input and returns text,"
        },
        {
          "id": "openrouter-step-5-preview",
          "provider": "openrouter",
          "model": "stepfun/step-5-preview",
          "cost": { "input_per_mtok": 1.0, "output_per_mtok": 2.7, "currency": "USD", "cached_input_per_mtok": 0.1 },
          "local": false,
          "description": "StepFun: Step 5 Preview via OpenRouter. Step 5 Preview is StepFun's flagship model for agentic work, built on a sparse Mixture-of-Experts architecture (27B active / 600B total parameters). It performs strongly in software engineering and professional"
        }
      ]
    }
  }
}
```

### 1.3 `POST /route` (`http://192.168.0.40:8765/route`)

Task file routed: `%USERPROFILE%\antigravity\.fable-kitchen\inbox\done\c1-harden-glb-loader.md`

#### With `panda-pool.json` 4-card pool (`["openrouter-gemini-3.8-flash", "claude-sonnet-5.5", "claude-opus-5.5", "openrouter-gemini-4-argon"]`)

Reply:

```json
{
  "choice": {
    "model_id": "claude-opus-5.5",
    "confidence": 0.414,
    "decided_by": "policy:max_utility",
    "propensity": 1.0,
    "explored": false,
    "confidence_lower": 0.3837
  },
  "ranking": [
    {
      "model_id": "claude-opus-5.5",
      "card_id": "claude-opus-5.5",
      "p_success": 0.414,
      "quality": 0.8934,
      "utility": 0.1054,
      "est_cost_usd": 0.080554,
      "est_cost_to_success_usd": 0.194595,
      "est_latency_ms": 65758.7,
      "p_success_lower": 0.3837,
      "p_source": "success_head",
      "expected_cost_usd": 0.117703
    },
    {
      "model_id": "claude-sonnet-5.5",
      "card_id": "claude-sonnet-5.5",
      "p_success": 0.2978,
      "quality": 0.8486,
      "utility": -0.0256,
      "est_cost_usd": 0.040277,
      "est_cost_to_success_usd": 0.135239,
      "est_latency_ms": 46259.1,
      "p_success_lower": 0.2484,
      "p_source": "success_head",
      "expected_cost_usd": 0.115859
    },
    {
      "model_id": "openrouter-gemini-4-argon",
      "card_id": "openrouter-gemini-4-argon",
      "p_success": 0.1696,
      "quality": 0.8549,
      "utility": -0.1614,
      "est_cost_usd": 0.040277,
      "est_cost_to_success_usd": 0.237428,
      "est_latency_ms": 50694.0,
      "p_success_lower": 0.1386,
      "p_source": "card_prior",
      "expected_cost_usd": 0.126893
    }
  ],
  "filtered_out": [],
  "difficulty": {
    "level": 7,
    "expected": 7.085,
    "distribution": [0.00183, 0.004363, 0.011248, 0.037033, 0.070773, 0.172503, 0.324556, 0.211305, 0.122487, 0.043901],
    "raw_expected": 7.085,
    "vagueness": 0.0,
    "decision_level": 7.604
  },
  "category": { "label": "test_writing", "p": 0.7062 },
  "flags": {
    "needs_tools": 0.8082,
    "needs_vision": 0.1436,
    "long_context": 0.0523,
    "needs_review": 0.9318,
    "ambiguous_spec": 0.2201,
    "multi_file": 0.9425,
    "needs_web": 0.008
  },
  "fallback": { "triggered": false, "floor": 0.55, "default_model": "claude-opus-5.5", "low_confidence": true },
  "router": {
    "version": "panda-router-0.1.0",
    "profiler": "OnnxProfiler(panda-router-v4/model.int8.onnx)",
    "latency_ms": 37.721,
    "pool_hash": "bd4921091e81529e",
    "policy": "v4",
    "success_head": "success_head_v4(panda-router-v4)",
    "p_success_note": "p_success: estimated pass rate under strict grading (success head calibrated on train/val outcomes; card prior for cards it was not trained on); decisions use p_success_lower"
  },
  "trace_id": "r_c81e3c13ff834820a13a01c3",
  "escalation_ladder": [
    { "model_id": "claude-opus-5.5", "p_success": 0.414, "p_success_lower": 0.3837, "est_cost_usd": 0.080554 },
    { "model_id": "claude-sonnet-5.5", "p_success": 0.2978, "p_success_lower": 0.2484, "est_cost_usd": 0.040277 },
    {
      "model_id": "openrouter-gemini-4-argon",
      "p_success": 0.1696,
      "p_success_lower": 0.1386,
      "est_cost_usd": 0.040277
    }
  ],
  "escalation_ladder_note": "try in order, escalate on failure; independent-failure estimate of success within 2 attempts >= 0.54"
}
```

#### With default 65-card pool (`{"task": {"text": "<c1-harden-glb-loader.md>"}}`)

Reply:

```json
{
  "choice": {
    "model_id": "openrouter-gpt-6.1-sol",
    "confidence": 0.4353,
    "decided_by": "policy:max_utility",
    "propensity": 1.0,
    "explored": false,
    "confidence_lower": 0.3834
  },
  "ranking": [
    {
      "model_id": "openrouter-gpt-6.1-sol",
      "card_id": "openrouter-gpt-6.1-sol",
      "p_success": 0.4353,
      "quality": 0.8712,
      "utility": 0.2786,
      "est_cost_usd": 0.040277,
      "est_cost_to_success_usd": 0.09253,
      "est_latency_ms": 57578.9,
      "p_success_lower": 0.3834,
      "p_source": "success_head",
      "expected_cost_usd": 0.102276
    },
    {
      "model_id": "claude-opus-5.5",
      "card_id": "claude-opus-5.5",
      "p_success": 0.414,
      "quality": 0.8934,
      "utility": 0.2631,
      "est_cost_usd": 0.080554,
      "est_cost_to_success_usd": 0.194595,
      "est_latency_ms": 65758.7,
      "p_success_lower": 0.3837,
      "p_source": "success_head",
      "expected_cost_usd": 0.117703
    },
    {
      "model_id": "claude-sonnet-5.5",
      "card_id": "claude-sonnet-5.5",
      "p_success": 0.2978,
      "quality": 0.8486,
      "utility": 0.1296,
      "est_cost_usd": 0.040277,
      "est_cost_to_success_usd": 0.135239,
      "est_latency_ms": 46259.1,
      "p_success_lower": 0.2484,
      "p_source": "success_head",
      "expected_cost_usd": 0.115859
    }
  ],
  "filtered_out": [
    { "model_id": "ollama-phi4-14b", "reason": "profile:needs_tools" },
    { "model_id": "codex-gpt-5.6-luna", "reason": "superseded_by:codex-gpt-6-luna" },
    { "model_id": "grok-4.5", "reason": "superseded_by:grok-4.6" },
    { "model_id": "ollama-nemotron-3-nano-30b", "reason": "superseded_by:ollama-nemotron-3.5-lightning-30b" },
    { "model_id": "ollama-qwen3.5-27b", "reason": "superseded_by:ollama-qwen3.8-27b" },
    { "model_id": "ollama-qwen3.6-27b", "reason": "superseded_by:ollama-qwen3.8-27b" },
    { "model_id": "openrouter-gpt-6-sol", "reason": "superseded_by:openrouter-gpt-6.1-sol" }
  ],
  "difficulty": {
    "level": 7,
    "expected": 7.085,
    "distribution": [0.00183, 0.004363, 0.011248, 0.037033, 0.070773, 0.172503, 0.324556, 0.211305, 0.122487, 0.043901],
    "raw_expected": 7.085,
    "vagueness": 0.0,
    "decision_level": 7.604
  },
  "category": { "label": "test_writing", "p": 0.7062 },
  "flags": {
    "needs_tools": 0.8082,
    "needs_vision": 0.1436,
    "long_context": 0.0523,
    "needs_review": 0.9318,
    "ambiguous_spec": 0.2201,
    "multi_file": 0.9425,
    "needs_web": 0.008
  },
  "fallback": { "triggered": false, "floor": 0.55, "default_model": "claude-opus-5.5", "low_confidence": true },
  "router": {
    "version": "panda-router-0.1.0",
    "profiler": "OnnxProfiler(panda-router-v4/model.int8.onnx)",
    "latency_ms": 36.605,
    "pool_hash": "d57363c3ee1db2be",
    "policy": "v4",
    "success_head": "success_head_v4(panda-router-v4)",
    "p_success_note": "p_success: estimated pass rate under strict grading (success head calibrated on train/val outcomes; card prior for cards it was not trained on); decisions use p_success_lower"
  },
  "trace_id": "r_cbab43e4309a4e458e638a12",
  "escalation_ladder": [
    { "model_id": "claude-haiku-5.5", "p_success": 0.2888, "p_success_lower": 0.2464, "est_cost_usd": 0.002014 },
    { "model_id": "openrouter-gpt-6.1-sol", "p_success": 0.4353, "p_success_lower": 0.3834, "est_cost_usd": 0.040277 },
    { "model_id": "claude-opus-5.5", "p_success": 0.414, "p_success_lower": 0.3837, "est_cost_usd": 0.080554 }
  ],
  "escalation_ladder_note": "try in order, escalate on failure; independent-failure estimate of success within 2 attempts >= 0.54"
}
```

---

## 2. Pool File (`%USERPROFILE%\antigravity\tools\panda-router\panda-pool.json`)

Exact model strings verified on this machine (`agy.exe` version `1.5.8` and `%USERPROFILE%\antigravity\DREAM-Engine-runner\ops\router\lanes.json`):

- `agy.exe --model <id>` accepts the four base model identifiers `gemini-3.8-flash`, `claude-sonnet-5-5`, `claude-opus-5-5`, and `gemini-4-argon` (with `--effort low|medium|high`), as well as the effort-suffixed identifiers listed by `agy models`:
  - `gemini-3.8-flash-low`, `gemini-3.8-flash-medium`, `gemini-3.8-flash-high` (`Gemini 3.8 Flash`)
  - `claude-sonnet-5-5-low`, `claude-sonnet-5-5-medium`, `claude-sonnet-5-5-high` (`Claude Sonnet 5.5`)
  - `claude-opus-5-5-low`, `claude-opus-5-5-medium`, `claude-opus-5-5-high` (`Claude Opus 5.5`)
  - `gemini-4-argon-low`, `gemini-4-argon-medium`, `gemini-4-argon-high` (`Gemini 4 Argon`)
- `fable` (`claude-fable-5.1`) is excluded from the pool.

File written at `%USERPROFILE%\antigravity\tools\panda-router\panda-pool.json`:

```json
{
  "gemini-3.8-flash": "openrouter-gemini-3.8-flash",
  "claude-sonnet-5-5": "claude-sonnet-5.5",
  "claude-opus-5-5": "claude-opus-5.5",
  "gemini-4-argon": "openrouter-gemini-4-argon"
}
```

---

## 3. Scheduled Task (`DreamPandaRouter`) & How to Stop It

- **Task Name**: `DreamPandaRouter`
- **Trigger**: `AtLogOn` (current user, `Interactive`, `RunLevel = Limited`)
- **Settings**: `Hidden = true`, `-WindowStyle Hidden` (no console window, no keyboard focus), `MultipleInstances = IgnoreNew`, `ExecutionTimeLimit = PT0S`, `RestartOnFailure` (`Count = 999`, `Interval = PT1M`), `AllowStartIfOnBatteries = true`, `DontStopIfGoingOnBatteries = true`
- **Action**:
  - Execute: `powershell.exe`
  - Arguments: `-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -Command "Set-Location -LiteralPath '%USERPROFILE%\antigravity\tools\panda-router'; & '%USERPROFILE%\antigravity\tools\panda-router\.venv\Scripts\panda-router-serve.exe' --host 127.0.0.1 --port 8765 --artifacts artifacts\panda-router-v4"`
  - WorkingDirectory: `%USERPROFILE%\antigravity\tools\panda-router`

### How to Stop It

1. **Stop the running scheduled task and terminate the HTTP server process**:

   ```powershell
   Stop-ScheduledTask -TaskName "DreamPandaRouter"
   Get-Process panda-router-serve -ErrorAction SilentlyContinue | Stop-Process -Force
   ```

   _(Or via `schtasks` / `taskkill`: `schtasks /End /TN DreamPandaRouter` followed by `taskkill /F /IM panda-router-serve.exe /T`.)_

2. **Disable or remove the scheduled task so it does not start at next logon**:

   ```powershell
   # Disable at logon while keeping the task definition:
   Disable-ScheduledTask -TaskName "DreamPandaRouter"

   # Or unregister (delete) the scheduled task completely:
   Unregister-ScheduledTask -TaskName "DreamPandaRouter" -Confirm:$false
   ```

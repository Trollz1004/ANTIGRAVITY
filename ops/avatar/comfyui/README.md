# Avatar head — ComfyUI workflow kit (offline fallback)

**Primary path is OmniRoute, not this kit** (Joshua, 2026-09-08). `npm run fable -- workflow avatar` runs `scripts/fable/workflows/avatar.json`: a chat model drafts the character prompt, `antigravity/gemini-3.1-flash-image` renders it through the gateway (VERIFIED 200, about 10 s), and the PNG lands in `ops/avatar/out/fable-avatar.png`. `npm run fable -- omni image-gen --prompt "..." --out file.png` does a single render. This ComfyUI kit stays for when the gateway is down or a local model is wanted.

Two API-format workflows plus a runner, for the `hermes-youtube-avatar-head` pipeline. Business-only, no real face, no likeness: both prompts ask for an illustrated original character.

| File                          | What it makes                                                                                | Needs                                                                                            |
| ----------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `workflow_api.json`           | one 1024x1024 avatar still (`fable-avatar_*.png`)                                            | any SDXL checkpoint in `ComfyUI/models/checkpoints/` (default name `sd_xl_base_1.0.safetensors`) |
| `workflow_api.wan22-i2v.json` | a 5 s 24 fps head clip from that still (`fable-avatar-clip_*.mp4`)                           | Wan 2.2 TI2V 5B GGUF + umt5-xxl text encoder + Wan 2.2 VAE + the ComfyUI-GGUF custom node        |
| `run.py`                      | submits either workflow to ComfyUI's HTTP API, waits, downloads outputs to `ops/avatar/out/` | Python 3, stdlib only                                                                            |

Both JSON files are the format ComfyUI's **Save (API)** button exports: `{ "<node id>": { "class_type", "inputs" } }`. `_comment` and `_meta` are stripped by `run.py` before submit. They also load in the ComfyUI UI through **Load** (the UI accepts API format).

## Run

```
python ops/avatar/comfyui/run.py                                   # still
python ops/avatar/comfyui/run.py --seed 7                          # another head
python ops/avatar/comfyui/run.py --prompt "front-facing bust portrait of ..."
python ops/avatar/comfyui/run.py --workflow ops/avatar/comfyui/workflow_api.wan22-i2v.json --image ops/avatar/out/fable-avatar_00001_.png
python ops/avatar/comfyui/run.py --set 5.steps=40 --set 4.width=768 --set 4.height=768
```

`run.py` checks identity first (`/system_stats` must answer with a `system` block) and reports UP / DOWN / WRONG SERVICE. `COMFYUI_URL` overrides the default `http://192.168.0.74:8188`.

## i9 target

The i9 at `192.168.0.74` is the 3D and streaming node with an RTX 4070 Ti. The runner defaults to its ComfyUI endpoint on port 8188; set `COMFYUI_URL` if the endpoint differs. Installation and model availability on that host are unverified. Use a C: location such as `%USERPROFILE%\ComfyUI` and an NVIDIA CUDA-compatible PyTorch installation appropriate for the host. Do not assume the retired node's models or disk layout are present.

The workflows require the checkpoints and custom node listed above. Start with a shorter, lower-resolution clip and increase only after testing on the target hardware.

## Pipeline position

still → (optional) i2v clip → voiceover → ffmpeg assemble (1080x1920 or 1920x1080, h264, yuv420p) → packet under `ops/packets/hermes-youtube-avatar-<slug>/`. The i2v pass gives idle/talking motion, not lip-sync: mark lip-sync UNVERIFIED unless a lip-sync stage is added. No publish without Joshua's recorded approval.
